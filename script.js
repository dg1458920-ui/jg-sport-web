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

// 2. NAVEGACIÓN SUAVE Y CONTROLADA
function irASeccion(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-scroll]").forEach((el) => {
  el.addEventListener("click", (e) => {
    const targetId = el.getAttribute("data-scroll");
    if (!targetId) return;
    if (el.tagName === "A") e.preventDefault();
    irASeccion(targetId);
  });
});

// 3. GALERÍA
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
    card.style.animationDelay = `${Math.min(idx * 20, 200)}ms`;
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
  }, 140);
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
  irASeccion("asistente");
  enviarMensajeIA(`Vi "${trabajoSeleccionado}" en la galería. ¿Me ayudás a cotizar algo similar? Preguntame qué prenda, manga, cantidad, talles y diseño necesito.`);
});

renderGaleria("todos", false);

// 4. TALLES (CAMBIO LIMPIO SIN TIRONES)
document.querySelectorAll(".tab-talle").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-talle").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tabla-adultos").classList.toggle("hidden", btn.dataset.tabla !== "adultos");
    document.getElementById("tabla-ninos").classList.toggle("hidden", btn.dataset.tabla !== "ninos");
  });
});

// 5. BOCETO FRENTE Y ESPALDA + ALTA RESOLUCIÓN PNG
const sleeveSelect = document.getElementById("design-sleeve");
const collarSelect = document.getElementById("design-collar");
const styleSelect = document.getElementById("design-style");
const textureSelect = document.getElementById("design-texture");
const hasNameSelect = document.getElementById("design-has-name");
const hasNumSelect = document.getElementById("design-has-num");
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

function aplicarPatronVista(groupEl, estilo, fillSec) {
  groupEl.innerHTML = "";
  if (estilo === "bastones") {
    [98, 132, 166].forEach((x) => {
      groupEl.innerHTML += `<rect x="${x}" y="36" width="16" height="176" fill="${fillSec}" opacity="0.88"/>`;
    });
  } else if (estilo === "banda") {
    groupEl.innerHTML = `<polygon points="88,40 112,40 198,176 198,212 176,212 88,68" fill="${fillSec}"/>`;
  } else if (estilo === "franja") {
    groupEl.innerHTML = `<rect x="124" y="38" width="32" height="174" fill="${fillSec}"/>`;
  } else if (estilo === "bicolor") {
    groupEl.innerHTML = `<rect x="140" y="32" width="60" height="180" fill="${fillSec}" opacity="0.85"/>`;
  }
}

