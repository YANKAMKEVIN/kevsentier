# Kevsentier

**Les routines du quotidien, un petit pas après l’autre.**

Kevsentier est une appli web installable (PWA, 100 % hors ligne) pour les familles :
les enfants de 3 à 9 ans suivent leurs routines du matin, du soir, des devoirs ou des
coups de main comme un **sentier illustré** que leur compagnon animal parcourt à chaque
étape faite. Les parents configurent tout derrière un code.

## Côté enfant

- **Des images, pas des mots** : chaque étape a une grande illustration, et la consigne est
  **lue à voix haute** (synthèse vocale française) pour les enfants qui ne lisent pas encore.
- **Le sentier** : six compagnons au choix (Filou le renard, Câlin l’ourson, Plume la chouette,
  Pompon le lapin, Tic-Tac la tortue, Braise le petit dragon) avancent sur cinq décors
  (lever de soleil, nuit étoilée, cabane à savoir, maison douce, jardin des jeux).
- **Minuteur visuel** : un disque coloré qui se vide (brossage des dents, devoirs, lecture).
- **Étoiles** à chaque étape, **bonus** et **fête** en fin de routine, avec un **autocollant
  surprise** à retourner (30 autocollants communs, rares et brillants à collectionner).
- **Récompenses** : l’enfant échange ses étoiles ; papa ou maman accorde ou refuse.
- **Série** de jours réussis (les jours sans routine ne la cassent pas).

## Côté parents

- Espace protégé par un **code à 4 chiffres** (haché et salé, jamais stocké en clair,
  délai croissant après plusieurs erreurs, récupération par question « pour les grands »).
- **Aujourd’hui** : demandes de récompense, avancement de chaque enfant, ajustement d’étoiles.
- **Semaine** : jours réussis, taux, étoiles gagnées, série, durée médiane, et un conseil
  ciblé sur l’étape la plus souvent oubliée.
- **Éditeurs** : routines (nom, heure, jours, enfants, décor, étapes avec image et minuteur,
  ordre, étoiles), enfants (compagnon, couleur, routines), récompenses.
- **Réglages** : sons, voix, animations réduites, heure de début de journée (couchers
  tardifs), export et import de la sauvegarde, remise à zéro.

## Technique

- Vite + TypeScript strict, sans framework : moteur pur et testé (`src/core`), interface en
  écrans modulaires (`src/ui`), direction artistique 100 % vectorielle générée en code
  (`src/art`), sons synthétisés en WebAudio (`src/audio`).
- **Sauvegarde versionnée** : enveloppe avec somme de contrôle, migrations successives,
  validation défensive de tout ce qui est lu, copie de secours automatique de la version
  précédente, export/import JSON, écriture immédiate quand l’appli passe en arrière-plan.
- **Hors ligne** : service worker généré au build avec la liste exacte des fichiers.
- **Mobile d’abord** : aucune image bitmap à charger, animations en CSS et `requestAnimationFrame`,
  mise en page paysage dédiée pour tablette.

```bash
npm ci
npm run dev        # développement
npm run ci         # types + lint + tests + build + parcours complet dans Chromium
node scripts/icones.mjs   # régénère les icônes PNG depuis le logo vectoriel
```

`npm run e2e` joue tout le parcours (premier lancement, deux enfants, routine complète,
fête, espace parents, édition, récompense, rechargement, série sur plusieurs jours,
tablette, hors ligne) et dépose les captures dans `e2e/out/`.

Astuce démo : `?t=<epoch ms>` dans l’URL décale l’horloge de l’appli.
