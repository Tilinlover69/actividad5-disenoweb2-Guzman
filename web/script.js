/* =========================================================
   Chat con tu IA — habla con un modelo de Ollama corriendo
   en este mismo ordenador (http://localhost:11434), con
   respuestas en streaming token a token.
   ========================================================= */

const OLLAMA_URL = "http://localhost:11434";

const statusPill = document.getElementById("status-pill");
const modelSelect = document.getElementById("model-select");
const refreshBtn = document.getElementById("refresh-models");
const newChatBtn = document.getElementById("new-chat");
const systemPromptEl = document.getElementById("system-prompt");
const messagesEl = document.getElementById("chat-messages");
const input = document.getElementById("chat-input");
const sendBtn = document.getElementById("chat-send");

let history = [];
let busy = false;

function addTurn(role, text) {
  const row = document.createElement("div");
  row.className = "row " + role;

  if (role !== "system") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = role === "user" ? "🧑" : "🤖";
    row.appendChild(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);

  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return { row, bubble };
}

function setStatus(ok, label) {
  statusPill.className = "status-pill " + (ok === null ? "" : ok ? "ok" : "bad");
  statusPill.textContent = label;
}

async function checkConnection() {
  setStatus(null, "conectando…");
  try {
    const res = await fetch(OLLAMA_URL + "/api/tags");
    if (!res.ok) throw new Error("respuesta no válida");
    const data = await res.json();
    const models = (data.models || []).map((m) => m.name);
    modelSelect.innerHTML = "";
    if (models.length === 0) {
      modelSelect.innerHTML = '<option value="">sin modelos</option>';
      setStatus(false, "sin modelos");
      addTurn("system", "Ollama responde pero no tiene modelos. Prueba: ollama pull llama3");
      return;
    }
    for (const name of models) {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      modelSelect.appendChild(opt);
    }
    setStatus(true, "conectado");
  } catch (err) {
    modelSelect.innerHTML = '<option value="llama3">llama3 (manual)</option>';
    setStatus(false, "sin conexión");
    addTurn(
      "system",
      "No se pudo conectar con Ollama en localhost:11434. Verifica que esté corriendo (ollama serve) " +
      "y que acepte peticiones desde esta página: arráncalo con la variable de entorno OLLAMA_ORIGINS=*."
    );
  }
}

async function sendToOllama(userText) {
  const model = modelSelect.value || "llama3";

  const messages = [];
  const sys = systemPromptEl.value.trim();
  if (sys) messages.push({ role: "system", content: sys });
  messages.push(...history, { role: "user", content: userText });

  history.push({ role: "user", content: userText });

  busy = true;
  sendBtn.disabled = true;
  const { row: assistantRow, bubble: assistantBubble } = addTurn("assistant", "…");
  let assistantText = "";

  try {
    const res = await fetch(OLLAMA_URL + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, stream: true }),
    });
    if (!res.ok || !res.body) throw new Error("HTTP " + res.status);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let first = true;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        if (!line.trim()) continue;
        let chunk;
        try { chunk = JSON.parse(line); } catch { continue; }
        if (chunk.message && chunk.message.content) {
          if (first) { assistantText = ""; first = false; }
          assistantText += chunk.message.content;
          assistantBubble.textContent = assistantText;
          messagesEl.scrollTop = messagesEl.scrollHeight;
        }
      }
    }

    if (!assistantText) assistantText = "(respuesta vacía)";
    assistantBubble.textContent = assistantText;
    history.push({ role: "assistant", content: assistantText });
    setStatus(true, "conectado");
  } catch (err) {
    assistantRow.remove();
    addTurn("system", "Error al hablar con Ollama: " + err.message + ". ¿Sigue el servidor corriendo?");
    setStatus(false, "sin conexión");
  } finally {
    busy = false;
    sendBtn.disabled = false;
  }
}

function handleSend() {
  const text = input.value.trim();
  if (!text || busy) return;
  addTurn("user", text);
  input.value = "";
  input.style.height = "auto";
  sendToOllama(text);
}

sendBtn.addEventListener("click", handleSend);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 120) + "px";
});

newChatBtn.addEventListener("click", () => {
  history = [];
  messagesEl.innerHTML = "";
  addTurn("system", "Nueva conversación. Escribe algo para empezar.");
});

refreshBtn.addEventListener("click", checkConnection);

addTurn("system", "Escribe un mensaje para hablar con tu modelo local.");
checkConnection();
