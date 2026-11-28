/* Pilote navigateur de Maia3 (réseau neuronal qui prédit le coup probable d'un
   humain à un niveau Elo Lichess donné, de 600 à 2 600).

   Provenance et licences :
   - Portage en script classique sans module de maia3-js 0.2.0 (licence MIT,
     Copyright (c) 2026 Cem Unuvar).
   - Modèle maia3_5m.onnx et table moves.json de CSSLab, Université de Toronto
     (licence AGPL-3.0 ; fichiers de licence dans vendor/maia3/).

   Chargement paresseux : rien n'est téléchargé ni initialisé au démarrage de
   l'appli. Le script d'onnxruntime-web (~ort~), la table des coups et les
   22,5 Mo du modèle ONNX ne sont chargés qu'au premier appel à Maia.charger(),
   afin de ne pas ralentir l'ouverture ni consommer de mémoire inutilement
   quand l'utilisateur n'emploie pas Maia. */

const Maia = (function () {
  'use strict';

  const CHEMIN_ORT = 'vendor/ort/ort.wasm.min.js';
  const CHEMIN_WASM = 'vendor/ort/';
  const CHEMIN_COUPS = 'vendor/maia3/moves.json';
  const CHEMIN_MODELE = 'vendor/maia3/maia3_5m.onnx';
  const DELAI_CHARGEMENT_MS = 60000;

  // Dimensions fixes du modèle Maia3 (8 positions d'historique × 12 canaux).
  const NB_CASES = 64;
  const NB_PIECES = 12;
  const HISTOIRE = 8;
  const DIM_ENTREE = HISTOIRE * NB_PIECES; // 96
  const TOKENS_PAR_PLATEAU = NB_CASES * NB_PIECES; // 768
  const TOKENS_PAR_POSITION = NB_CASES * DIM_ENTREE; // 6144
  const NB_COUPS = 4352;
  const TAILLE_LOT = 32;
  const ELO_MIN = 0;
  const ELO_MAX = 5000;

  const CANAL_PIECE = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 };

  let etatCourant = 'absent';
  let erreurCourante = null;
  let promesseChargement = null;
  let session = null;
  let indexCoups = null;
  let lotDynamique = true;
  let file = Promise.resolve();

  function borner(x, min, max) {
    return x < min ? min : x > max ? max : x;
  }

  function formater(texte, args) {
    if (!args) return texte;
    return texte.replace(/\{(\d+)\}/g, (_, i) => (args[i] !== undefined ? String(args[i]) : ''));
  }

  function miroirCase(c) {
    return c[0] + (9 - parseInt(c[1], 10));
  }

  function miroirCoup(uci) {
    return miroirCase(uci.slice(0, 2)) + miroirCase(uci.slice(2, 4)) + uci.slice(4);
  }

  /* Tokenise un plateau en (64, 12) selon l'ordre python-chess (a1=0 .. h8=63).
     Si c'est aux noirs de jouer, le modèle attend la position ramenée au point
     de vue des blancs (couleurs inversées et rangées retournées verticalement) :
     on lit directement chess.board() à l'envers plutôt que de reconstruire une
     FEN miroir et une nouvelle instance Chess. */
  function tokeniserPlateau(plateau) {
    const miroir = plateau.turn() === 'b';
    const brut = plateau.board(); // brut[0] = rangée 8, brut[7] = rangée 1
    const tokens = new Float32Array(TOKENS_PAR_PLATEAU);
    for (let sq = 0; sq < NB_CASES; sq++) {
      const rangee = sq >> 3; // 0 = rangée 1, 7 = rangée 8
      const colonne = sq & 7;
      const piece = brut[miroir ? rangee : 7 - rangee][colonne];
      if (!piece) continue;
      const estBlanc = miroir ? piece.color === 'b' : piece.color === 'w';
      const canal = CANAL_PIECE[piece.type] + (estBlanc ? 0 : 6);
      tokens[sq * NB_PIECES + canal] = 1;
    }
    return tokens;
  }

  /* Empile jusqu'à 8 positions (de la plus ancienne à la courante) dans un
     tenseur plat (64, 96). S'il y a moins de 8 positions, les créneaux
     manquants à gauche répètent la plus ancienne (pas de zéros). */
  function encoderHistorique(plateaux) {
    const parPlateau = plateaux.map(tokeniserPlateau);
    const remplissage = HISTOIRE - parPlateau.length;
    const plusAncien = parPlateau[0];
    const creneaux = new Array(HISTOIRE);
    for (let i = 0; i < HISTOIRE; i++) {
      creneaux[i] = i < remplissage ? plusAncien : parPlateau[i - remplissage];
    }
    const out = new Float32Array(TOKENS_PAR_POSITION);
    for (let sq = 0; sq < NB_CASES; sq++) {
      const srcOffset = sq * NB_PIECES;
      const dstBase = sq * DIM_ENTREE;
      for (let slot = 0; slot < HISTOIRE; slot++) {
        const src = creneaux[slot];
        const dstOffset = dstBase + slot * NB_PIECES;
        for (let c = 0; c < NB_PIECES; c++) {
          out[dstOffset + c] = src[srcOffset + c];
        }
      }
    }
    return out;
  }

  function softmaxMasque(logits, masque) {
    const out = new Float64Array(NB_COUPS);
    let max = -Infinity;
    for (let i = 0; i < NB_COUPS; i++) {
      if (masque[i] && logits[i] > max) max = logits[i];
    }
    if (!Number.isFinite(max)) return out;
    let somme = 0;
    for (let i = 0; i < NB_COUPS; i++) {
      if (!masque[i]) continue;
      const e = Math.exp(logits[i] - max);
      out[i] = e;
      somme += e;
    }
    if (somme > 0) {
      for (let i = 0; i < NB_COUPS; i++) {
        if (masque[i]) out[i] /= somme;
      }
    }
    return out;
  }

  // La tête valeur de Maia3 émet trois logits dans l'ordre [loss, draw, win].
  function wdlDepuisLogits(logits) {
    const m = Math.max(logits[0], logits[1], logits[2]);
    const l = Math.exp(logits[0] - m);
    const d = Math.exp(logits[1] - m);
    const w = Math.exp(logits[2] - m);
    const s = l + d + w;
    return { win: w / s, draw: d / s, loss: l / s };
  }

  function supporteLotDynamique(sess) {
    const meta = sess && sess.outputMetadata;
    if (!Array.isArray(meta) || meta.length === 0) return true;
    for (let i = 0; i < meta.length; i++) {
      const forme = meta[i] && meta[i].shape;
      if (!forme || forme.length === 0) continue;
      if (typeof forme[0] === 'number') return false;
    }
    return true;
  }

  /** Vrai si WebAssembly est présent et la page n'est pas ouverte en file:. */
  function disponible() {
    if (typeof WebAssembly !== 'object' || WebAssembly === null ||
        typeof WebAssembly.instantiate !== 'function') {
      return false;
    }
    if (typeof BigInt64Array !== 'function') return false;
    if (typeof location !== 'undefined' && location.protocol === 'file:') return false;
    return true;
  }

  /** État courant du chargement : 'absent' | 'chargement' | 'pret' | 'erreur'. */
  function etat() {
    return etatCourant;
  }

  /** Message de la dernière erreur de chargement, ou null s'il n'y en a pas. */
  function erreur() {
    return erreurCourante;
  }

  function chargerScriptOrt(signal) {
    if (typeof ort !== 'undefined') return Promise.resolve();
    if (typeof document === 'undefined') {
      return Promise.reject(new Error(typeof tx === 'function'
        ? tx('Maia ne peut pas se charger hors navigateur.')
        : 'Maia ne peut pas se charger hors navigateur.'));
    }
    // Retirer une éventuelle balise orpheline d'une tentative précédente échouée.
    const ancien = document.querySelector('script[data-maia-ort]');
    if (ancien && ancien.parentNode) ancien.parentNode.removeChild(ancien);

    return new Promise((res, rej) => {
      if (signal && signal.aborted) {
        rej(new Error(typeof tx === 'function'
          ? tx('Chargement de Maia annulé.')
          : 'Chargement de Maia annulé.'));
        return;
      }
      const el = document.createElement('script');
      el.src = CHEMIN_ORT;
      el.async = true;
      el.dataset.maiaOrt = '1';
      let fini = false;
      const nettoyer = () => {
        el.onload = null;
        el.onerror = null;
        if (signal) signal.removeEventListener('abort', surAnnulation);
      };
      const surAnnulation = () => {
        if (fini) return;
        fini = true;
        nettoyer();
        if (el.parentNode) el.parentNode.removeChild(el);
        rej(new Error(typeof tx === 'function'
          ? tx('Chargement de Maia expiré.')
          : 'Chargement de Maia expiré.'));
      };
      el.onload = () => {
        if (fini) return;
        fini = true;
        nettoyer();
        if (typeof ort === 'undefined') {
          if (el.parentNode) el.parentNode.removeChild(el);
          rej(new Error(typeof tx === 'function'
            ? tx('ONNX Runtime ne s’est pas initialisé.')
            : 'ONNX Runtime ne s’est pas initialisé.'));
          return;
        }
        res();
      };
      el.onerror = () => {
        if (fini) return;
        fini = true;
        nettoyer();
        if (el.parentNode) el.parentNode.removeChild(el);
        rej(new Error(typeof tx === 'function'
          ? tx('Impossible de charger ONNX Runtime.')
          : 'Impossible de charger ONNX Runtime.'));
      };
      if (signal) signal.addEventListener('abort', surAnnulation);
      (document.head || document.documentElement).appendChild(el);
    });
  }

  /**
   * Charge ONNX Runtime Web, la table des coups et le modèle Maia3 (5M).
   * Idempotente pendant le chargement et une fois prêt ; peut être rappelée
   * après un échec. Échoue si rien n'est prêt au bout de 60 s.
   */
  function charger() {
    if (etatCourant === 'pret' && promesseChargement) return promesseChargement;
    if (etatCourant === 'chargement' && promesseChargement) return promesseChargement;
    if (!disponible()) {
      const err = new Error(typeof tx === 'function'
        ? tx('Maia n’est pas disponible dans cet environnement.')
        : 'Maia n’est pas disponible dans cet environnement.');
      etatCourant = 'erreur';
      erreurCourante = err.message;
      return Promise.reject(err);
    }

    etatCourant = 'chargement';
    erreurCourante = null;
    const controleur = typeof AbortController !== 'undefined' ? new AbortController() : null;

    const p = new Promise((res, rej) => {
      let annule = false;
      const minuteur = setTimeout(() => {
        annule = true;
        if (controleur) {
          try { controleur.abort(); } catch (e) { /* déjà annulé */ }
        }
        const err = new Error(typeof tx === 'function'
          ? tx('Maia ne répond pas (délai de chargement de 60 s dépassé).')
          : 'Maia ne répond pas (délai de chargement de 60 s dépassé).');
        etatCourant = 'erreur';
        erreurCourante = err.message;
        promesseChargement = null;
        rej(err);
      }, DELAI_CHARGEMENT_MS);

      (async () => {
        const optsFetch = controleur ? { signal: controleur.signal } : undefined;
        const [, repCoups, repModele] = await Promise.all([
          chargerScriptOrt(controleur ? controleur.signal : null),
          fetch(CHEMIN_COUPS, optsFetch),
          fetch(CHEMIN_MODELE, optsFetch),
        ]);
        if (annule) return;
        if (!repCoups.ok) {
          throw new Error(typeof tx === 'function'
            ? tx('Chargement des coups Maia impossible (HTTP {0}).', [repCoups.status])
            : formater('Chargement des coups Maia impossible (HTTP {0}).', [repCoups.status]));
        }
        if (!repModele.ok) {
          throw new Error(typeof tx === 'function'
            ? tx('Chargement du modèle Maia impossible (HTTP {0}).', [repModele.status])
            : formater('Chargement du modèle Maia impossible (HTTP {0}).', [repModele.status]));
        }
        const [listeCoups, tampon] = await Promise.all([
          repCoups.json(),
          repModele.arrayBuffer(),
        ]);
        if (annule) return;
        if (!Array.isArray(listeCoups) || listeCoups.length !== NB_COUPS) {
          throw new Error(typeof tx === 'function'
            ? tx('Table des coups Maia invalide.')
            : 'Table des coups Maia invalide.');
        }

        const table = new Map();
        for (let i = 0; i < listeCoups.length; i++) table.set(listeCoups[i], i);

        // Un thread et sans worker proxy : impose l'absence de SharedArrayBuffer
        // (pas d'en-têtes COOP/COEP) et respecte worker-src 'self'.
        /* une adresse complète : ort charge son module .mjs par import(), qui
           prendrait un chemin relatif pour un nom de paquet */
        ort.env.wasm.wasmPaths = new URL(CHEMIN_WASM, document.baseURI).href;
        ort.env.wasm.simd = true;
        ort.env.wasm.numThreads = 1;
        ort.env.wasm.proxy = false;

        const creee = await ort.InferenceSession.create(new Uint8Array(tampon), {
          executionProviders: ['wasm'],
          graphOptimizationLevel: 'all',
        });
        if (annule) {
          if (creee && typeof creee.release === 'function') {
            creee.release().catch(() => {});
          }
          return;
        }

        session = creee;
        indexCoups = table;
        lotDynamique = supporteLotDynamique(creee);
        clearTimeout(minuteur);
        etatCourant = 'pret';
        erreurCourante = null;
        res();
      })().catch((err) => {
        if (annule) return;
        clearTimeout(minuteur);
        const e = err instanceof Error ? err : new Error(String(err));
        etatCourant = 'erreur';
        erreurCourante = e.message;
        promesseChargement = null;
        rej(e);
      });
    });

    promesseChargement = p;
    return p;
  }

  function preparerPosition(entree) {
    if (typeof Chess !== 'function') {
      throw new Error(typeof tx === 'function'
        ? tx('Moteur de règles Chess absent.')
        : 'Moteur de règles Chess absent.');
    }
    if (!entree || typeof entree !== 'object' || typeof entree.fen !== 'string') {
      throw new Error(typeof tx === 'function'
        ? tx('Position Maia invalide.')
        : 'Position Maia invalide.');
    }
    const selfEloBrut = entree.selfElo;
    if (typeof selfEloBrut !== 'number' || !Number.isFinite(selfEloBrut)) {
      throw new Error(typeof tx === 'function'
        ? tx('Classement Elo Maia invalide.')
        : 'Classement Elo Maia invalide.');
    }
    const oppoEloBrut = (entree.oppoElo === undefined || entree.oppoElo === null)
      ? selfEloBrut
      : entree.oppoElo;
    if (typeof oppoEloBrut !== 'number' || !Number.isFinite(oppoEloBrut)) {
      throw new Error(typeof tx === 'function'
        ? tx('Classement Elo adverse Maia invalide.')
        : 'Classement Elo adverse Maia invalide.');
    }

    const selfElo = Math.round(borner(selfEloBrut, ELO_MIN, ELO_MAX));
    const oppoElo = Math.round(borner(oppoEloBrut, ELO_MIN, ELO_MAX));

    const plateaux = [];
    if (entree.historique !== undefined && entree.historique !== null) {
      if (!Array.isArray(entree.historique)) {
        throw new Error(typeof tx === 'function'
          ? tx('Historique Maia invalide.')
          : 'Historique Maia invalide.');
      }
      // Le modèle n'utilise que 7 positions antérieures en plus de la courante.
      const debut = Math.max(0, entree.historique.length - (HISTOIRE - 1));
      for (let i = debut; i < entree.historique.length; i++) {
        plateaux.push(new Chess(entree.historique[i]));
      }
    }
    const courant = new Chess(entree.fen);
    plateaux.push(courant);

    const tokens = encoderHistorique(plateaux);
    const miroir = courant.turn() === 'b';
    const legaux = courant.moves({ verbose: true });
    const masque = new Uint8Array(NB_COUPS);
    const coupsLegaux = [];
    for (let i = 0; i < legaux.length; i++) {
      const m = legaux[i];
      const uci = m.from + m.to + (m.promotion || '');
      const cle = miroir ? miroirCoup(uci) : uci;
      const idx = indexCoups.get(cle);
      if (idx === undefined) continue;
      masque[idx] = 1;
      coupsLegaux.push({ uci, idx });
    }
    if (coupsLegaux.length === 0) {
      throw new Error(typeof tx === 'function'
        ? tx('Aucun coup légal dans cette position.')
        : 'Aucun coup légal dans cette position.');
    }

    return { tokens, selfElo, oppoElo, masque, coupsLegaux };
  }

  function decoderSortie(prep, logitsMove, logitsValue) {
    const probas = softmaxMasque(logitsMove, prep.masque);
    const tries = prep.coupsLegaux
      .map((e) => [e.uci, probas[e.idx]])
      .sort((a, b) => b[1] - a[1]);
    return {
      coups: new Map(tries),
      wdl: wdlDepuisLogits(logitsValue),
    };
  }

  async function executerLot(preps) {
    const n = preps.length;
    let packed;
    if (n === 1) {
      packed = preps[0].tokens;
    } else {
      packed = new Float32Array(n * TOKENS_PAR_POSITION);
      for (let i = 0; i < n; i++) packed.set(preps[i].tokens, i * TOKENS_PAR_POSITION);
    }
    const selfElos = new BigInt64Array(n);
    const oppoElos = new BigInt64Array(n);
    for (let i = 0; i < n; i++) {
      selfElos[i] = BigInt(preps[i].selfElo);
      oppoElos[i] = BigInt(preps[i].oppoElo);
    }
    const entreesOrt = {
      tokens: new ort.Tensor('float32', packed, [n, NB_CASES, DIM_ENTREE]),
      self_elo: new ort.Tensor('int64', selfElos, [n]),
      oppo_elo: new ort.Tensor('int64', oppoElos, [n]),
    };
    const sorties = await session.run(entreesOrt);
    const logitsMove = sorties && sorties.logits_move && sorties.logits_move.data;
    const logitsValue = sorties && sorties.logits_value && sorties.logits_value.data;
    if (!logitsMove || !logitsValue ||
        logitsMove.length < n * NB_COUPS || logitsValue.length < n * 3) {
      throw new Error(typeof tx === 'function'
        ? tx('Sortie du modèle Maia inattendue.')
        : 'Sortie du modèle Maia inattendue.');
    }
    const resultats = new Array(n);
    for (let i = 0; i < n; i++) {
      resultats[i] = decoderSortie(
        preps[i],
        logitsMove.subarray(i * NB_COUPS, (i + 1) * NB_COUPS),
        logitsValue.subarray(i * 3, (i + 1) * 3)
      );
    }
    return resultats;
  }

  /* Une seule inférence à la fois sur la session ONNX, sans jamais laisser une
     erreur passée bloquer les demandes suivantes (comme Moteur.demande). */
  function enfiler(tache) {
    const executer = () => Promise.resolve().then(() => {
      if (etatCourant !== 'pret' || !session || !indexCoups) {
        throw new Error(typeof tx === 'function'
          ? tx('Maia n’est pas chargé.')
          : 'Maia n’est pas chargé.');
      }
      return tache();
    });
    const p = file.then(executer, executer);
    file = p.catch(() => {});
    return p;
  }

  /**
   * Calcule la distribution des coups légaux et le WDL (point de vue du trait)
   * pour une position.
   * @param {{ fen: string, historique?: string[], selfElo: number, oppoElo?: number }} entree
   * @returns {Promise<{ coups: Map<string, number>, wdl: { win: number, draw: number, loss: number } }>}
   */
  function politique(entree) {
    return enfiler(async () => {
      const res = await executerLot([preparerPosition(entree)]);
      return res[0];
    });
  }

  /**
   * Calcule politique et WDL pour un tableau de positions, par lots de 32 par
   * appel à session.run, en conservant l'ordre d'entrée.
   * @param {Array<{ fen: string, historique?: string[], selfElo: number, oppoElo?: number }>} entrees
   */
  function politiques(entrees) {
    return enfiler(async () => {
      if (!Array.isArray(entrees)) {
        throw new Error(typeof tx === 'function'
          ? tx('La liste des positions Maia doit être un tableau.')
          : 'La liste des positions Maia doit être un tableau.');
      }
      if (entrees.length === 0) return [];
      const resultats = new Array(entrees.length);
      for (let debut = 0; debut < entrees.length; debut += TAILLE_LOT) {
        const fin = Math.min(debut + TAILLE_LOT, entrees.length);
        const preps = new Array(fin - debut);
        for (let i = debut; i < fin; i++) preps[i - debut] = preparerPosition(entrees[i]);
        if (preps.length > 1 && !lotDynamique) {
          for (let k = 0; k < preps.length; k++) {
            const un = await executerLot([preps[k]]);
            resultats[debut + k] = un[0];
          }
        } else {
          const lot = await executerLot(preps);
          for (let k = 0; k < lot.length; k++) resultats[debut + k] = lot[k];
        }
      }
      return resultats;
    });
  }

  /**
   * Tire un coup UCI dans la Map selon les probabilités pondérées par p^(1/T),
   * avec T = 1 par défaut et T = 0 pour le coup le plus probable. Ne renvoie
   * jamais un coup de probabilité nulle.
   * @param {Map<string, number>} coups
   * @param {() => number} [alea]
   * @param {number} [temperature]
   */
  function tirer(coups, alea, temperature) {
    if (!(coups instanceof Map) || coups.size === 0) {
      throw new Error(typeof tx === 'function'
        ? tx('Aucun coup disponible pour le tirage.')
        : 'Aucun coup disponible pour le tirage.');
    }
    const t = (temperature === undefined || temperature === null) ? 1 : temperature;
    if (typeof t !== 'number' || !Number.isFinite(t) || t < 0) {
      throw new Error(typeof tx === 'function'
        ? tx('Température de tirage invalide.')
        : 'Température de tirage invalide.');
    }
    const tirage = typeof alea === 'function' ? alea : Math.random;

    const positifs = [];
    let meilleur = null;
    let meilleurP = -1;
    for (const [uci, p] of coups.entries()) {
      if (!(p > 0) || !Number.isFinite(p)) continue;
      positifs.push([uci, p]);
      if (p > meilleurP) {
        meilleurP = p;
        meilleur = uci;
      }
    }
    if (positifs.length === 0) {
      throw new Error(typeof tx === 'function'
        ? tx('Tous les coups ont une probabilité nulle.')
        : 'Tous les coups ont une probabilité nulle.');
    }
    if (t === 0 || positifs.length === 1) return meilleur;

    const candidats = [];
    const poids = [];
    let somme = 0;
    if (t === 1) {
      for (let i = 0; i < positifs.length; i++) {
        const w = positifs[i][1];
        candidats.push(positifs[i][0]);
        poids.push(w);
        somme += w;
      }
    } else {
      // Passer par ln(p) - max(ln(p)) évite le sous-dépassement flottant sur
      // p^(1/T) quand T est petit.
      const maxLn = Math.log(meilleurP);
      for (let i = 0; i < positifs.length; i++) {
        const w = Math.exp((Math.log(positifs[i][1]) - maxLn) / t);
        if (!(w > 0)) continue;
        candidats.push(positifs[i][0]);
        poids.push(w);
        somme += w;
      }
    }
    if (candidats.length === 0 || !(somme > 0)) return meilleur;

    const cible = tirage() * somme;
    let cumul = 0;
    for (let i = 0; i < candidats.length; i++) {
      cumul += poids[i];
      if (cible < cumul) return candidats[i];
    }
    return candidats[candidats.length - 1];
  }

  /* Convertit un Elo chess.com en Elo Maia (échelle Lichess).
     Calibrage empirique sur les parties de l'utilisateur : ses adversaires de
     200 à 500 Elo chess.com (366 en moyenne) sont le mieux imités par Maia à
     800, et ceux de 400 à 499 par Maia à 1 000. On applique donc un décalage
     de +430 jusqu'à 400 Elo (366 + 430 = 796 ≈ 800), décroissant linéairement
     jusqu'à +150 à 2 000 Elo, puis +150 au-delà ; résultat arrondi à 10 près
     et borné à la plage entraînée de Maia3 [600, 2 600].
     Attention : au-delà de 500 Elo chess.com, ce décalage est une estimation
     non mesurée sur des parties réelles. */
  function eloDepuisChesscom(elo) {
    const n = Number(elo);
    if (!Number.isFinite(n)) {
      throw new Error(typeof tx === 'function'
        ? tx('Elo chess.com invalide.')
        : 'Elo chess.com invalide.');
    }
    let decalage;
    if (n <= 400) decalage = 430;
    else if (n >= 2000) decalage = 150;
    else decalage = 430 - 280 * (n - 400) / 1600;
    const arrondi = Math.round((n + decalage) / 10) * 10;
    return borner(arrondi, 600, 2600);
  }

  return {
    disponible,
    etat,
    erreur,
    charger,
    politique,
    politiques,
    tirer,
    eloDepuisChesscom,
  };
})();

if (typeof window !== 'undefined') window.Maia = Maia;
if (typeof module !== 'undefined' && module.exports) module.exports = Maia;
