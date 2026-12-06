// ============================================================
// CONFIG — datos reales de la marca. Es lo único que hay que editar.
// ============================================================
const CONFIG = {
  founder: "Mikel Lara",
  email: "automatizatutrabajo@outlook.com",         // correo donde llegan los mensajes
  tiktok: "https://www.tiktok.com/@automatizatutrabajo",
  youtube: "https://www.youtube.com/@automatizatutrabajo",
  linkedin: "",                                  // vacío = el enlace no se muestra
  // Archivo del hosting que envía el formulario por correo. Vacío = se abre el programa de correo del visitante.
  formEndpoint: "send.php",
};

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

// --- Enlaces y textos desde CONFIG ---
document.querySelectorAll("[data-link]").forEach((a) => {
  const key = a.dataset.link;
  if (key === "email") {
    a.href = "mailto:" + CONFIG.email;
    a.textContent = CONFIG.email;
  } else if (!CONFIG[key]) {
    a.remove();
  } else {
    a.href = CONFIG[key];
  }
});
document.querySelectorAll('[data-text="founder"]').forEach((el) => (el.textContent = CONFIG.founder));
document.getElementById("year").textContent = new Date().getFullYear();

// --- Navegación: menú móvil, ocultar al bajar, sección actual ---
const nav = document.getElementById("nav");
const toggle = document.querySelector(".nav-toggle");
const menu = document.getElementById("menu");
toggle.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
menu.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", false);
  }
});

let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  nav.classList.toggle("scrolled", y > 8);
  const goingDown = y > lastY && y > 400;
  nav.classList.toggle("hidden", goingDown && !menu.classList.contains("open"));
  lastY = y;
  updateSteps();
}

const navLinks = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("current", a.getAttribute("href") === "#" + en.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

// --- Entrada de títulos y líneas de sección ---
document.querySelectorAll("[data-rise]").forEach((h) => {
  const span = document.createElement("span");
  while (h.firstChild) span.appendChild(h.firstChild);
  h.appendChild(span);
});
const riseIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add("in");
      riseIO.unobserve(en.target);
    }
  });
}, { threshold: 0.2 });
document.querySelectorAll("[data-rise], .rule").forEach((el) => riseIO.observe(el));

// --- Método: la línea avanza con el scroll y las teclas se van pulsando ---
const steps = document.getElementById("steps");
const stepItems = [...steps.children];
function updateSteps() {
  const r = steps.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (innerHeight * 0.55)));
  steps.style.setProperty("--p", p.toFixed(3));
  stepItems.forEach((li, i) => li.classList.toggle("on", p > i / 3 + 0.03));
}
let ticking = false;
addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { onScroll(); ticking = false; });
}, { passive: true });
addEventListener("resize", updateSteps);
updateSteps();

// --- Servicios: acordeón ---
document.querySelectorAll(".svc-item").forEach((item) => {
  const btn = item.querySelector("button");
  btn.addEventListener("click", () => {
    const willOpen = !item.classList.contains("open");
    document.querySelectorAll(".svc-item").forEach((other) => {
      other.classList.remove("open");
      other.querySelector("button").setAttribute("aria-expanded", "false");
    });
    if (willOpen) {
      item.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    }
  });
});

// --- Demostración de la portada: la tecla ---
const cellsEl = document.getElementById("cells");
const statusEl = document.getElementById("demo-status");
const runBtn = document.getElementById("demo-run");
const COLS = 12, ROWS = 6, TOTAL = COLS * ROWS, MANUAL = 3;
let runId = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let n = 0; n < TOTAL; n++) cellsEl.appendChild(document.createElement("i"));
const cellList = [...cellsEl.children];

function resetCells() {
  cellList.forEach((c) => c.classList.remove("done", "manual"));
  statusEl.textContent = `0 de ${TOTAL} tareas`;
}

async function runDemo(intro) {
  const id = ++runId;
  resetCells();

  if (reduced) {
    cellList.forEach((c) => c.classList.add("done"));
    statusEl.textContent = `${TOTAL} de ${TOTAL} tareas completadas`;
    return;
  }

  let from = 0;
  if (intro) {
    // Primero, unas pocas a mano y despacio
    for (; from < MANUAL; from++) {
      await wait(850);
      if (id !== runId) return;
      cellList[from].classList.add("done", "manual");
      statusEl.textContent = `A mano: ${from + 1} de ${TOTAL} tareas`;
    }
    await wait(950);
    if (id !== runId) return;
  }

  // Después, la tecla: el resto se completa en ola
  runBtn.classList.add("pressed");
  await wait(240);
  runBtn.classList.remove("pressed");
  const t0 = performance.now();
  let count = from;
  for (let step = 0; step < COLS + ROWS; step++) {
    await wait(48);
    if (id !== runId) return;
    for (let n = from; n < TOTAL; n++) {
      const c = n % COLS, r = Math.floor(n / COLS);
      if (c + r === step && !cellList[n].classList.contains("done")) {
        cellList[n].classList.add("done");
        count++;
      }
    }
    statusEl.textContent = `Con una tecla: ${count} de ${TOTAL} tareas`;
  }
  const secs = ((performance.now() - t0) / 1000).toFixed(1).replace(".", ",");
  statusEl.textContent = from > 0
    ? `Las ${TOTAL - from} restantes, con una tecla, en ${secs} s`
    : `${TOTAL} tareas con una tecla, en ${secs} s`;
}

runBtn.addEventListener("click", () => runDemo(false));
resetCells();

// --- Secuencia de entrada ---
setTimeout(() => {
  root.classList.add("ready");
  setTimeout(() => runDemo(true), reduced ? 0 : 1500);
}, 80);

// --- Lista de espera: rellena el formulario con el programa elegido ---
document.querySelectorAll("[data-course]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("interes").value = "Lista de espera de programas";
    document.getElementById("mensaje").value = `Solicitud de lista de espera para el programa "${btn.dataset.course}".`;
    document.getElementById("contacto").scrollIntoView();
    document.querySelector('#contact-form [name="nombre"]').focus({ preventScroll: true });
  });
});

// --- Formulario de contacto ---
const form = document.getElementById("contact-form");
const note = document.getElementById("form-note");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!form.checkValidity()) {
    note.textContent = "Faltan el nombre, un correo válido o el mensaje.";
    form.reportValidity();
    return;
  }
  const data = Object.fromEntries(new FormData(form));

  if (CONFIG.formEndpoint) {
    note.textContent = "Enviando el mensaje…";
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error(res.status);
      form.reset();
      note.textContent = "Mensaje enviado. AutomatizaTuTrabajo responderá pronto.";
      return;
    } catch {
      // Si el envío directo falla, se usa el programa de correo como respaldo.
    }
  }

  // Respaldo: abre el programa de correo del visitante con el mensaje listo.
  const subject = `[Web] ${data.interes} — ${data.nombre}`;
  const body = `${data.mensaje}\n\n${data.nombre}\n${data.correo}`;
  location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  note.textContent = "Se abrió el programa de correo con el mensaje listo para enviar.";
});
