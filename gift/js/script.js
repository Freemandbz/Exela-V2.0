/* =========================================================
   Un cadeau pour toi — logique
   États : closed → untying → untied → lidoff → envelopes
   ========================================================= */

/* ---------------------------------------------------------
   📸 TES PHOTOS
   Dépose tes images dans le dossier  gift/images/
   puis remplace la liste ci-dessous. Exemple :

   const PHOTOS = [
     { src: "images/nous-1.jpg", cap: "Notre premier jour" },
     { src: "images/nous-2.jpg", cap: "Vacances" },
     { src: "images/nous-3.jpg", cap: "" },
   ];

   Laisse la liste vide pour afficher des cadres "à venir".
   (5 photos maximum s'affichent dans l'éventail.)
---------------------------------------------------------- */
const PHOTOS = [
  // pos = cadrage du visage dans le cadre (horizontal vertical).
  // Baisse le 2e % pour remonter sur les têtes, monte-le pour descendre.
  { src: "images/photo-1.png", cap: "", pos: "50% 30%" },
  { src: "images/photo-2.jpg", cap: "", pos: "50% 24%" },
  { src: "images/photo-3.jpg", cap: "", pos: "52% 30%" },
  { src: "images/photo-4.jpg", cap: "", pos: "50% 22%" },
  { src: "images/photo-5.jpg", cap: "", pos: "50% 28%" },
];

/* ---------------------------------------------------------
   💌 TA LETTRE
   Le texte se modifie dans index.html, à la fin du fichier,
   à l'intérieur de  <div class="letter-sheet"> ... </div>.
---------------------------------------------------------- */

