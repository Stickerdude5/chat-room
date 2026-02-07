const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const rooms = {
  coffee: "room_coffee",
  study: "room_study"
};

io.on("connection", (socket) => {
  let currentRoom = null;
  let username = null;

  socket.on("join", ({ username: name, password }) => {
    const room = rooms[password];
    if (!room) {
      socket.emit("errorMessage", "Wrong password");
      return;
    }

    username = name;
    currentRoom = room;
    socket.join(room);

    socket.emit("joined");
    socket.to(room).emit("message", `${username} is online`);
  });

  socket.on("message", (msg) => {
    if (!currentRoom || !username) return;
    io.to(currentRoom).emit("message", `${username}: ${msg}`);
  });

  socket.on("disconnect", () => {
    if (currentRoom && username) {
      socket.to(currentRoom).emit("message", `${username} left the chat`);
    }
  });
});


const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server running");
});
