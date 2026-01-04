// ===== CONFIG =====
const WS_URL = "wss://anon-chatv11-production.up.railway.app"; // GANTI INI
// ==================

const room = prompt("Room:");
document.getElementById("roomName").innerText = "Room " + room;

const ws = new WebSocket(WS_URL);

const input = document.getElementById("input");
const messages = document.getElementById("messages");
const users = document.getElementById("users");
const count = document.getElementById("count");

let lastUserCount = 0;

ws.onopen = () => {
  ws.send(JSON.stringify({ type: "join", room }));
};

ws.onmessage = e => {
  const data = JSON.parse(e.data);

  // UPDATE USERS + ANIMASI JOIN
  if (data.type === "users") {
    users.innerHTML = data.users.map(u => `<li>${u}</li>`).join("");
    count.innerText = data.users.length;

    if (data.users.length > lastUserCount) {
      systemMsg("Someone joined the room");
    }

    if (data.users.length < lastUserCount) {
      systemMsg("Someone left the room");
    }

    lastUserCount = data.users.length;
  }

  // MESSAGE
  if (data.type === "message") {
    addMsg(data.from, data.text);
  }
};

input.addEventListener("keydown", e => {
  if (e.key === "Enter" && input.value) {
    ws.send(JSON.stringify({
      type: "message",
      text: input.value
    }));
    addMsg("You", input.value);
    input.value = "";
  }
});

function addMsg(name, text) {
  const div = document.createElement("div");
  div.className = "msg";
  div.innerHTML = `<span>&lt;${name}&gt;</span> ${text}`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function systemMsg(text) {
  const div = document.createElement("div");
  div.className = "system";
  div.innerText = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;

  setTimeout(() => {
    div.style.opacity = "0";
  }, 4000);
}

function exitRoom() {
  ws.close();
  location.reload();
}
