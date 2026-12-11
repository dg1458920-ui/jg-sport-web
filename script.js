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

// 2. GALERÍA CON TRANSICIÓN SUAVE ENTRE FILTROS
const galeriaGrid = document.getElementById("galeria-grid");
const galeriaVacia = document.getElementById("galeria-vacia");
const modal = document.getElementById("modal-foto");
const modalImg = document.getElementById("modal-img");
const modalTitle = document.getElementById("modal-title");
let trabajoSeleccionado = "";
let filtroTimer = null;

const ETIQUETAS_CAT = {
  camisetas: "Camisetas",
  conjuntos: "Conjuntos",
  shorts: "Pantalones / Shorts",
  banderas: "Banderas"
};

function pintarTarjetas(filtro) {
  galeriaGrid.innerHTML = "";
  const lista = typeof TRABAJOS_GALERIA !== "undefined" ? TRABAJOS_GALERIA : [];
  const filtrados = filtro === "todos"
    ? lista
    : lista.filter((item) => item.categoria === filtro);

  galeriaVacia.classList.toggle("hidden", filtrados.length > 0);

  filtrados.forEach((item, idx) => {
    const card = document.createElement("article");
    card.className = "trabajo-card";
    card.dataset.categoria = item.categoria;
    card.style.animationDelay = `${Math.min(idx * 25, 250)}ms`;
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

function renderGaleria(filtro = "todos", animarCambio = false) {
  if (!animarCambio) {
    pintarTarjetas(filtro);
    return;
  }
  clearTimeout(filtroTimer);
  galeriaGrid.classList.add("is-switching");
  filtroTimer = setTimeout(() => {
    pintarTarjetas(filtro);
    galeriaGrid.classList.remove("is-switching");
  }, 150);
}

document.querySelectorAll(".filtro-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filtro-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderGaleria(btn.dataset.filtro, true);
  });
});

document.getElementById("modal-close").addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});
document.getElementById("modal-cotizar").addEventListener("click", () => {
  modal.classList.add("hidden");
  document.getElementById("asistente").scrollIntoView({ behavior: "smooth" });
  enviarMensajeIA(`Hola, vi "${trabajoSeleccionado}". ¿Cuánto saldría hacer algo similar?`);
});

renderGaleria("todos", false);

// 3. TALLES
document.querySelectorAll(".tab-talle").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-talle").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tabla-adultos").classList.toggle("hidden", btn.dataset.tabla !== "adultos");
    document.getElementById("tabla-ninos").classList.toggle("hidden", btn.dataset.tabla !== "ninos");
  });
});

// 4. BOCETO MEJORADO + DISEÑO PROPIO + DESCARGA DE IMAGEN PNG PARA TU PAPÁ
const sleeveSelect = document.getElementById("design-sleeve");
const collarSelect = document.getElementById("design-collar");
const styleSelect = document.getElementById("design-style");
const textureSelect = document.getElementById("design-texture");
const colorMain = document.getElementById("color-main");
const colorSec = document.getElementById("color-sec");
const colorShort = document.getElementById("color-short");
const colorText = document.getElementById("color-text");
const inputTeam = document.getElementById("input-team");
const inputNum = document.getElementById("input-num");
const inputDisenoPropio = document.getElementById("input-diseno-propio");
const customUploadBox = document.getElementById("custom-upload-preview");
const customUploadImg = document.getElementById("custom-upload-img");
const customUploadName = document.getElementById("custom-upload-name");
const btnQuitarDiseno = document.getElementById("btn-quitar-diseno");

let disenoPropioNombre = "";
let disenoPropioDataUrl = "";

