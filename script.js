const firebaseConfig = {
  apiKey: "AIzaSyBR6h_7bbFtlJf-B5BAcx582_T-Y6c5Koc",
  databaseURL: "https://chat-52bcd-default-rtdb.firebaseio.com",
  projectId: "chat-52bcd"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let username = localStorage.getItem("username");
let uid = localStorage.getItem("uid") || Math.random().toString(36).slice(2);
localStorage.setItem("uid", uid);

const overlay = document.getElementById("usernameScreen");
if (!username) overlay.style.display = "flex";

document.getElementById("enterChat").onclick = () => {
  const name = document.getElementById("usernameInput").value.trim();
  if (!name) return;
  username = name;
  localStorage.setItem("username", name);
  overlay.style.display = "none";
};

const messagesDiv = document.getElementById("messages");
const input = document.getElementById("msgInput");

let currentRef = db.ref("global");
let currentChat = "global";

listen(currentRef);

// Send
document.getElementById("sendBtn").onclick = send;
input.addEventListener("keypress", e => e.key === "Enter" && send());

function send() {
  const text = input.value.trim();
  if (!text) return;

  currentRef.push({
    text,
    user: username,
    uid
  });

  input.value = "";
}

// Listen messages
function listen(ref) {
  messagesDiv.innerHTML = "";
  ref.off();

  ref.on("child_added", snap => {
    const d = snap.val();
    const div = document.createElement("div");
    div.className = "msg";
    div.id = snap.key;

    div.innerHTML = `
      <div class="user">${d.user}</div>
      <div>${d.text}</div>
      ${d.uid === uid ? `<div class="del">Delete</div>` : ""}
    `;

    div.querySelector(".user").onclick = () => openPrivate(d.uid, d.user);
    if (d.uid === uid)
      div.querySelector(".del").onclick = () => ref.child(snap.key).remove();

    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  });

  ref.on("child_removed", snap => {
    const el = document.getElementById(snap.key);
    if (el) el.remove();
  });
}

// Private chat
function openPrivate(otherUid, otherName) {
  if (otherUid === uid) return;

  const id = [uid, otherUid].sort().join("_");
  currentRef = db.ref("private").child(id);
  currentChat = "private";

  document.getElementById("chatTitle").textContent = "🔒 " + otherName;
  document.getElementById("backBtn").style.display = "block";

  listen(currentRef);
}

// Back to global
document.getElementById("backBtn").onclick = () => {
  currentRef = db.ref("global");
  currentChat = "global";
  document.getElementById("chatTitle").textContent = "🌍 Global Chat";
  document.getElementById("backBtn").style.display = "none";
  listen(currentRef);
};