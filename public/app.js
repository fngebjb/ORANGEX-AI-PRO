
const chat = document.getElementById("chat");
const form = document.getElementById("composer");
const promptBox = document.getElementById("prompt");
const imageInput = document.getElementById("image");
const sendButton = document.getElementById("send");
const statusBox = document.getElementById("status");
const clearButton = document.getElementById("clear");

let history = [];
const MAX_HISTORY = 12;

function addMessage(text, who, imageData) {
  const item = document.createElement("div");
  item.className = "message " + who;
  item.textContent = text;

  if (imageData) {
    const img = document.createElement("img");
    img.src = imageData;
    img.alt = "تصویر ارسالی";
    item.appendChild(img);
  }

  chat.appendChild(item);
  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = promptBox.value.trim();

  if (!text) return;

  sendButton.disabled = true;
  statusBox.textContent = "در حال دریافت پاسخ...";

  try {
    const messages = [...history, { role: "user", content: text }];

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(JSON.stringify(data.details || data.error));
    }

    const answer = data.response || data.result?.response || data.answer;

    if (!answer) {
      throw new Error("پاسخ مدل خالی است.");
    }

    addMessage(text, "user");
    addMessage(answer, "assistant");

    history.push(
      { role: "user", content: text },
      { role: "assistant", content: answer }
    );

    history = history.slice(-MAX_HISTORY);
    promptBox.value = "";
    statusBox.textContent = "پاسخ دریافت شد 🧡";

  } catch (error) {
    addMessage("خطا: " + error.message, "assistant");
    statusBox.textContent = "درخواست انجام نشد.";
  } finally {
    sendButton.disabled = false;
    promptBox.focus();
  }
});

clearButton.addEventListener("click", () => {
  history = [];
  chat.replaceChildren();
  addMessage("گفت‌وگوی جدید شروع شد. چه کمکی از دستم برمیاد؟ 🧡", "assistant");
  statusBox.textContent = "";
});
