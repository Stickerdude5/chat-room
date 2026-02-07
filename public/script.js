const socket = io();

const loginDiv = document.getElementById("login");
const chatDiv = document.getElementById("chat");
const errorP = document.getElementById("error");
const messagesDiv = document.getElementById("messages");

document.getElementById("createBtn").onclick = () => {
  const duration = Number(document.getElementById("createDuration").value);

  socket.emit("createRoom", { duration }, (roomCode) => {
    document.getElementById("roomCodeDisplay").textContent =
      "Room code: " + roomCode;
  });
};


document.getElementById("joinBtn").onclick = () => {
  const username = document.getElementById("username").value.trim();
  const roomCodeInput = document.getElementById("roomCode").value.trim();
  const roomCode = roomCodeInput ? roomCodeInput.toUpperCase() : null;

  if (!username) return;

  socket.emit("join", { username, roomCode });
};

document.getElementById("joinGeneralBtn").onclick = () => {
  const username = document.getElementById("username").value.trim();
  if (!username) return;

  socket.emit("join", { username });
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

document.getElementById("msgInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    document.getElementById("sendBtn").click();
  }
});


socket.on("message", (text) => {
  addMessage(text);
});

function addMessage(text) {
  const div = document.createElement("div");
  div.textContent = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}
