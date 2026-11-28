(() => {
  const launcher = document.createElement("button");
  launcher.className = "assistant-launcher";
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Open Wanderlust virtual assistant");
  launcher.setAttribute("aria-expanded", "false");
  launcher.setAttribute("aria-controls", "assistant-panel");
  launcher.textContent = "Ask our travel assistant";

  const panel = document.createElement("section");
  panel.className = "assistant-panel";
  panel.id = "assistant-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-labelledby", "assistant-title");
  panel.hidden = true;

  const header = document.createElement("div");
  header.className = "assistant-header";
  const heading = document.createElement("div");
  const title = document.createElement("h2");
  title.id = "assistant-title";
  title.textContent = "Wanderlust assistant";
  const subtitle = document.createElement("p");
  subtitle.textContent = "Here to help plan your next adventure";
  heading.append(title, subtitle);

  const closeButton = document.createElement("button");
  closeButton.className = "assistant-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close assistant");
  closeButton.textContent = "×";
  header.append(heading, closeButton);

  const transcript = document.createElement("div");
  transcript.className = "assistant-transcript";
  transcript.setAttribute("role", "log");
  transcript.setAttribute("aria-live", "polite");
  transcript.setAttribute("aria-relevant", "additions");

  const welcome = document.createElement("p");
  welcome.className = "assistant-message assistant-message-bot";
  welcome.textContent = "Hello! Ask me about Wanderlust Travels, our destinations, or travel experiences.";
  transcript.append(welcome);

  const form = document.createElement("form");
  form.className = "assistant-form";
  const input = document.createElement("textarea");
  input.name = "question";
  input.rows = 2;
  input.maxLength = 1000;
  input.required = true;
  input.placeholder = "Type your question…";
  input.setAttribute("aria-label", "Your question for the travel assistant");
  const sendButton = document.createElement("button");
  sendButton.className = "button button-primary";
  sendButton.type = "submit";
  sendButton.textContent = "Send";
  form.append(input, sendButton);

  const privacyNote = document.createElement("p");
  privacyNote.className = "assistant-privacy";
  privacyNote.textContent = "AI replies are powered by OpenAI. Your messages are sent to OpenAI and are not stored by this website. Please do not share private or payment information.";

  panel.append(header, transcript, form, privacyNote);
  document.body.append(launcher, panel);

  let history = [];
  let isSending = false;

  function addMessage(role, text) {
    const message = document.createElement("p");
    message.className = `assistant-message ${role === "user" ? "assistant-message-user" : "assistant-message-bot"}`;
    message.textContent = text;
    transcript.append(message);
    transcript.scrollTop = transcript.scrollHeight;
  }

  function openPanel() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    input.focus();
  }

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  launcher.addEventListener("click", openPanel);
  closeButton.addEventListener("click", closePanel);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closePanel();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || isSending) return;

    history.push({ role: "user", content: question });
    addMessage("user", question);
    input.value = "";
    isSending = true;
    input.disabled = true;
    sendButton.disabled = true;
    sendButton.textContent = "Thinking…";

    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10) })
      });
      let payload = {};
      try {
        const result = await response.json();
        if (result && typeof result === "object") payload = result;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        throw new Error(typeof payload.error === "string" ? payload.error : "The assistant could not respond right now.");
      }
      if (typeof payload.answer !== "string" || !payload.answer.trim()) {
        throw new Error("The assistant returned an empty response. Please try again.");
      }
      history.push({ role: "assistant", content: payload.answer });
      if (history.length > 20) history = history.slice(-20);
      addMessage("assistant", payload.answer);
    } catch (error) {
      const message = error instanceof Error ? error.message : "The assistant could not respond right now.";
      addMessage("assistant", `${message} You can also send us a message from the Contact page.`);
    } finally {
      isSending = false;
      input.disabled = false;
      sendButton.disabled = false;
      sendButton.textContent = "Send";
      input.focus();
    }
  });
})();