function actualizarBoceto() {
  const manga = sleeveSelect.value;
  const cuello = collarSelect.value;
  const estilo = styleSelect.value;
  const textura = textureSelect.value;

  const sleeveLeft = document.getElementById("sleeve-left");
  const sleeveRight = document.getElementById("sleeve-right");
  const cuffLeft = document.getElementById("cuff-left");
  const cuffRight = document.getElementById("cuff-right");

  if (manga === "larga") {
    sleeveLeft.setAttribute("d", "M82,46 L18,136 L44,154 L92,94 Z");
    sleeveRight.setAttribute("d", "M238,46 L302,136 L276,154 L228,94 Z");
    cuffLeft.setAttribute("d", "M18,136 L30,145 L44,154 L32,146 Z");
    cuffRight.setAttribute("d", "M302,136 L290,145 L276,154 L288,146 Z");
  } else {
    sleeveLeft.setAttribute("d", "M82,46 L36,96 L64,122 L92,94 Z");
    sleeveRight.setAttribute("d", "M238,46 L284,96 L256,122 L228,94 Z");
    cuffLeft.setAttribute("d", "M36,96 L48,108 L64,122 L53,111 Z");
    cuffRight.setAttribute("d", "M284,96 L272,108 L256,122 L267,111 Z");
  }

  cuffLeft.setAttribute("fill", colorSec.value);
  cuffRight.setAttribute("fill", colorSec.value);

  const collarEl = document.getElementById("shirt-collar");
  if (cuello === "v") {
    collarEl.setAttribute("d", "M124,30 L160,64 L196,30 L182,30 L160,50 L138,30 Z");
  } else {
    collarEl.setAttribute("d", "M122,30 Q160,52 198,30 Q160,64 122,30 Z");
  }
  collarEl.setAttribute("fill", colorSec.value);

  document.getElementById("grad-stop-1").setAttribute("stop-color", colorMain.value);
  document.getElementById("grad-stop-2").setAttribute("stop-color", colorSec.value);

  const shirtBase = document.getElementById("shirt-base");
  if (estilo === "degrade") {
    shirtBase.setAttribute("fill", "url(#grad-kit)");
    sleeveLeft.setAttribute("fill", "url(#grad-kit)");
    sleeveRight.setAttribute("fill", "url(#grad-kit)");
  } else {
    shirtBase.setAttribute("fill", colorMain.value);
    sleeveLeft.setAttribute("fill", colorMain.value);
    sleeveRight.setAttribute("fill", colorMain.value);
  }

  document.getElementById("short-base").setAttribute("fill", colorShort.value);
  document.getElementById("short-trim-1").setAttribute("fill", colorSec.value);
  document.getElementById("short-trim-2").setAttribute("fill", colorSec.value);

  const overlayPat = document.getElementById("shirt-overlay-pat");
  overlayPat.setAttribute("opacity", textura === "diagonal" ? "0.9" : "0");

  const previewTeam = document.getElementById("preview-team");
  const previewNum = document.getElementById("preview-num");
  previewTeam.textContent = (inputTeam.value || "MI EQUIPO").toUpperCase();
  previewNum.textContent = inputNum.value || "10";
  previewTeam.setAttribute("fill", colorText.value);
  previewNum.setAttribute("fill", colorText.value);
  document.getElementById("crest-badge").setAttribute("fill", colorText.value);

  const patternGroup = document.getElementById("shirt-pattern");
  patternGroup.innerHTML = "";

  if (estilo === "bastones") {
    [108, 148, 188].forEach((x) => {
      patternGroup.innerHTML += `<rect x="${x}" y="38" width="20" height="188" fill="${colorSec.value}" opacity="0.88"/>`;
    });
  } else if (estilo === "banda") {
    patternGroup.innerHTML = `<polygon points="98,42 128,42 224,188 224,226 198,226 98,74" fill="${colorSec.value}"/>`;
  } else if (estilo === "franja") {
    patternGroup.innerHTML = `<rect x="140" y="40" width="40" height="186" fill="${colorSec.value}"/>`;
  } else if (estilo === "bicolor") {
    patternGroup.innerHTML = `<rect x="160" y="34" width="72" height="192" fill="${colorSec.value}" opacity="0.85"/>`;
  }
}

[
  sleeveSelect, collarSelect, styleSelect, textureSelect,
  colorMain, colorSec, colorShort, colorText, inputTeam, inputNum
].forEach((el) => {
  el.addEventListener("input", actualizarBoceto);
});

if (inputDisenoPropio) {
  inputDisenoPropio.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    disenoPropioNombre = file.name;
    const reader = new FileReader();
    reader.onload = () => {
      disenoPropioDataUrl = String(reader.result || "");
      customUploadImg.src = disenoPropioDataUrl;
      customUploadName.textContent = `Archivo: ${disenoPropioNombre}`;
      customUploadBox.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });
}

if (btnQuitarDiseno) {
  btnQuitarDiseno.addEventListener("click", () => {
    disenoPropioNombre = "";
    disenoPropioDataUrl = "";
    inputDisenoPropio.value = "";
    customUploadBox.classList.add("hidden");
  });
}

function descargarImagenBoceto() {
  const svgEl = document.getElementById("svg-kit");
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svgEl);
  const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 760;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 26px Arial, sans-serif";
    ctx.fillText("JG SPORTS - BOCETO DE PEDIDO", 36, 48);

    ctx.fillStyle = "#f4f4f5";
    ctx.font = "16px Arial, sans-serif";
    const extraInfo = disenoPropioNombre
      ? `Manga: ${sleeveSelect.value} | Cuello: ${collarSelect.value} | Diseño propio: ${disenoPropioNombre}`
      : `Manga: ${sleeveSelect.value} | Cuello: ${collarSelect.value} | Estilo: ${styleSelect.value}`;
    ctx.fillText(extraInfo, 36, 78);

    ctx.drawImage(img, 140, 96, 360, 420);

    if (disenoPropioDataUrl) {
      const refImg = new Image();
      refImg.onload = () => {
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 16px Arial, sans-serif";
        ctx.fillText("Referencia subida por el cliente:", 36, 550);
        ctx.drawImage(refImg, 36, 566, 150, 150);
        guardarCanvasPng(canvas);
      };
      refImg.src = disenoPropioDataUrl;
    } else {
      guardarCanvasPng(canvas);
    }

    URL.revokeObjectURL(url);
  };
  img.src = url;
}

