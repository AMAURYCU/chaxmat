"""Apprendre les poids du bot standard à partir des indices.

À quoi ça sert : étape 3 de la chaîne. Le bot standard choisit son coup avec un
softmax sur la somme pondérée des indices (X) de chaque candidat ; ce script apprend
les poids : `w` (milieu de partie, demi-coups >= 8) et `wOuv` (ouvertures, demi-coups
0 à 7). Régression logistique « un coup parmi N » avec pénalité L2 (lambda = 0,5).

Chaîne complète (les six outils de outils/bot/, dans cet ordre) :
  noter-positions.py -> indices.js -> apprendre.py -> (coller les poids dans
  MODELE_STD de entraineur/app/bot.js) -> mesurer.js -> simuler.js

Lancement :
  python3 outils/bot/apprendre.py --milieu indices-milieu.jsonl \\
      --ouvertures indices-ouvertures.jsonl [--sortie modele.json]
Les deux fichiers viennent de indices.js. Les noms des indices (Bot.TRAITS) sont lus
en lançant node sur charger.js (il faut donc node, et APP si l'appli n'est pas dans
entraineur/app).

Les indices d'Elo (l1_elo, l3_elo, gaffe_elo) sont mis à zéro : le niveau du bot
standard se règle après coup (ajusterElo dans bot.js), pas par ces poids.

Le script affiche d'abord, par validation croisée par partie (5 plis), la
vraisemblance moyenne du coup joué et la part de premiers choix justes (milieu de
partie ; ouvertures avec des poids appris sur les ouvertures seules). Il apprend
ensuite sur tout, écrit { traits, w, wOuv, elo0, n, nOuv } (elo0 = Elo moyen des
positions du milieu, arrondi) et affiche le bloc à coller dans MODELE_STD.

Dépendances : numpy, scipy.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from scipy.optimize import minimize

LAMBDA = 0.5
PLIS = 5
INDICES_ELO = ('l1_elo', 'l3_elo', 'gaffe_elo')


def lire_traits():
    """Bot.TRAITS de l'appli, lu en lançant node sur charger.js."""
    charger = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'charger.js')
    try:
        r = subprocess.run(['node', '-e', 'console.log(JSON.stringify(require(process.argv[1]).Bot.TRAITS))', charger],
                           capture_output=True, text=True, check=True)
    except FileNotFoundError:
        sys.exit("node est introuvable : il sert à lire la liste des indices (Bot.TRAITS).")
    except subprocess.CalledProcessError as e:
        sys.exit("Impossible de lire Bot.TRAITS avec node :\n" + e.stderr)
    return json.loads(r.stdout)


def charger(fichier, nb_traits):
    """-> (X [positions, candidats, indices], masque [positions, candidats], y, parties, elos)"""
    with open(fichier, encoding='utf8') as f:
        lignes = [json.loads(l) for l in f if l.strip()]
    if not lignes:
        sys.exit(f"{fichier} est vide.")
    n, c = len(lignes), max(len(r['X']) for r in lignes)
    X = np.zeros((n, c, nb_traits))
    masque = np.zeros((n, c), bool)
    for i, r in enumerate(lignes):
        k = len(r['X'])
        if len(r['X'][0]) != nb_traits:
            sys.exit(f"{fichier} : {len(r['X'][0])} indices par coup, mais Bot.TRAITS en compte {nb_traits} (fichier produit avec un autre bot.js ?).")
        X[i, :k] = r['X']
        masque[i, :k] = True
    return X, masque, np.array([r['y'] for r in lignes]), [r['g'] for r in lignes], [r['elo'] or 400 for r in lignes]


def nll(w, X, M, Y, lam):
    s = np.where(M, X @ w, -1e9)
    mx = s.max(1, keepdims=True)
    e = np.exp(s - mx) * M
    t = e.sum(1, keepdims=True)
    p = e / t
    ll = s[np.arange(len(Y)), Y] - mx[:, 0] - np.log(t[:, 0])
    g = -(X[np.arange(len(Y)), Y] - np.einsum('nc,ncf->nf', p, X)).sum(0) + 2 * lam * w
    return -ll.sum() + lam * w @ w, g