function actualizarBoceto() {
  const manga = sleeveSelect.value;
  const cuello = collarSelect.value;
  const estilo = styleSelect.value;
  const textura = textureSelect.value;
  const llevaNombre = hasNameSelect.value === "si";
  const llevaNum = hasNumSelect.value === "si";

  const dMangaL = manga === "larga" ? "M72,44 L18,128 L42,144 L82,88 Z" : "M72,44 L30,90 L55,114 L82,88 Z";
  const dMangaR = manga === "larga" ? "M208,44 L262,128 L238,144 L198,88 Z" : "M208,44 L250,90 L225,114 L198,88 Z";
  const dPuñoL = manga === "larga" ? "M18,128 L29,135 L42,144 L31,137 Z" : "M30,90 L41,100 L55,114 L45,104 Z";
  const dPuñoR = manga === "larga" ? "M262,128 L251,135 L238,144 L249,137 Z" : "M250,90 L239,100 L225,114 L235,104 Z";

  ["f-sleeve-l", "e-sleeve-l"].forEach((id) => document.getElementById(id).setAttribute("d", dMangaL));
  ["f-sleeve-r", "e-sleeve-r"].forEach((id) => document.getElementById(id).setAttribute("d", dMangaR));
  ["f-cuff-l", "e-cuff-l"].forEach((id) => {
    const el = document.getElementById(id);
    el.setAttribute("d", dPuñoL);
    el.setAttribute("fill", colorSec.value);
  });
  ["f-cuff-r", "e-cuff-r"].forEach((id) => {
    const el = document.getElementById(id);
    el.setAttribute("d", dPuñoR);
    el.setAttribute("fill", colorSec.value);
  });

  const fCollar = document.getElementById("f-collar");
  if (cuello === "v") {
    fCollar.setAttribute("d", "M110,28 L140,58 L170,28 L158,28 L140,46 L122,28 Z");
  } else {
    fCollar.setAttribute("d", "M108,28 Q140,48 172,28 Q140,58 108,28 Z");
  }
  fCollar.setAttribute("fill", colorSec.value);
  document.getElementById("e-collar").setAttribute("fill", colorSec.value);

  document.getElementById("gf-stop-1").setAttribute("stop-color", colorMain.value);
  document.getElementById("gf-stop-2").setAttribute("stop-color", colorSec.value);
  document.getElementById("ge-stop-1").setAttribute("stop-color", colorMain.value);
  document.getElementById("ge-stop-2").setAttribute("stop-color", colorSec.value);

  const fillCamiseta = estilo === "degrade" ? "url(#grad-frente)" : colorMain.value;
  const fillEspalda = estilo === "degrade" ? "url(#grad-espalda)" : colorMain.value;

  ["f-shirt", "f-sleeve-l", "f-sleeve-r"].forEach((id) => document.getElementById(id).setAttribute("fill", fillCamiseta));
  ["e-shirt", "e-sleeve-l", "e-sleeve-r"].forEach((id) => document.getElementById(id).setAttribute("fill", fillEspalda));

  ["f-short", "e-short"].forEach((id) => document.getElementById(id).setAttribute("fill", colorShort.value));
  ["f-short-t1", "f-short-t2", "e-short-t1", "e-short-t2"].forEach((id) => {
    document.getElementById(id).setAttribute("fill", colorSec.value);
  });

  const opTex = textura === "diagonal" ? "0.9" : "0";
  document.getElementById("f-tex").setAttribute("opacity", opTex);
  document.getElementById("e-tex").setAttribute("opacity", opTex);

  const textoNombre = (inputTeam.value || "MI EQUIPO").toUpperCase();
  const textoNum = inputNum.value || "10";

  const fNombre = document.getElementById("f-text-nombre");
  const eNombre = document.getElementById("e-text-nombre");
  const eNum = document.getElementById("e-text-num");

  fNombre.textContent = llevaNombre ? textoNombre : "";
  eNombre.textContent = llevaNombre ? textoNombre : "";
  eNum.textContent = llevaNum ? textoNum : "";

  fNombre.setAttribute("fill", colorText.value);
  eNombre.setAttribute("fill", colorText.value);
  eNum.setAttribute("fill", colorText.value);
  document.getElementById("f-crest").setAttribute("fill", colorText.value);

  aplicarPatronVista(document.getElementById("f-pattern"), estilo, colorSec.value);
  aplicarPatronVista(document.getElementById("e-pattern"), estilo, colorSec.value);
}

