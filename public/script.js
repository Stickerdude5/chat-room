const socket = io();

const loginDiv = document.getElementById("login");
const chatDiv = document.getElementById("chat");
const errorP = document.getElementById("error");
const messagesDiv = document.getElementById("messages");

document.getElementById("joinBtn").onclick = () => {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  if (!username) {
    errorP.textContent = "Enter a username";
    return;
  }

  socket.emit("join", { username, password });
};

socket.on("joined", () => {
  loginDiv.style.display = "none";
  chatDiv.style.display = "block";
});

socket.on("errorMessage", (msg) => {
  errorP.textContent = msg;
});

document.getElementById("sendBtn").onclick = () => {
  const input = document.getElementById("msgInput");
  const msg = input.value.trim();
  if (!msg) return;

  socket.emit("message", msg);
  input.value = "";
};

socket.on("message", (text) => {
  addMessage(text);
});

function addMessage(text) {
  const div = document.createElement("div");
  div.textContent = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}
