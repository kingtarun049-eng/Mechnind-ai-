
const output = document.getElementById("output");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const startBtn = document.getElementById("startBtn");

async function askAI(message) {
  output.innerText = "MECHMIND AI: Thinking...";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed");
    }

    output.innerText = "MECHMIND AI: " + data.reply;
    speak(data.reply);

  } catch (error) {
    output.innerText = "Connection error: " + error.message;
  }
}

function speak(text) {
  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "hi-IN";
  speech.rate = 1;

  window.speechSynthesis.speak(speech);
}

function sendMessage() {
  const message = messageInput.value.trim();

  if (!message) return;

  output.innerText = "You: " + message;
  messageInput.value = "";

  askAI(message);
}

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage();
});

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();

  recognition.lang = "hi-IN";
  recognition.continuous = false;

  startBtn.addEventListener("click", () => {
    recognition.start();
  });

  recognition.onstart = () => {
    output.innerText = "Listening...";
  };

  recognition.onresult = (event) => {
    messageInput.value =
      event.results[0][0].transcript;

    sendMessage();
  };

  recognition.onerror = () => {
    output.innerText = "Voice error. Try again.";
  };

} else {
  startBtn.addEventListener("click", () => {
    output.innerText = "Voice recognition not supported.";
  });
}

