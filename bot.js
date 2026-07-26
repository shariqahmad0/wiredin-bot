const TelegramBot = require("node-telegram-bot-api");
const admin = require("firebase-admin");
const http = require("http");

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();
const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

// Format: send PDF with caption:
// #jkssb_studymaterial
// Maths
// File Name Here

const FOLDER_MAP = {
  "#jkssb_syllabus": { section: "jkssb", folder: "jkssb_syllabus" },
  "#jkssb_studymaterial": { section: "jkssb", folder: "jkssb_studymaterial" },
  "#jkssb_papers": { section: "jkssb", folder: "jkssb_papers" },
  "#jkssb_cutoffs": { section: "jkssb", folder: "jkssb_cutoffs" },
  "#academic_bca": { section: "academic", folder: "academic_bca" },
  "#academic_mca": { section: "academic", folder: "academic_mca" },
  "#pchelp_drivers": { section: "pchelp", folder: "pchelp_drivers" },
  "#pchelp_guides": { section: "pchelp", folder: "pchelp_guides" },
  "#pchelp_troubleshoot": { section: "pchelp", folder: "pchelp_troubleshoot" },
  "#pchelp_software": { section: "pchelp", folder: "pchelp_software" },
  "#others_currentaffairs": { section: "others", folder: "others_currentaffairs" },
  "#others_gk": { section: "others", folder: "others_gk" },
  "#others_govtschemes": { section: "others", folder: "others_govtschemes" },
  "#others_misc": { section: "others", folder: "others_misc" },
};

console.log("WiredIn Bot is running...");

bot.on("channel_post", async (msg) => {
  if (msg.chat.username !== "wiredindb") return;
  const caption = msg.caption || msg.text || "";
  const lines = caption.trim().split("\n").map(l => l.trim()).filter(l => l);

  let folderInfo = null, subfolder = "", name = "";

  for (const line of lines) {
    const tag = line.toLowerCase();
    if (FOLDER_MAP[tag]) { folderInfo = FOLDER_MAP[tag]; continue; }
    if (!name) name = line;
    else if (!subfolder) subfolder = name, name = line;
  }

  if (!folderInfo || !name || !msg.document) {
    console.log("Skipping — missing folder tag, name or document");
    return;
  }

  const fileId = msg.document.file_id;
  const mimeType = msg.document.mime_type || "";
  let fileType = "doc";
  if (mimeType.includes("pdf")) fileType = "pdf";
  else if (mimeType.includes("zip") || mimeType.includes("compressed")) fileType = "zip";
  else if (mimeType.includes("exe") || mimeType.includes("msdownload")) fileType = "exe";

  const fileSize = msg.document.file_size ? (msg.document.file_size / (1024 * 1024)).toFixed(1) + " MB" : "";
  const fileLink = await bot.getFileLink(fileId);

  await db.collection("files").add({
    name, url: fileLink, size: fileSize, type: fileType,
    section: folderInfo.section, folder: folderInfo.folder,
    subfolder: subfolder || "",
    date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    createdAt: Date.now(),
  });

  console.log(`✅ Added: ${name} → ${folderInfo.folder}${subfolder ? ` / ${subfolder}` : ""}`);
});

const PORT = process.env.PORT || 3000;
http.createServer((req, res) => res.end("WiredIn Bot alive!")).listen(PORT);
bot.on("polling_error", (err) => console.error(err));
