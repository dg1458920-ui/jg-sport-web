// 1. ENTRADA DE CARGA CON VIDEO
const introOverlay = document.getElementById("intro-overlay");
const introVideo = document.getElementById("intro-video");
const skipIntroBtn = document.getElementById("skip-intro");

function cerrarIntro() {
  if (!introOverlay || introOverlay.classList.contains("fade-out")) return;
  introOverlay.classList.add("fade-out");
  if (introVideo) introVideo.pause();
}

if (introVideo) {
  introVideo.addEventListener("ended", cerrarIntro);
  introVideo.addEventListener("error", cerrarIntro);
  setTimeout(cerrarIntro, 6000);
}
if (skipIntroBtn) {
  skipIntroBtn.addEventListener("click", cerrarIntro);
}

// 2. GALERÍA
const galeriaGrid = document.getElementById("galeria-grid");
const galeriaVacia = document.getElementById("galeria-vacia");
const modal = document.getElementById("modal-foto");
const modalImg = document.getElementById("modal-img");
const modalTitle = document.getElementById("modal-title");
let trabajoSeleccionado = "";

const ETIQUETAS_CAT = {
  camisetas: "Camisetas",
  conjuntos: "Conjuntos",
  shorts: "Pantalones / Shorts",
  banderas: "Banderas"
};

function renderGaleria(filtro = "todos") {
  galeriaGrid.innerHTML = "";
  const lista = typeof TRABAJOS_GALERIA !== "undefined" ? TRABAJOS_GALERIA : [];
  const filtrados = filtro === "todos"
    ? lista
    : lista.filter((item) => item.categoria === filtro);

  galeriaVacia.classList.toggle("hidden", filtrados.length > 0);

  filtrados.forEach((item) => {
    const card = document.createElement("article");
    card.className = "trabajo-card";
    card.dataset.categoria = item.categoria;
    const etiqueta = ETIQUETAS_CAT[item.categoria] || item.categoria;

    card.innerHTML = `
      <img src="${item.archivo}" alt="${item.titulo}" loading="lazy" />
      <div class="trabajo-info">
        <span>${etiqueta}</span>
        <h4>${item.titulo}</h4>
      </div>
    `;

    const imgEl = card.querySelector("img");
    imgEl.addEventListener("error", () => {
      card.remove();
      if (galeriaGrid.children.length === 0) {
        galeriaVacia.classList.remove("hidden");
      }
    });

    card.addEventListener("click", () => {
      modalImg.src = item.archivo;
      modalTitle.textContent = item.titulo;
      trabajoSeleccionado = item.titulo;
      modal.classList.remove("hidden");
    });

    galeriaGrid.appendChild(card);
  });
}

document.querySelectorAll(".filtro-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filtro-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderGaleria(btn.dataset.filtro);
  });
});

document.getElementById("modal-close").addEventListener("click", () => modal.classList.add("hidden"));
document.getElementById("modal-cotizar").addEventListener("click", () => {
  modal.classList.add("hidden");
  document.getElementById("asistente").scrollIntoView({ behavior: "smooth" });
  enviarMensajeIA(`Hola, vi "${trabajoSeleccionado}". ¿Cuánto saldría hacer algo similar?`);
});

renderGaleria("todos");

// 3. TALLES
document.querySelectorAll(".tab-talle").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-talle").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tabla-adultos").classList.toggle("hidden", btn.dataset.tabla !== "adultos");
    document.getElementById("tabla-ninos").classList.toggle("hidden", btn.dataset.tabla !== "ninos");
  });
});

// 4. BOCETO
const styleSelect = document.getElementById("design-style");
const colorMain = document.getElementById("color-main");
const colorSec = document.getElementById("color-sec");
const colorShort = document.getElementById("color-short");
const colorText = document.getElementById("color-text");
const inputTeam = document.getElementById("input-team");
const inputNum = document.getElementById("input-num");

function actualizarBoceto() {
  document.getElementById("shirt-base").setAttribute("fill", colorMain.value);
  document.getElementById("shirt-collar").setAttribute("fill", colorSec.value);
  document.getElementById("short-base").setAttribute("fill", colorShort.value);
  document.getElementById("short-trim").setAttribute("fill", colorSec.value);
  document.getElementById("short-trim-2").setAttribute("fill", colorSec.value);

  const previewTeam = document.getElementById("preview-team");
  const previewNum = document.getElementById("preview-num");
  previewTeam.textContent = (inputTeam.value || "MI EQUIPO").toUpperCase();
  previewNum.textContent = inputNum.value || "10";
  previewTeam.setAttribute("fill", colorText.value);
  previewNum.setAttribute("fill", colorText.value);

  const patternGroup = document.getElementById("shirt-pattern");
  patternGroup.innerHTML = "";
  const estilo = styleSelect.value;

  if (estilo === "bastones") {
    [102, 138, 174].forEach((x) => {
      patternGroup.innerHTML += `<rect x="${x}" y="35" width="20" height="184" fill="${colorSec.value}" opacity="0.9"/>`;
    });
  } else if (estilo === "banda") {
    patternGroup.innerHTML = `<polygon points="95,35 125,35 215,180 215,218 190,218 95,68" fill="${colorSec.value}"/>`;
  } else if (estilo === "franja") {
    patternGroup.innerHTML = `<rect x="132" y="36" width="36" height="183" fill="${colorSec.value}"/>`;
  }
}

