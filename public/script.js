const socket = io();

const loginDiv = document.getElementById("login");
const chatDiv = document.getElementById("chat");
const errorP = document.getElementById("error");

document.getElementById("joinBtn").onclick = () => {
  const password = document.getElementById("password").value;
  socket.emit("join", password);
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
  const msg = input.value;
  if (!msg) return;

  addMessage("You: " + msg);
  socket.emit("message", msg);
  input.value = "";
};

socket.on("message", (msg) => {
  addMessage("Friend: " + msg);
});

function addMessage(text) {
  const div = document.createElement("div");
  div.textContent = text;
  document.getElementById("messages").appendChild(div);
}