function guardarCanvasPng(canvas) {
  const link = document.createElement("a");
  const equipoSlug = (inputTeam.value || "jg-sport").trim().toLowerCase().replace(/\s+/g, "-");
  link.download = `boceto-${equipoSlug}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

document.getElementById("btn-descargar-boceto").addEventListener("click", descargarImagenBoceto);
const btnBajarPedido = document.getElementById("btn-bajar-imagen-pedido");
if (btnBajarPedido) {
  btnBajarPedido.addEventListener("click", descargarImagenBoceto);
}

document.getElementById("btn-enviar-diseno-ia").addEventListener("click", () => {
  const refTxt = disenoPropioNombre ? ` y subí mi diseño propio (${disenoPropioNombre})` : "";
  const msg = `Quiero cotizar 11 conjuntos: manga ${sleeveSelect.value}, cuello ${collarSelect.value}, estilo ${styleSelect.value}, color base ${colorMain.value}, detalles ${colorSec.value}, short ${colorShort.value}, texto "${inputTeam.value}" N° ${inputNum.value}${refTxt}.`;
  document.getElementById("asistente").scrollIntoView({ behavior: "smooth" });
  enviarMensajeIA(msg);
});

actualizarBoceto();

// 5. CHAT CON RESPALDO INTELIGENTE SI /api/chat NO ESTÁ ACTIVO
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
  const diseno = limpio.includes("diseño propio") || limpio.includes("ya tengo diseño") ? 0 : 5000;

  let unitario = 16000;
  let tipoPrenda = "conjuntos manga corta";
  let preguntoManga = !limpio.includes("manga corta") && !limpio.includes("manga larga");

  if (limpio.includes("manga larga") && (limpio.includes("conjunto") || !limpio.includes("camiseta"))) {
    unitario = 20000;
    tipoPrenda = "conjuntos manga larga";
  } else if (limpio.includes("manga larga") && limpio.includes("camiseta")) {
    unitario = 15000;
    tipoPrenda = "camisetas manga larga";
  } else if (limpio.includes("camiseta") || limpio.includes("remera")) {
    unitario = limpio.includes("manga larga") ? 15000 : 12000;
    tipoPrenda = limpio.includes("manga larga") ? "camisetas manga larga" : "camisetas manga corta";
  } else if (limpio.includes("pantalon") || limpio.includes("pantalón") || limpio.includes("short")) {
    unitario = 8000;
    tipoPrenda = "pantalones/shorts";
    preguntoManga = false;
  }

  const esRopa = !limpio.includes("bandera");
  const avisoMinimo = esRopa && cant < 10
    ? `Atención: el mínimo en ropa deportiva es de 10 unidades (cálculo orientativo para ${cant} u.).\n`
    : "";

  const subtotal = cant * unitario;
  const total = subtotal + diseno;
  const sena = total * 0.5;

  const extraPregunta = preguntoManga
    ? "¿Querés que sea manga corta ($16.000 el conjunto) o manga larga ($20.000)? También decime qué talles necesitás y si tenés diseño propio o querés diseño ($5.000)."
    : "Decime qué talles necesitás y si tenés diseño propio o querés diseño ($5.000) para dejarlo listo para WhatsApp.";

  const disenoTxt = diseno === 0 ? "Sin costo (diseño propio)" : formatoPesos(diseno);
  const bocetoTxt = disenoPropioNombre ? `Diseño propio: ${disenoPropioNombre}` : "Boceto armado en la web";

  return `${avisoMinimo}Detalle estimado (${cant} ${tipoPrenda} a ${formatoPesos(unitario)} c/u):
• Prendas: ${formatoPesos(subtotal)}
• Diseño: ${disenoTxt}
• Total estimado: ${formatoPesos(total)}
• Seña (50%): ${formatoPesos(sena)}
• Entrega: 10 a 15 días

${extraPregunta}

[PEDIDO_WA]hola, quiero hacer un conjunto
- Cantidad: ${cant} ${tipoPrenda}
- ${bocetoTxt}
- Total estimado: ${formatoPesos(total)} (Seña 50%: ${formatoPesos(sena)})
- Entrega: 10 a 15 días[/PEDIDO_WA]`;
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
  loadingDiv.textContent = "Armando respuesta...";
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