[styleSelect, colorMain, colorSec, colorShort, colorText, inputTeam, inputNum].forEach((el) => {
  el.addEventListener("input", actualizarBoceto);
});

document.getElementById("btn-enviar-diseno-ia").addEventListener("click", () => {
  const msg = `Boceto web: estilo ${styleSelect.value}, camiseta ${colorMain.value}, detalles ${colorSec.value}, short ${colorShort.value}, texto "${inputTeam.value}". ¿Cuánto sale hacer 11 conjuntos así?`;
  document.getElementById("asistente").scrollIntoView({ behavior: "smooth" });
  enviarMensajeIA(msg);
});

// 5. CHAT CON RESPALDO LOCAL AUTOMÁTICO SI /api/chat FALLA O DA 404
const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const waBox = document.getElementById("wa-action-box");
let historialChat = [];

function formatoPesos(num) {
  return "$" + Math.round(num).toLocaleString("es-AR");
}

function cotizarRespaldoLocal(texto) {
  const limpio = texto.toLowerCase();
  const matchCant = limpio.match(/\b(\d{1,3})\b/);
  const cant = matchCant ? parseInt(matchCant[1], 10) : 10;
  const diseno = 5000;

  let unitario = 16000;
  let tipoPrenda = "conjuntos manga corta";

  if (limpio.includes("manga larga") && limpio.includes("conjunto")) {
    unitario = 20000;
    tipoPrenda = "conjuntos manga larga";
  } else if (limpio.includes("manga larga")) {
    unitario = 15000;
    tipoPrenda = "camisetas manga larga";
  } else if (limpio.includes("camiseta") || limpio.includes("remera")) {
    unitario = 12000;
    tipoPrenda = "camisetas manga corta";
  } else if (limpio.includes("pantalon") || limpio.includes("pantalón") || limpio.includes("short")) {
    unitario = 8000;
    tipoPrenda = "pantalones/shorts";
  }

  const esRopa = !limpio.includes("bandera");
  const avisoMinimo = esRopa && cant < 10
    ? `Nota: en indumentaria deportiva el mínimo es de 10 unidades (calculo orientativo sobre ${cant} u., conviene llegar a 10).\n`
    : "";

  const subtotal = cant * unitario;
  const total = subtotal + diseno;
  const sena = total * 0.5;

  const textoMsg = `${avisoMinimo}Presupuesto orientativo (${cant} ${tipoPrenda} a ${formatoPesos(unitario)} c/u):
• Subtotal prendas: ${formatoPesos(subtotal)}
• Diseño: ${formatoPesos(diseno)}
• Total estimado: ${formatoPesos(total)}
• Seña (50%): ${formatoPesos(sena)}
• Entrega: 10 a 15 días.

[PEDIDO_WA]hola, quiero hacer un conjunto (${cant} ${tipoPrenda}). Total estimado: ${formatoPesos(total)}, seña 50%: ${formatoPesos(sena)}.[/PEDIDO_WA]`;

  return textoMsg;
}

function agregarBurbuja(texto, clase) {
  const div = document.createElement("div");
  div.className = `msg ${clase}`;
  div.textContent = texto;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function aplicarRespuestaChat(rawReply) {
  let respuestaLimpia = rawReply;
  const matchWA = respuestaLimpia.match(/\[PEDIDO_WA\]([\s\S]*?)\[\/PEDIDO_WA\]/);

  if (matchWA) {
    const textoPedido = encodeURIComponent(matchWA[1].trim());
    document.getElementById("wa-link-1").href = `https://wa.me/5491168615967?text=${textoPedido}`;
    document.getElementById("wa-link-2").href = `https://wa.me/5491134839069?text=${textoPedido}`;
    waBox.classList.remove("hidden");
    respuestaLimpia = respuestaLimpia.replace(matchWA[0], "").trim();
  }

  agregarBurbuja(respuestaLimpia, "msg-bot");
  historialChat.push({ role: "model", text: respuestaLimpia });
}

async function enviarMensajeIA(textoUsuario) {
  agregarBurbuja(textoUsuario, "msg-user");
  historialChat.push({ role: "user", text: textoUsuario });

  const loadingDiv = document.createElement("div");
  loadingDiv.className = "msg msg-bot";
  loadingDiv.textContent = "Calculando presupuesto...";
  chatMessages.appendChild(loadingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history: historialChat }),
    });
    const data = await res.json();
    loadingDiv.remove();

    if (res.ok && data.reply) {
      aplicarRespuestaChat(data.reply);
    } else {
      aplicarRespuestaChat(cotizarRespaldoLocal(textoUsuario));
    }
  } catch (err) {
    loadingDiv.remove();
    aplicarRespuestaChat(cotizarRespaldoLocal(textoUsuario));
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = chatInput.value.trim();
  if (!texto) return;
  chatInput.value = "";
  enviarMensajeIA(texto);
});