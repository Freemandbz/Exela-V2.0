# 🎁 Un cadeau pour toi

Un petit site interactif : une boîte cadeau rose (#FFC5D3) sur fond blanc.

## Comment l'ouvrir ?
1. **Appuie sur le nœud** → il se défait.
2. **Soulève le couvercle** → il glisse sur le côté et des bouts de papier dépassent.
3. **Tire sur les bouts de papier** → deux enveloppes sortent de la boîte.
4. **Enveloppe « Nos photos »** → les photos s'étalent en éventail.
5. **Enveloppe « Une lettre »** → la lettre apparaît.

Le bouton **↺ Recommencer** remet tout à zéro.

## Ouvrir le site
Ouvre simplement `index.html` dans un navigateur (double-clic).

## ✏️ Personnaliser

### Les photos
1. Mets tes images dans le dossier **`images/`** (ex. `images/1.jpg`, `images/2.jpg`…).
2. Ouvre **`js/script.js`** et remplis la liste `PHOTOS` tout en haut :

```js
const PHOTOS = [
  { src: "images/1.jpg", cap: "Notre premier jour" },
  { src: "images/2.jpg", cap: "Vacances" },
  { src: "images/3.jpg", cap: "" },
];
```

- `src` = le chemin de la photo · `cap` = une petite légende (facultatif).
- Jusqu'à **5 photos** s'affichent dans l'éventail.
- Si la liste reste vide, des cadres « à venir » s'affichent.

### La lettre
Modifie le texte directement dans **`index.html`**, à l'intérieur de
`<div class="letter-sheet"> … </div>` (vers la fin du fichier).

### La couleur
Tout part de la variable `--pink: #FFC5D3` dans **`css/style.css`** (section `:root`).

## Fichiers
```
gift/
├── index.html      ← structure + texte de la lettre
├── css/style.css   ← couleurs et animations
├── js/script.js    ← logique + liste des PHOTOS
└── images/         ← tes photos ici
```
