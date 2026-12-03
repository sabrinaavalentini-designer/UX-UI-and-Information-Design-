/* =========================================================
   Sabrina Valentini – landing page
   1. Dati dei progetti
   2. Scena notte → giorno guidata dallo scroll
   3. Anteprima in hover e modal (componenti Bootstrap)
   4. Cookie "simpatici"
   ========================================================= */

// ---------- 1. Progetti ----------
// side: "night" = lato notturno, "day" = lato a colori
const projects = {
  nox: {
    side: "night",
    title: "Nox Index",
    cat: "Information design",
    desc: "Uno schedario di 40 specie notturne minacciate dall'inquinamento luminoso. Ogni scheda è forata: più fori, più la specie è a rischio.",
    credit: "In collaborazione con Eris Edizioni · ISIA Roma Design",
    count: 6,
    cover: [6, 1, 2],
  },
  notbooks: {
    side: "night",
    title: "Not Books",
    cat: "Comunicazione",
    desc: "Manifesti, brochure e cartoline per una mostra che ripensa il libro come presenza viva. Ogni pezzo ha due facce, una bianca e una nera.",
    credit: "Progetto di gruppo · ISIA Roma Design",
    count: 13,
    cover: [1, 2, 5],
  },
  ex: {
    side: "night",
    title: "EX – fuori da",
    cat: "Manifesto",
    desc: "Le parole che iniziano con “ex” diventano segno per raccontare l'uscita dai margini. Tra i 50 poster selezionati per le affissioni del MOUE26.",
    credit: "Progetto di gruppo",
    count: 8,
    cover: [6, 3, 7],
  },
  legge194: {
    side: "night",
    title: "Legge 194",
    cat: "Prototipazione",
    desc: "Un sito-percorso che fa vivere passo dopo passo l'iter previsto dalla legge. Toni scuri per i momenti difficili, chiari per quelli di aiuto.",
    credit: "Progetto di gruppo · ISIA Roma Design",
    count: 8,
    cover: [1, 2, 6],
  },
  rde: {
    side: "day",
    title: "RDE Festival",
    cat: "Identità visiva",
    desc: "Il festival di ISIA Roma Design. Un sistema variabile costruito attorno al numero dell'edizione, dal logo ai social fino ai gadget.",
    credit: "Progetto di gruppo · ISIA Roma Design",
    count: 13,
    cover: [7, 9, 5],
  },
  dimora: {
    side: "day",
    title: "Dimora",
    cat: "Design dei sistemi",
    desc: "Magazine, sito e kit didattici per bambine e bambini: tre strumenti per raccontare l'Obiettivo 15 dell'Agenda 2030, “Vita sulla Terra”.",
    credit: "Progetto di gruppo · ISIA Roma Design",
    count: 15,
    cover: [5, 6, 3],
  },
  romaepiu: {
    side: "day",
    title: "Roma&Più",
    cat: "Identità visiva",
    desc: "Il portale del turismo di prossimità per i 121 comuni della Città Metropolitana di Roma: logo, sito, campagna di affissioni e diario di borgo.",
    credit: "Workshop RDE8, progetto di gruppo",
    count: 15,
    cover: [7, 6, 2],
  },
};
// count = numero di foto nel portfolio (img/sabrina/<id>-01.jpg …),
// cover = le 3 foto mostrate nell'anteprima in hover
const pad = (n) => String(n).padStart(2, "0");
const imgSrc = (id, n) => `img/sabrina/${id}-${pad(n)}.jpg`;
const thumbSrc = (id, n) => `img/sabrina/thumbs/${id}-${pad(n)}.jpg`;
const allImgs = (id) => Array.from({ length: projects[id].count }, (_, i) => i + 1);

// ---------- 2. Scena ----------
const track = document.getElementById("scena");
const stage = document.getElementById("stage");
const night = document.getElementById("layerNight");
const day = document.getElementById("layerDay");
const nav = document.getElementById("nav");
const hint = document.getElementById("hint");
const progress = document.getElementById("dayProgress");
const progressBar = progress.querySelector(".progress-bar");
const canHover = window.matchMedia("(hover: hover)").matches;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

// soglie della scena (frazioni dello scroll)
const CARD_START = 0.16; // compare la "carta" bianca al centro
const CARD_END = 0.3;
const OPEN_START = 0.36; // la carta si espande a tutto schermo
const OPEN_END = 0.64;

let lastHint = "";