(function () {
  "use strict";

  const gift      = document.getElementById("gift");
  const bow       = document.getElementById("bow");
  const lid       = document.getElementById("lid");
  const papers    = document.getElementById("papers");
  const envPhotos = document.getElementById("envPhotos");
  const envLetter = document.getElementById("envLetter");
  const hint      = document.getElementById("hint");
  const reset     = document.getElementById("reset");

  const reveal      = document.getElementById("reveal");
  const panelPhotos = document.getElementById("panelPhotos");
  const panelLetter = document.getElementById("panelLetter");
  const photoFan    = document.getElementById("photoFan");
  const photoNote   = document.getElementById("photoNote");
  const letterSheet = document.getElementById("letterSheet");

  // Personal letter (from js/content.js) overrides the default template.
  if (window.GIFT_CONTENT && window.GIFT_CONTENT.letterHTML && letterSheet) {
    letterSheet.innerHTML = window.GIFT_CONTENT.letterHTML;
  }

  const HINTS = {
    closed:    "Appuie sur le nœud du cadeau 🎀",
    untying:   "Le nœud se défait…",
    untied:    "Maintenant, soulève le couvercle ✨",
    lidoff:    "Quelque chose dépasse… tire dessus 👀",
    envelopes: "Deux enveloppes ! Ouvre-les 💌",
    done:      "Pour toi, avec tout mon cœur ♥",
  };

  let photosOpened = false;
  let letterOpened = false;

  /* ---- helpers ---- */
  const setState = (s) => gift.setAttribute("data-state", s);
  const getState = () => gift.getAttribute("data-state");

  function setHint(text) {
    hint.classList.add("swap");
    setTimeout(() => {
      hint.textContent = text;
      hint.classList.remove("swap");
    }, 240);
  }
  const showReset = () => reset.classList.add("show");

  /* ---- build the photo cards + fan layout ---- */
  function buildPhotos() {
    photoFan.innerHTML = "";
    const real = PHOTOS.filter((p) => p && p.src).slice(0, 5);
    const list = real.length
      ? real
      : [{ ph: "✿" }, { ph: "❀" }, { ph: "✿" }, { ph: "❀" }];

    list.forEach((p) => {
      const card = document.createElement("div");
      card.className = "photo";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", "Mettre cette photo devant");
      if (p.src) {
        const img = document.createElement("img");
        img.src = p.src;
        img.alt = p.cap || "photo";
        img.draggable = false;
        if (p.pos) img.style.objectPosition = p.pos;
        img.onerror = () => img.replaceWith(makePlaceholder(p.ph || "♥"));
        card.appendChild(img);
      } else {
        card.appendChild(makePlaceholder(p.ph || "♥"));
      }
      const cap = document.createElement("span");
      cap.className = "photo-cap";
      cap.textContent = p.cap || "";
      card.appendChild(cap);
      // click / tap → bring this photo to the front
      card.addEventListener("click", () => promotePhoto(card));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          promotePhoto(card);
        }
      });
      photoFan.appendChild(card);
    });

    photoNote.textContent = real.length
      ? "Appuie sur une photo pour la mettre devant 💕"
      : "Ajoute tes photos dans le dossier images/ ✨";
  }
  function makePlaceholder(symbol) {
    const ph = document.createElement("div");
    ph.className = "photo-ph";
    ph.textContent = symbol;
    return ph;
  }

  // spread the photos into a fan (called when the panel opens)
  function layoutFan() {
    const cards = [...photoFan.querySelectorAll(".photo")];
    const n = cards.length;
    const spread = Math.min(26, 46 / Math.max(n - 1, 1)); // deg between cards
    const start = -((n - 1) / 2) * spread;
    cards.forEach((card, i) => {
      const ang = start + i * spread;
      const x = ang * 4.2;                       // px, fan outward
      const y = Math.abs(ang) * 1.5 - 10;        // slight arc dip
      const fan = `translate(${x}px, ${y}px) rotate(${ang}deg) scale(1)`;
      card.dataset.fan = fan;                    // remembered resting pose
      card.dataset.baseZ = String(10 + i);       // stacking in the fan
      card.classList.remove("is-front");
      card.style.zIndex = String(10 + i);
      card.style.transition = "none";
      card.style.transform = "translate(0,30px) rotate(0deg) scale(.6)";
      card.style.opacity = "0";
      // next frame → animate to final fan position
      requestAnimationFrame(() => {
        card.style.transition = "";
        card.style.transitionDelay = (0.06 * i) + "s";
        card.style.transform = fan;
        card.style.opacity = "1";
      });
    });
  }

  // bring one photo to the front; the others fall back into the fan.
  // tapping the photo that is already in front advances to the next one,
  // so you can flick through them all one after another.
  function promotePhoto(card) {
    const cards = [...photoFan.querySelectorAll(".photo")];
    if (card.classList.contains("is-front") && cards.length > 1) {
      const idx = cards.indexOf(card);
      card = cards[(idx + 1) % cards.length];
    }
    cards.forEach((c) => {
      if (c === card) return;
      c.classList.remove("is-front");
      c.style.transitionDelay = "0s";
      c.style.zIndex = c.dataset.baseZ || "10";
      if (c.dataset.fan) c.style.transform = c.dataset.fan;
    });
    card.style.transitionDelay = "0s";
    card.style.zIndex = "60";
    card.classList.add("is-front");
    // upright, centred and a little bigger
    card.style.transform = "translate(0px, -16px) rotate(0deg) scale(1.12)";
    burstFromEl(card, 6);
  }

  /* ---- little hearts burst ---- */
  function burstHearts(x, y, count) {
    for (let i = 0; i < count; i++) {
      const h = document.createElement("span");
      h.textContent = Math.random() > .5 ? "♥" : "✿";
      const ang = Math.random() * Math.PI * 2;
      const dist = 40 + Math.random() * 90;
      h.style.cssText = `
        position:fixed; left:${x}px; top:${y}px; z-index:90;
        font-size:${12 + Math.random() * 16}px;
        color:${Math.random() > .5 ? "#F3A7BC" : "#E58CA6"};
        pointer-events:none; will-change:transform,opacity;`;
      document.body.appendChild(h);
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 40;
      h.animate(
        [
          { transform: "translate(0,0) scale(.4)", opacity: 1 },
          { transform: `translate(${dx}px,${dy}px) scale(1.1) rotate(${(Math.random()*360)|0}deg)`, opacity: 0 },
        ],
        { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" }
      ).onfinish = () => h.remove();
    }
  }
  function burstFromEl(el, count) {
    const r = el.getBoundingClientRect();
    burstHearts(r.left + r.width / 2, r.top + r.height / 2, count);
  }

  /* =======================================================
     FLOW
     ======================================================= */

  // 1) untie the bow
  function untieBow() {
    if (getState() !== "closed") return;
    setState("untying");
    setHint(HINTS.untying);
    burstFromEl(bow, 10);
    setTimeout(() => {
      setState("untied");
      setHint(HINTS.untied);
    }, 1250);
  }

  // 2) lift the lid off
  function liftLid() {
    if (getState() !== "untied") return;
    setState("lidoff");
    setHint(HINTS.lidoff);
    setTimeout(() => burstFromEl(lid, 8), 300);
  }

  // 3) pull the papers → envelopes rise
  function pullPapers() {
    if (getState() !== "lidoff") return;
    setState("envelopes");
    setHint(HINTS.envelopes);
    showReset();
    burstFromEl(papers, 14);
  }

  /* ---- reveal overlay ---- */
  function openReveal(which) {
    panelPhotos.classList.toggle("active", which === "photos");
    panelLetter.classList.toggle("active", which === "letter");
    reveal.classList.add("show");
    reveal.setAttribute("aria-hidden", "false");
    if (which === "photos") setTimeout(layoutFan, 80);
  }
  function closeReveal() {
    reveal.classList.remove("show");
    reveal.setAttribute("aria-hidden", "true");
  }

  // 4a) open the photo envelope
  function openPhotos() {
    if (getState() !== "envelopes") return;
    envPhotos.classList.add("open");
    burstFromEl(envPhotos, 12);
    photosOpened = true;
    setTimeout(() => openReveal("photos"), 260);
    maybeDone();
  }

  // 4b) open the letter envelope
  function openLetter() {
    if (getState() !== "envelopes") return;
    envLetter.classList.add("open");
    burstFromEl(envLetter, 12);
    letterOpened = true;
    setTimeout(() => openReveal("letter"), 260);
    maybeDone();
  }

  function maybeDone() {
    if (photosOpened && letterOpened) setHint(HINTS.done);
  }

  /* ---- reset everything ---- */
  function resetAll() {
    photosOpened = false;
    letterOpened = false;
    envPhotos.classList.remove("open");
    envLetter.classList.remove("open");
    reset.classList.remove("show");
    closeReveal();
    setState("closed");
    setHint(HINTS.closed);
  }

  /* =======================================================
     WIRING
     ======================================================= */
  function bindClick(el, fn) {
    if (!el) return;
    el.addEventListener("click", fn);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fn();
      }
    });
  }

  bindClick(bow, untieBow);
  bindClick(lid, liftLid);
  bindClick(papers, pullPapers);
  bindClick(envPhotos, openPhotos);
  bindClick(envLetter, openLetter);
  reset.addEventListener("click", resetAll);

  // close reveal
  reveal.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", closeReveal)
  );
  document.getElementById("revealBackdrop")
    .addEventListener("click", closeReveal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && reveal.classList.contains("show")) closeReveal();
  });

  /* ambient hearts */
  (function ambient() {
    const host = document.querySelector(".ambient");
    const glyphs = ["♥", "✿", "❀", "♡"];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
      s.style.left = Math.random() * 100 + "vw";
      s.style.setProperty("--s", 12 + Math.random() * 20 + "px");
      s.style.setProperty("--d", 12 + Math.random() * 12 + "s");
      s.style.setProperty("--delay", Math.random() * 14 + "s");
      host.appendChild(s);
    }
  })();

  buildPhotos();
})();
