const rooms = {};

rooms["GENERAL"] = {
  expiresAt: null,
  messages: []
};




function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getPublicRooms() {
  return Object.keys(rooms).filter(code => code !== "GENERAL");
}

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {
  let username = null;
  let currentRoom = null;
  socket.emit("roomList", getPublicRooms());
  io.emit("roomList", getPublicRooms());
  socket.on("createRoom", ({ duration }, callback) => {
    const roomCode = generateRoomCode();
    rooms[roomCode] = {
      expiresAt: duration ? Date.now() + duration : null,
      messages: []
    };
    callback(roomCode);
  });

  socket.on("join", ({ username: name, roomCode }) => {
    username = name;

    // General chat
    if (!roomCode) {
      currentRoom = "GENERAL";
      socket.join("GENERAL");
      socket.emit("joined");
      socket.emit("roomInfo", {
        roomCode: currentRoom
      });
      socket.to("GENERAL").emit("message", `${username} is online`);
      return;
    }

    // Convo rooms
    const room = rooms[roomCode];
    if (!room) {
      socket.emit("errorMessage", "Room does not exist");
      return;
    }

    currentRoom = roomCode;
    socket.join(roomCode);
    socket.emit("joined");
    socket.emit("roomInfo", {
      roomCode: currentRoom
    });


    room.messages.forEach(m => {
      socket.emit("message", `${m.user}: ${m.text}`);
    });

    socket.to(roomCode).emit("message", `${username} is online`);
  });

  socket.on("leaveRoom", () => {
    if (!currentRoom) return;

    socket.leave(currentRoom);
    socket.to(currentRoom).emit("message", `${username} left the chat`);

    currentRoom = null;
    socket.emit("roomInfo", { roomCode: null });
  });


  socket.on("message", (msg) => {
    if (!currentRoom || !username) return;

    const formatted = `${username}: ${msg}`;
    io.to(currentRoom).emit("message", formatted);

    if (currentRoom !== "GENERAL") {
      rooms[currentRoom].messages.push({
        user: username,
        text: msg,
        time: Date.now()
      });
    }
  });

  socket.on("disconnect", () => {
    if (currentRoom && username) {
      socket.to(currentRoom).emit("message", `${username} left the chat`);
    }
  });
  socket.on("deleteRoom", (roomCode) => {
    if (roomCode === "GENERAL") return;
    if (!rooms[roomCode]) return;

    delete rooms[roomCode];
    io.emit("roomList", getPublicRooms());
  });

});


setInterval(() => {
  const now = Date.now();
  for (const code in rooms) {
    const room = rooms[code];
    if (room.expiresAt && room.expiresAt < now) {
      delete rooms[code];
      console.log("Deleted room:", code);
    }
  }
}, 60000);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server running");
});
