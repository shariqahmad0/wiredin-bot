const TelegramBot = require("node-telegram-bot-api");
const admin = require("firebase-admin");
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

// Init Firebase
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

// Init Bot
const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

const SECTION_MAP = {
  "#jkssb": "jkssb",
  "#academic": "academic",
  "#pchelp": "pchelp",
  "#others": "others",
};

const CHANNEL = "@wiredindb";

console.log("WiredIn Bot is running...");

bot.on("channel_post", async (msg) => {
  if (msg.chat.username !== "wiredindb") return;

  const caption = msg.caption || msg.text || "";
  const lines = caption.trim().split("\n");

  // Detect section from hashtag
  let section = null;
  let name = "";

  for (const line of lines) {
    const tag = line.trim().toLowerCase();
    if (SECTION_MAP[tag]) { section = SECTION_MAP[tag]; continue; }
    if (line.trim()) name = line.trim();
  }

  if (!section || !name) {
    console.log("Skipping — no valid section tag or name found.");
    return;
  }

  // Get file info
  let fileId = null;
  let fileType = "doc";
  let fileSize = "";

  if (msg.document) {
    fileId = msg.document.file_id;
    fileType = msg.document.mime_type?.includes("pdf") ? "pdf" : "doc";
    fileSize = msg.document.file_size ? (msg.document.file_size / (1024 * 1024)).toFixed(1) + " MB" : "";
  }

  if (!fileId) {
    console.log("Skipping — no document found.");
    return;
  }

  // Get file link from Telegram
  const fileLink = await bot.getFileLink(fileId);

  // Save to Firestore
  await db.collection("files").add({
    name,
    url: fileLink,
    size: fileSize,
    type: fileType,
    section,
    date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    createdAt: Date.now(),
  });

  console.log(`✅ Added: ${name} → ${section}`);
  bot.sendMessage(msg.chat.id, `✅ Added to WiredIn!\n📁 ${name}\n📂 Section: ${section}`);
});

bot.on("polling_error", (err) => console.error("Polling error:", err));