function render() {
  const rect = track.getBoundingClientRect();
  const scrollable = rect.height - window.innerHeight;
  const p = clamp(-rect.top / scrollable);
  const W = stage.clientWidth;
  const H = stage.clientHeight;

  // dimensioni della carta iniziale (proporzione da carta dei tarocchi)
  const cardW = Math.min(240, W * 0.5);
  const cardH = cardW * 1.6;
  const c = ease(range(p, CARD_START, CARD_END));
  const o = ease(range(p, OPEN_START, OPEN_END));

  const ix = lerp((W - cardW * c) / 2, 0, o);
  const iy = lerp((H - cardH * c) / 2, 0, o);

  stage.style.setProperty("--p", p.toFixed(4));
  stage.style.setProperty("--ix", `${ix}px`);
  stage.style.setProperty("--iy", `${iy}px`);
  stage.style.setProperty("--r", `${lerp(8, 0, o)}px`);

  // solo il livello visibile è interattivo
  const isDay = p >= OPEN_END;
  night.inert = isDay;
  day.inert = !isDay;
  night.setAttribute("aria-hidden", String(isDay));
  day.setAttribute("aria-hidden", String(!isDay));

  // barra di avanzamento (componente Progress)
  const pct = Math.round(p * 100);
  progressBar.style.width = `${pct}%`;
  progress.setAttribute("aria-valuenow", pct);

  // testo di aiuto
  const tap = canHover ? "Passa sopra ai" : "Tocca i";
  let text = `${tap} rettangoli, poi scorri`;
  if (p > CARD_START) text = "Scorri per far sorgere il giorno";
  if (p > 0.9) text = `${tap} rettangoli colorati`;
  if (text !== lastHint) {
    hint.textContent = text;
    lastHint = text;
  }

  // navbar: tema scuro sulla notte, chiaro sul giorno
  const onNight = p < (OPEN_START + OPEN_END) / 2;
  nav.setAttribute("data-bs-theme", onNight ? "dark" : "light");
  document.body.dataset.side = onNight ? "night" : "day";
}

let ticking = false;
function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      render();
      ticking = false;
    });
    ticking = true;
  }
  hidePeek();
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
render();

// Chiudi l'offcanvas mobile quando si sceglie un link
const menuEl = document.getElementById("menu");
menuEl.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    const oc = bootstrap.Offcanvas.getInstance(menuEl);
    if (oc) oc.hide();
  });
});

// ---------- 3. Anteprima e modal ----------
const peek = document.getElementById("peek");
const peekImgs = peek.querySelector(".peek__imgs");
let activeTag = null;

function showPeek(tag) {
  const id = tag.dataset.project;
  const data = projects[id];
  peekImgs.innerHTML = data.cover
    .map((n) => `<img src="${thumbSrc(id, n)}" alt="">`)
    .join("");
  peek.querySelector(".peek__cat").textContent = data.cat;
  peek.querySelector(".peek__title").textContent = data.title;
  peek.querySelector(".peek__desc").textContent = data.desc;
  peek.querySelector(".peek__cta").innerHTML =
    `Clicca per vedere tutte le ${data.count} foto <i class="bi bi-arrow-up-right"></i>`;
  peek.classList.toggle("is-dark", data.side === "night");

  // posiziona l'anteprima accanto al tag, restando dentro lo schermo
  const r = tag.getBoundingClientRect();
  const pw = peek.offsetWidth;
  const ph = peek.offsetHeight || 360;
  const gap = 14;
  let left = r.right + gap;
  if (left + pw > window.innerWidth - 16) left = r.left - pw - gap;
  left = clamp(left, 16, window.innerWidth - pw - 16);
  let top = r.top + r.height / 2 - ph / 2;
  top = clamp(top, 72, window.innerHeight - ph - 16);
  peek.style.left = `${left}px`;
  peek.style.top = `${top}px`;

  activeTag?.classList.remove("is-active");
  activeTag = tag;
  tag.classList.add("is-active");
  peek.classList.add("is-visible");
}

function hidePeek() {
  peek.classList.remove("is-visible");
  activeTag?.classList.remove("is-active");
  activeTag = null;
}

// Modal con carosello
const modalEl = document.getElementById("projectModal");
const modal = new bootstrap.Modal(modalEl);
const carouselEl = document.getElementById("projectCarousel");