def entrainer(X, M, Y, lam=LAMBDA):
    return minimize(lambda w: nll(w, X, M, Y, lam), np.zeros(X.shape[2]), jac=True,
                    method='L-BFGS-B', options={'maxiter': 500}).x


def probas(w, X, M):
    s = np.where(M, X @ w, -1e9)
    e = np.exp(s - s.max(1, keepdims=True)) * M
    return e / e.sum(1, keepdims=True)


def validation_croisee(X, M, Y, parties):
    """Vraisemblance moyenne du coup joué et part de premiers choix justes, hors échantillon (plis par partie)."""
    ordre = {g: i % PLIS for i, g in enumerate(sorted(set(parties)))}
    pli = np.array([ordre[g] for g in parties])
    P = np.zeros(M.shape)
    for f in range(PLIS):
        app, test = np.where(pli != f)[0], np.where(pli == f)[0]
        if len(app) and len(test):
            P[test] = probas(entrainer(X[app], M[app], Y[app]), X[test], M[test])
    i = np.arange(len(Y))
    return np.log(np.maximum(1e-12, P[i, Y])).mean(), (P.argmax(1) == Y).mean()


def bloc_js(nom, w):
    nombres = ['%g' % round(float(v), 4) for v in w]
    lignes = [', '.join(nombres[i:i + 12]) for i in range(0, len(nombres), 12)]
    return f"    {nom}: [\n      " + ',\n      '.join(lignes) + '],'


def main():
    p = argparse.ArgumentParser(description="Apprendre les poids du bot standard (milieu de partie et ouvertures).")
    p.add_argument('--milieu', required=True, metavar='FICHIER.jsonl', help="indices des positions de milieu de partie (indices.js)")
    p.add_argument('--ouvertures', required=True, metavar='FICHIER.jsonl', help="indices des positions d'ouverture (indices.js)")
    p.add_argument('--sortie', metavar='modele.json', help="écrire { traits, w, wOuv, elo0, n, nOuv } dans ce fichier")
    a = p.parse_args()

    traits = lire_traits()
    elo = [traits.index(n) for n in INDICES_ELO]
    Xm, Mm, Ym, Gm, Em = charger(a.milieu, len(traits))
    Xo, Mo, Yo, Go, _ = charger(a.ouvertures, len(traits))
    Xm[:, :, elo] = 0
    Xo[:, :, elo] = 0
    elo0 = int(round(np.mean(Em)))
    print(f"milieu : {len(Ym)} positions (Elo moyen {elo0}) ; ouvertures : {len(Yo)} positions ; {len(traits)} indices")

    ll, top1 = validation_croisee(Xm, Mm, Ym, Gm)
    print('milieu de partie (validation croisée)        : vraisemblance %.4f  premier choix %.1f %%' % (ll, 100 * top1))
    ll, top1 = validation_croisee(Xo, Mo, Yo, Go)
    print('ouvertures, poids appris sur elles seules    : vraisemblance %.4f  premier choix %.1f %%' % (ll, 100 * top1))

    w = entrainer(Xm, Mm, Ym)
    w_ouv = entrainer(Xo, Mo, Yo)
    w[elo] = 0
    w_ouv[elo] = 0
    print('\npoids du milieu, du plus fort au plus faible :')
    for n, v in sorted(zip(traits, w), key=lambda x: -abs(x[1])):
        print(f'  {n:16s} {v:+.3f}')

    if a.sortie:
        with open(a.sortie, 'w', encoding='utf8') as f:
            json.dump({'traits': traits, 'w': [round(float(v), 4) for v in w], 'wOuv': [round(float(v), 4) for v in w_ouv],
                       'elo0': elo0, 'n': int(len(Ym)), 'nOuv': int(len(Yo))}, f)
        print(f"\nmodèle écrit dans {a.sortie}")
    print('\nÀ coller dans MODELE_STD (entraineur/app/bot.js) :')
    print(f"    elo0: {elo0},")
    print(bloc_js('w', w))
    print(bloc_js('wOuv', w_ouv))


if __name__ == '__main__':
    main()
