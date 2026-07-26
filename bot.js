const TelegramBot = require("node-telegram-bot-api");
const admin = require("firebase-admin");
const http = require("http");

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

const SECTION_MAP = {
  "#jkssb": "jkssb",
  "#academic": "academic",
  "#pchelp": "pchelp",
  "#others": "others",
};

console.log("WiredIn Bot is running...");

bot.on("channel_post", async (msg) => {
  if (msg.chat.username !== "wiredindb") return;
  const caption = msg.caption || msg.text || "";
  const lines = caption.trim().split("\n");
  let section = null, name = "";
  for (const line of lines) {
    const tag = line.trim().toLowerCase();
    if (SECTION_MAP[tag]) { section = SECTION_MAP[tag]; continue; }
    if (line.trim()) name = line.trim();
  }
  if (!section || !name || !msg.document) return;

  const fileId = msg.document.file_id;
  const mimeType = msg.document.mime_type || "";
  let fileType = "doc";
  if (mimeType.includes("pdf")) fileType = "pdf";
  else if (mimeType.includes("zip") || mimeType.includes("x-zip") || mimeType.includes("compressed")) fileType = "zip";
  else if (mimeType.includes("exe") || mimeType.includes("x-msdownload")) fileType = "exe";

  const fileSize = msg.document.file_size ? (msg.document.file_size / (1024 * 1024)).toFixed(1) + " MB" : "";
  const fileLink = await bot.getFileLink(fileId);

  await db.collection("files").add({
    name, url: fileLink, size: fileSize, type: fileType, section,
    date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    createdAt: Date.now(),
  });

  console.log(`✅ Added: ${name} → ${section} (${fileType})`);
});

const PORT = process.env.PORT || 3000;
http.createServer((req, res) => res.end("WiredIn Bot is alive!")).listen(PORT, () => {
  console.log(`Keep-alive server on port ${PORT}`);
});

bot.on("polling_error", (err) => console.error("Polling error:", err));