[
  sleeveSelect, collarSelect, styleSelect, textureSelect,
  hasNameSelect, hasNumSelect, colorMain, colorSec,
  colorShort, colorText, inputTeam, inputNum
].forEach((el) => {
  el.addEventListener("input", actualizarBoceto);
  el.addEventListener("change", actualizarBoceto);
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

function svgToImage(svgElement) {
  return new Promise((resolve, reject) => {
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgElement);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

async function descargarImagenBocetoAltaCalidad() {
  const svgFrente = document.getElementById("svg-frente");
  const svgEspalda = document.getElementById("svg-espalda");

  try {
    const [imgFrente, imgEspalda] = await Promise.all([
      svgToImage(svgFrente),
      svgToImage(svgEspalda)
    ]);

    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1040;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 36px Arial, sans-serif";
    ctx.fillText("JG SPORTS — REFERENCIA DE DISEÑO (FRENTE Y ESPALDA)", 56, 66);

    ctx.fillStyle = "#e4e4e7";
    ctx.font = "22px Arial, sans-serif";
    const llevaNombreTxt = hasNameSelect.value === "si" ? `Sí ("${inputTeam.value || "MI EQUIPO"}")` : "No";
    const llevaNumTxt = hasNumSelect.value === "si" ? `Sí (ej. ${inputNum.value || "10"})` : "No";
    ctx.fillText(
      `Manga: ${sleeveSelect.value}  |  Cuello: ${collarSelect.value}  |  Estilo: ${styleSelect.value}  |  Nombre: ${llevaNombreTxt}  |  Número: ${llevaNumTxt}`,
      56,
      106
    );

    ctx.fillStyle = "#a1a1aa";
    ctx.font = "19px Arial, sans-serif";
    ctx.fillText(
      "Nota: idea visual de referencia. Si lleva número y nombre, confirmar cantidad y talles correspondientes.",
      56,
      138
    );

    // Recuadros limpios para Frente y Espalda
    ctx.fillStyle = "#111114";
    ctx.fillRect(56, 168, 720, 790);
    ctx.fillRect(824, 168, 720, 790);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 22px Arial, sans-serif";
    ctx.fillText("VISTA FRENTE", 84, 206);
    ctx.fillText("VISTA ESPALDA", 852, 206);

    ctx.drawImage(imgFrente, 136, 224, 560, 680);
    ctx.drawImage(imgEspalda, 904, 224, 560, 680);

    if (disenoPropioDataUrl) {
      const refImg = new Image();
      refImg.onload = () => {
        ctx.fillStyle = "#18181c";
        ctx.fillRect(56, 972, 1488, 54);
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 18px Arial, sans-serif";
        ctx.fillText(`Diseño / referencia subida por el cliente: ${disenoPropioNombre}`, 76, 1005);
        ctx.drawImage(refImg, 1460, 976, 46, 46);
        guardarCanvasPng(canvas);
      };
      refImg.src = disenoPropioDataUrl;
    } else {
      guardarCanvasPng(canvas);
    }
  } catch (e) {
    console.error("Error al generar PNG:", e);
  }
}

function guardarCanvasPng(canvas) {
  const link = document.createElement("a");
  const slug = (inputTeam.value || "jg-sport").trim().toLowerCase().replace(/\s+/g, "-") || "jg-sport";
  link.download = `boceto-jg-sports-${slug}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

document.getElementById("btn-descargar-boceto").addEventListener("click", descargarImagenBocetoAltaCalidad);
const btnBajarPedido = document.getElementById("btn-bajar-imagen-pedido");
if (btnBajarPedido) {
  btnBajarPedido.addEventListener("click", descargarImagenBocetoAltaCalidad);
}

// Al tocar "Consultar idea con la IA", NO asume cantidad ni cierra pedido: manda idea y pide que le pregunten
document.getElementById("btn-enviar-diseno-ia").addEventListener("click", () => {
  const llevaNombre = hasNameSelect.value === "si" ? `sí ("${inputTeam.value || "MI EQUIPO"}")` : "no";
  const llevaNum = hasNumSelect.value === "si" ? `sí (ej. ${inputNum.value || "10"})` : "no";
  const refTxt = disenoPropioNombre ? ` y subí mi propio diseño (${disenoPropioNombre})` : "";

  const msg = `Armé una idea visual en el boceto (frente y espalda): manga ${sleeveSelect.value}, cuello ${collarSelect.value}, estilo ${styleSelect.value}, colores base ${colorMain.value}, detalles ${colorSec.value}, short ${colorShort.value}, texto ${colorText.value}; ¿lleva nombre? ${llevaNombre}; ¿lleva número? ${llevaNum}${refTxt}. Todavía no cerré cantidad ni tipo de prenda: preguntame qué quiero hacer y qué datos necesitás.`;
  irASeccion("asistente");
  enviarMensajeIA(msg);
});

actualizarBoceto();

// 6. CHAT CON RESPALDO QUE PREGUNTA EN VEZ DE ASUMIR PEDIDO CERRADO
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
  const esSoloIdea = limpio.includes("idea visual") || limpio.includes("todavía no cerré");
  const matchCant = limpio.match(/\b(\d{1,3})\b/);
  const tieneNumeroExplicitamente = /\b\d{1,3}\s*(conjuntos|camisetas|remeras|pantalones|shorts|banderas|unidades|u\b|somos\s+\d+)/i.test(limpio);
  const cant = !esSoloIdea && matchCant ? parseInt(matchCant[1], 10) : 10;

  let unitario = 16000;
  let tipoPrenda = "conjuntos manga corta";
  if (limpio.includes("manga larga") && !limpio.includes("camiseta") && !limpio.includes("remera")) {
    unitario = 20000;
    tipoPrenda = "conjuntos manga larga";
  } else if (limpio.includes("manga larga") && (limpio.includes("camiseta") || limpio.includes("remera"))) {
    unitario = 15000;
    tipoPrenda = "camisetas manga larga";
  } else if (limpio.includes("camiseta") || limpio.includes("remera")) {
    unitario = 12000;
    tipoPrenda = "camisetas manga corta";
  } else if (limpio.includes("pantalon") || limpio.includes("pantalón") || limpio.includes("short")) {
    unitario = 8000;
    tipoPrenda = "pantalones / shorts";
  }

  if (esSoloIdea && !tieneNumeroExplicitamente) {
    return `Tomé tu boceto como idea de referencia (no asumo cantidad ni pedido cerrado). Para armarlo bien, decime:
1. ¿Querés hacer conjunto, solo camiseta/remera, solo pantalón/short o bandera?
2. Si es ropa, ¿preferís manga corta o manga larga?
3. ¿Cuántas unidades son? (Mínimo 10 unidades en ropa deportiva).
4. ¿Querés que lleven número y nombre? Si llevan, hay que aclararlo junto con los talles de cada prenda (y si hay XXXL o más, llevan +$4.000).
5. ¿Ya tenés diseño propio o necesitás diseño ($5.000)?

[PEDIDO_WA]hola, quiero hacer un conjunto[/PEDIDO_WA]`;
  }

  const diseno = limpio.includes("diseño propio") || limpio.includes("ya tengo diseño") ? 0 : 5000;
  const esRopa = !limpio.includes("bandera");
  const avisoMinimo = esRopa && cant < 10
    ? `Recordá que en ropa deportiva el mínimo es de 10 unidades (cálculo orientativo sobre ${cant} u.).\n`
    : "";

  const subtotal = cant * unitario;
  const total = subtotal + diseno;
  const sena = total * 0.5;
  const disenoTxt = diseno === 0 ? "Sin costo (diseño propio)" : formatoPesos(diseno);

  return `${avisoMinimo}Referencia calculada (${cant} ${tipoPrenda} a ${formatoPesos(unitario)} c/u):
• Prendas: ${formatoPesos(subtotal)}
• Diseño: ${disenoTxt}
• Total estimado: ${formatoPesos(total)}
• Seña (50%): ${formatoPesos(sena)}
• Entrega: 10 a 15 días

¿Querés manga corta o manga larga? También decime si querés número y nombre (aclarando con los talles de cada prenda) y si necesitás diseño ($5.000) o ya tenés diseño propio.

[PEDIDO_WA]hola, quiero hacer un conjunto
- Detalle: ${cant} ${tipoPrenda}
- Total estimado: ${formatoPesos(total)} (Seña 50%: ${formatoPesos(sena)})
- Entrega: 10 a 15 días
- Aclarar talles y si lleva número/nombre[/PEDIDO_WA]`;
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
  loadingDiv.textContent = "Pensando...";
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