const countEl = document.getElementById("projectCount");
function updateCount(i, total) {
  countEl.textContent = `${pad(i + 1)} / ${pad(total)}`;
}
carouselEl.addEventListener("slid.bs.carousel", (e) => {
  updateCount(e.to, carouselEl.querySelectorAll(".carousel-item").length);
  // tiene la miniatura attiva visibile nella striscia
  carouselEl.querySelector(".sv-thumbs .active")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
});

function openProject(id) {
  const data = projects[id];
  modalEl.setAttribute("data-bs-theme", data.side === "night" ? "dark" : "light");
  document.getElementById("projectCat").textContent = data.cat;
  document.getElementById("projectTitle").textContent = data.title;
  document.getElementById("projectDesc").textContent = data.desc;
  document.getElementById("projectCredit").textContent = data.credit;

  const nums = allImgs(id);
  carouselEl.querySelector(".carousel-inner").innerHTML = nums
    .map(
      (n, i) => `
      <div class="carousel-item${i === 0 ? " active" : ""}">
        <img src="${imgSrc(id, n)}" alt="${data.title}, immagine ${n} di ${nums.length}" loading="lazy">
      </div>`
    )
    .join("");
  // miniature cliccabili (fanno da indicatori del carosello)
  carouselEl.querySelector(".sv-thumbs").innerHTML = nums
    .map(
      (n, i) => `
      <button type="button" data-bs-target="#projectCarousel" data-bs-slide-to="${i}"
        ${i === 0 ? 'class="active" aria-current="true"' : ""}
        aria-label="Immagine ${n}"><img src="${thumbSrc(id, n)}" alt=""></button>`
    )
    .join("");
  updateCount(0, nums.length);
  bootstrap.Carousel.getOrCreateInstance(carouselEl).to(0);

  hidePeek();
  modal.show();
}

document.querySelectorAll(".tag--project").forEach((tag) => {
  tag.setAttribute("aria-haspopup", "dialog");
  tag.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") showPeek(tag);
  });
  tag.addEventListener("pointerleave", hidePeek);
  tag.addEventListener("focus", () => {
    if (canHover && tag.matches(":focus-visible")) showPeek(tag);
  });
  tag.addEventListener("blur", hidePeek);
  tag.addEventListener("click", () => openProject(tag.dataset.project));
});

// Precarica le miniature dell'anteprima per un hover istantaneo
window.addEventListener("load", () => {
  Object.entries(projects).forEach(([id, p]) =>
    p.cover.forEach((n) => {
      const img = new Image();
      img.src = thumbSrc(id, n);
    })
  );
});

// ---------- 4. Cookie ----------
// Cookie banner: compare a ogni apertura della pagina (è solo un gioco)
const cookie = document.getElementById("cookie");
const toastEl = document.getElementById("cookieToast");
const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 7000 });
const fortunes = [
  ["0 · Il Matto", "Oggi prova la strada che non conosci."],
  ["I · Il Mago", "Hai già tutti gli strumenti, anche se il file si chiama definitivo_v7."],
  ["XVII · La Stella", "Un'idea buona arriverà verso le tre di notte. Tieni un quaderno vicino."],
  ["XVIII · La Luna", "Non tutto va spiegato. Lascia un po' di mistero."],
  ["XIX · Il Sole", "Aggiungi un colore. Uno solo, non esagerare."],
  ["XXI · Il Mondo", "Il progetto è finito. Davvero. Chiudi Figma."],
];

function showToast(title, body) {
  document.getElementById("toastTitle").textContent = title;
  document.getElementById("toastBody").textContent = body;
  toast.show();
}

function closeCookie(choice) {
  cookie.classList.remove("is-visible");
  setTimeout(() => (cookie.hidden = true), 400);

  const wantsFortune = document.getElementById("prefFortune").checked;
  if (choice === "decline") {
    showToast("Peccato", "Erano appena sfornati. Vabbè, li mangio io.");
  } else if (wantsFortune) {
    const [arcano, msg] = fortunes[Math.floor(Math.random() * fortunes.length)];
    showToast(`🥠 ${arcano}`, msg);
  } else {
    showToast("Fatto", "Preferenze salvate. Niente fortuna oggi, per scelta tua.");
  }
}

document.querySelectorAll("[data-cookie]").forEach((btn) => {
  btn.addEventListener("click", () => closeCookie(btn.dataset.cookie));
});

setTimeout(() => {
  cookie.hidden = false;
  requestAnimationFrame(() => cookie.classList.add("is-visible"));
}, 1200);
