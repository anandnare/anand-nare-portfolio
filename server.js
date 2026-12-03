require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const MESSAGE_FILE = path.join(DATA_DIR, "messages.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(MESSAGE_FILE)) fs.writeFileSync(MESSAGE_FILE, "[]", "utf8");

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

const contactLimiter = rateLimit({
  windowMs: 15 *  60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." }
});

app.post("/api/contact", contactLimiter, (req, res) => {
  const { name, email, subject = "", message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Please complete your name, email and message." });
  }
  const clean = value => String(value).trim().slice(0, 2000);
  const emailClean = clean(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  const messages = JSON.parse(fs.readFileSync(MESSAGE_FILE, "utf8"));
  const entry = {
    id: Date.now().toString(),
    name: clean(name).slice(0, 100),
    email: emailClean.slice(0, 150),
    subject: clean(subject).slice(0, 150),
    message: clean(message),
    createdAt: new Date().toISOString()
  };
  messages.unshift(entry);
  fs.writeFileSync(MESSAGE_FILE, JSON.stringify(messages, null, 2));
  res.status(201).json({ success: true, message: "Thanks! Your message has been received." });
});

// Simple protected inbox for local/small deployments.
// Change ADMIN_USER and ADMIN_PASSWORD in .env before publishing.
app.get("/admin", (req, res) => {
  const expectedUser = process.env.ADMIN_USER;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) {
    return res.status(503).send("Set ADMIN_USER and ADMIN_PASSWORD in your .env file first.");
  }
  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");
  let valid = false;
  if (scheme === "Basic" && encoded) {
    const decoded = Buffer.from(encoded, "base64").toString();
    const splitAt = decoded.indexOf(":");
    valid = splitAt >= 0 &&
      decoded.slice(0, splitAt) === expectedUser &&
      decoded.slice(splitAt + 1) === expectedPass;
  }
  if (!valid) {
    res.set("WWW-Authenticate", 'Basic realm="Portfolio Inbox"');
    return res.status(401).send("Authentication required.");
  }
  const messages = JSON.parse(fs.readFileSync(MESSAGE_FILE, "utf8"));
  const rows = messages.map(m => `
    <article class="message">
      <h2>${escapeHtml(m.subject || "New enquiry")}</h2>
      <p><b>${escapeHtml(m.name)}</b> · <a href="mailto:${encodeURIComponent(m.email)}">${escapeHtml(m.email)}</a></p>
      <p>${escapeHtml(m.message).replace(/\n/g, "<br>")}</p>
      <small>${escapeHtml(new Date(m.createdAt).toLocaleString())}</small>
    </article>`).join("");
  res.send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Portfolio Inbox</title>
  <style>body{font:16px system-ui;background:#0d1220;color:#eef2ff;max-width:850px;margin:40px auto;padding:0 20px}.message{background:#171f32;border:1px solid #2c3852;border-radius:14px;padding:20px;margin:16px 0}a{color:#8eb5ff}small{color:#aab5ca}</style></head>
  <body><h1>Portfolio Inbox</h1><p>Contact form submissions: ${messages.length}</p>${rows || "<p>No messages yet.</p>"}</body></html>`);
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`Portfolio running at http://localhost:${PORT}`));
