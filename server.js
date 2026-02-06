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

  socket.on("join", (password) => {
    const room = rooms[password];
    if (!room) {
      socket.emit("errorMessage", "Wrong password");
      return;
    }
    currentRoom = room;
    socket.join(room);
    socket.emit("joined");
  });

  socket.on("message", (msg) => {
    if (!currentRoom) return;
    socket.to(currentRoom).emit("message", msg);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server running");
});
