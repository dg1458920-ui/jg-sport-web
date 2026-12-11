const galeriaGrid = document.getElementById("galeria-grid");
const modal = document.getElementById("modal-foto");
const modalImg = document.getElementById("modal-img");
const modalTitle = document.getElementById("modal-title");
let trabajoSeleccionado = "";

function renderGaleria(filtro = "todos") {
  galeriaGrid.innerHTML = "";
  const filtrados = filtro === "todos"
    ? TRABAJOS_GALERIA
    : TRABAJOS_GALERIA.filter((item) => item.categoria === filtro);

  filtrados.forEach((item) => {
    const card = document.createElement("div");
    card.className = "trabajo-card";
    card.innerHTML = `
      <img src="${item.archivo}" alt="${item.titulo}" loading="lazy" onerror="this.closest('.trabajo-card').remove()" />
      <div class="trabajo-info">
        <span>${item.categoria}</span>
        <h4>${item.titulo}</h4>
      </div>
    `;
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

renderGaleria();

document.querySelectorAll(".tab-talle").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-talle").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tabla-adultos").classList.toggle("hidden", btn.dataset.tabla !== "adultos");
    document.getElementById("tabla-ninos").classList.toggle("hidden", btn.dataset.tabla !== "ninos");
  });
});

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
  previewTeam.textContent = inputTeam.value || "MI EQUIPO";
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
  const resumenDiseno = `Armé un boceto en la web: estilo ${styleSelect.value}, camiseta ${colorMain.value}, detalles ${colorSec.value}, short ${colorShort.value}, texto "${inputTeam.value}". ¿Cuánto sale hacer 10 conjuntos así?`;
  document.getElementById("asistente").scrollIntoView({ behavior: "smooth" });
  enviarMensajeIA(resumenDiseno);
});

const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const waBox = document.getElementById("wa-action-box");
let historialChat = [];

function agregarBurbuja(texto, clase) {
  const div = document.createElement("div");
  div.className = `msg ${clase}`;
  div.textContent = texto;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function enviarMensajeIA(textoUsuario) {
  agregarBurbuja(textoUsuario, "msg-user");
  historialChat.push({ role: "user", text: textoUsuario });

  const loadingDiv = document.createElement("div");
  loadingDiv.className = "msg msg-bot";
  loadingDiv.textContent = "Calculando presupuesto...";
  chatMessages.appendChild(loadingDiv);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history: historialChat }),
    });
    const data = await res.json();
    loadingDiv.remove();

    if (data.reply) {
      let respuestaLimpia = data.reply;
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
    } else {
      agregarBurbuja(data.error || "Hubo un error al responder.", "msg-bot");
    }
  } catch (err) {
    loadingDiv.remove();
    agregarBurbuja("No se pudo conectar con la IA ahora. Escribinos directo por WhatsApp.", "msg-bot");
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const texto = chatInput.value.trim();
  if (!texto) return;
  chatInput.value = "";
  enviarMensajeIA(texto);
});