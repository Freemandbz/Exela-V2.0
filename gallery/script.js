// ---------------------------------------------------------------
//  Galerie — chargement des images, apparition fluide, lightbox
// ---------------------------------------------------------------

// Pour utiliser VOS propres photos : déposez vos fichiers dans le dossier
// "photos/" à côté de ce script, puis listez-les ci-dessous, par exemple :
//   { src: "photos/plage.jpg", caption: "Côte au matin" }
// Les hauteurs variées se gèrent toutes seules (grille en maçonnerie).
// Par défaut, 18 images de démonstration locales sont chargées.

const PHOTOS = Array.from({ length: 18 }, (_, i) => {
  const name = `photos/demo-${String(i + 1).padStart(2, "0")}.svg`;
  return { src: name, full: name, caption: `Image ${String(i + 1).padStart(2, "0")}` };
});

const gallery = document.getElementById("gallery");

// --- Construction de la grille -------------------------------------------
PHOTOS.forEach((photo, index) => {
  const card = document.createElement("figure");
  card.className = "card";
  card.dataset.index = index;

  const img = document.createElement("img");
  img.loading = "lazy";
  img.src = photo.src;
  img.alt = photo.caption;

  card.appendChild(img);
  card.addEventListener("click", () => openLightbox(index));
  gallery.appendChild(card);
});

// --- Apparition progressive au défilement --------------------------------
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 }
);
document.querySelectorAll(".card").forEach((c) => io.observe(c));

// --- Lightbox -------------------------------------------------------------
const lightbox = document.getElementById("lightbox");
const lbImage = document.getElementById("lbImage");
const lbCaption = document.getElementById("lbCaption");
let current = 0;

function openLightbox(index) {
  current = index;
  render();
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function render() {
  const p = PHOTOS[current];
  lbImage.src = p.full || p.src;
  lbImage.alt = p.caption;
  lbCaption.textContent = p.caption;
}

function step(dir) {
  current = (current + dir + PHOTOS.length) % PHOTOS.length;
  render();
}

document.getElementById("lbClose").addEventListener("click", closeLightbox);
document.getElementById("lbPrev").addEventListener("click", () => step(-1));
document.getElementById("lbNext").addEventListener("click", () => step(1));

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});
