
import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(process.cwd(), "server", "data");
const UPLOAD_DIR = path.join(process.cwd(), "server", "uploads");
const DB_FILE = path.join(DATA_DIR, "documents.json");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [".txt", ".md"];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  }
});

function readDocuments() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function saveDocuments(documents) {
  fs.writeFileSync(DB_FILE, JSON.stringify(documents, null, 2));
}

app.get("/", (req, res) => {
  res.json({ message: "DocSpace API is running!" });
});

// Get documents
app.get("/api/documents", (req, res) => {
  res.json(readDocuments());
});

// Create document
app.post("/api/documents", (req, res) => {
  const { title, content, owner } = req.body;

  if (!title?.trim() || !owner?.trim()) {
    return res.status(400).json({ error: "Title and owner are required" });
  }

  const documents = readDocuments();

  const document = {
    id: Date.now().toString(),
    title: title.trim(),
    content: content || "",
    owner: owner.trim().toLowerCase(),
    sharedWith: [],
    updatedAt: new Date().toISOString()
  };

  documents.push(document);
  saveDocuments(documents);

  res.status(201).json(document);
});

// Update document
app.put("/api/documents/:id", (req, res) => {
  const documents = readDocuments();
  const index = documents.findIndex(doc => doc.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Document not found" });
  }

  const { title, content } = req.body;

  if (title !== undefined) documents[index].title = title;
  if (content !== undefined) documents[index].content = content;

  documents[index].updatedAt = new Date().toISOString();
  saveDocuments(documents);

  res.json(documents[index]);
});

// Share document
app.post("/api/documents/:id/share", (req, res) => {
  const documents = readDocuments();
  const document = documents.find(doc => doc.id === req.params.id);
  const { email } = req.body;

  if (!document) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (!email?.trim() || !email.includes("@")) {
    return res.status(400).json({ error: "Valid email is required" });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail === document.owner) {
    return res.status(400).json({ error: "Owner already has access" });
  }

  if (!document.sharedWith.includes(normalizedEmail)) {
    document.sharedWith.push(normalizedEmail);
  }

  saveDocuments(documents);
  res.json(document);
});

// Import TXT or Markdown file as a document
app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: "Upload a .txt or .md file (maximum 2 MB)"
    });
  }

  const content = fs.readFileSync(req.file.path, "utf8");
  const documents = readDocuments();

  const document = {
    id: Date.now().toString(),
    title: path.parse(req.file.originalname).name,
    content,
    owner: "noor@example.com",
    sharedWith: [],
    updatedAt: new Date().toISOString()
  };

  documents.push(document);
  saveDocuments(documents);

  fs.unlinkSync(req.file.path);
  res.status(201).json(document);
});

app.listen(PORT, () => {
  console.log(`DocSpace API running on port ${PORT}`);
});
