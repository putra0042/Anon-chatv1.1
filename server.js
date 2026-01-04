const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

const rooms = {};

wss.on("connection", ws => {
  ws.room = null;
  ws.name = "Anon_" + Math.floor(Math.random() * 1000);

  ws.on("message", msg => {
    let data;
    try {
      data = JSON.parse(msg);
    } catch {
      return;
    }

    // JOIN ROOM
    if (data.type === "join") {
      ws.room = data.room;
      if (!rooms[ws.room]) rooms[ws.room] = [];
      rooms[ws.room].push(ws);

      broadcastUsers(ws.room);
      broadcast(ws.room, {
        type: "system",
        text: `${ws.name} joined the room`
      });
    }

    // MESSAGE
    if (data.type === "message") {
      broadcast(ws.room, {
        type: "message",
        from: ws.name,
        text: data.text
      });
    }
  });

  ws.on("close", () => {
    if (!ws.room) return;
    rooms[ws.room] = rooms[ws.room].filter(c => c !== ws);
    broadcastUsers(ws.room);
    broadcast(ws.room, {
      type: "system",
      text: `${ws.name} left the room`
    });
  });
});

function broadcast(room, data) {
  rooms[room]?.forEach(c => {
    if (c.readyState === WebSocket.OPEN) {
      c.send(JSON.stringify(data));
    }
  });
}

function broadcastUsers(room) {
  const users = rooms[room].map(c => c.name);
  broadcast(room, { type: "users", users });
}

server.listen(process.env.PORT || 3000, () => {
  console.log("WS server running");
});