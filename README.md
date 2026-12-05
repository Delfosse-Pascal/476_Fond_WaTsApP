# Fonds WhatsApp — site statique local

<!-- bloc-github:debut -->
> 📦 **Dépôt GitHub de la collection « 476_Fond_WaTsApP »** — fichiers texte uniquement ; les médias restent sur le site.

- 🌐 **Site en ligne** : <https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/476_Fond_WaTsApP/index.html>
- 💾 **En local** : copiez le dossier complet (avec les médias) et double-cliquez sur `index.html`.

## 📁 Contenu du dossier

| Dossier | Contenu (premier niveau) |
|---|---|
| racine | HTML : 1 · sous-dossiers (non versionnés) : 3 |
| `assets/` | code : 2 |
| `images/` | HTML : 10 · images : 463 |
| `musique/` | HTML : 2 · audio : 7 |

## 🚫 Ce que ce dépôt GitHub contient (et ne contient pas)

- Seuls les **fichiers texte** (HTML, CSS, JS, JSON, Markdown, TXT, scripts) de la racine et des sous-dossiers directs sont versionnés, 10 Mo maximum par fichier.
- **Ne sont pas versionnés** : images, audio, vidéos, polices, curseurs, PDF et ebooks, archives, exécutables, ainsi que tous les sous-dossiers de 2e niveau et plus.
- Un clone du dépôt ne contient donc pas les médias : la consultation complète se fait en ligne ou avec une copie locale du dossier.
<!-- bloc-github:fin -->


Site statique généré automatiquement à partir du dossier `476_Fond_WaTsApP`.
Aucun framework, HTML/CSS/JS pur. Fonctionne **hors-ligne** via `file://` ou via un serveur HTTP local.

## Contenu

- **463 images** (jpg / png) dans `images/`, réparties sur **10 pages** (`index.html`, `page-2.html`, … `page-10.html`).
- **7 musiques** (mp3) dans `musique/` (`index.html` + `player.html` popup persistant).
- `assets/styles.css` + `assets/app.js` : feuille de style et script locaux.
- `index.html` racine : page d'accueil avec tuiles et bouton musique.

## Comment ouvrir le site

### Option 1 — double-clic
Ouvrir `index.html` à la racine du dossier dans Chrome, Firefox ou Edge.
La navigation, le thème, la police, la lightbox fonctionnent.
La popup musique fonctionne aussi (les navigateurs autorisent `window.open` depuis `file://`).

### Option 2 — serveur HTTP local (recommandé)
Depuis le dossier `476_Fond_WaTsApP` :

```
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000/> dans un navigateur.

## Fonctionnalités

| Bouton (toolbar) | Action |
|---|---|
| **Musique** | Ouvre le lecteur audio dans une **fenêtre popup persistante** (`bb_music_player`). Reste actif quand vous naviguez. |
| **Police** | Cycle **5 polices** : Dancing Script (par défaut, calligraphique), Georgia, Trebuchet MS, Courier New, Comic Sans MS. Persistance via `localStorage`. |
| **Accueil** | Retour à `index.html` racine, via chemin relatif calculé sur la profondeur. |
| **Mode** | Bascule **thème clair / sombre**. Persistance via `localStorage`. |

Autres :
- **Lightbox** : clic sur une image → plein écran. Touches `Échap` ferme, `←` / `→` naviguent.
- **Pagination** : Précédent / Suivant + numéros sur toutes les pages images.
- **Hors-ligne** : aucune ressource externe n'est bloquante. Le site fonctionne avec Internet désactivé.

## Notes sur les ressources externes (§5bis de la spec)

Le site charge plusieurs ressources hébergées sur `filedn.eu` (style global de Pascal, menu commun, favicon).
Ces ressources sont **optionnelles** : si elles échouent (mode hors-ligne, panne CDN), le site reste pleinement fonctionnel grâce aux fichiers locaux `assets/styles.css` et `assets/app.js`.

Particularités gérées :

- **A. `menu.js` du CDN** réécrit le `innerHTML` du premier `<header>`. Cela **détruit les event listeners directement attachés** aux boutons. → Le script local utilise une **délégation sur `document`** pour survivre.
- **A. Layout du header** : `menu.js` injecte une `<nav class="menu">` à l'intérieur du même `<header>` que la toolbar. → Le CSS local force `display: flex; flex-direction: column` sur `header.bb-header` pour éviter chevauchement et garantir un centrage à 3 lignes empilées (social-menu → nav externe → toolbar).
- **B. `basedusite.css` du CDN** peut imposer `float`/`display:inline` sur les listes : surchargé avec `!important` et sélecteurs spécifiques `body > header.bb-header …`.
- **C. Ordre `defer`** : `menu.js` est en `defer` et s'exécute sur `DOMContentLoaded`. Notre `app.js` n'attend pas un binding direct sur les boutons : il utilise uniquement la délégation, donc l'ordre n'a aucun impact.
- **D. Restauration thème/police** : un script synchrone en `<head>` lit `localStorage` **avant** le rendu pour éviter un flash de thème incorrect.

## Encodage des noms de fichier

Tous les noms de fichier contenant espaces / parenthèses (ex. `Musique (1).mp3`) sont **URL-encodés** dans les `src` / `href` (`Musique%20%281%29.mp3`). Vérifié : la lecture fonctionne en `file://` comme en HTTP.

## Structure

```
476_Fond_WaTsApP/
├── index.html                  ← accueil
├── README.md                   ← ce fichier
├── assets/
│   ├── styles.css
│   └── app.js
├── images/
│   ├── index.html              ← page 1
│   ├── page-2.html
│   ├── … page-10.html
│   └── *.jpg / *.png           (463 images)
└── musique/
    ├── index.html
    ├── player.html             ← popup persistant
    └── Musique (1..7).mp3      (7 morceaux)
```

## Régénérer le site

Le site a été produit par un générateur Python. Le script de génération n'est pas inclus dans la livraison ; si vous souhaitez régénérer (par exemple après avoir ajouté de nouvelles images), demandez-le et il sera reconstruit avec la même logique :

- pagination automatique (~48 images par page, scindage automatique au-delà),
- détection des extensions image (`jpg`, `png`, `gif`, `webp`) et audio (`mp3`, `ogg`, `wav`, `m4a`, `flac`),
- encodage URL des noms de fichier contenant espaces ou caractères spéciaux,
- mise à jour automatique de ce `README.md`.
