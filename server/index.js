import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Storage paths
const DATA_DIR = path.join(process.cwd(), "server", "data");
const UPLOAD_DIR = path.join(process.cwd(), "server", "uploads");
const DB_FILE = path.join(DATA_DIR, "documents.json");

// Create folders if they do not exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Initialize database
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

// File upload configuration
const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [".txt", ".md"];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only TXT and Markdown files are supported."));
    }
  }
});

// Read documents
function readDocuments() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

// Save documents
function saveDocuments(documents) {
  fs.writeFileSync(DB_FILE, JSON.stringify(documents, null, 2));
}

// Health check
app.get("/health", (req, res) => {
  res.json({ message: "DocSpace API is running!" });
});

// Get all documents
app.get("/api/documents", (req, res) => {
  res.json(readDocuments());
});

// Create document
app.post("/api/documents", (req, res) => {
  const { title, content, owner } = req.body;

  if (!title?.trim() || !owner?.trim()) {
    return res.status(400).json({
      error: "Title and owner are required"
    });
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

  const index = documents.findIndex(
    doc => doc.id === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({
      error: "Document not found"
    });
  }

  const { title, content } = req.body;

  if (title !== undefined) {
    documents[index].title = title;
  }

  if (content !== undefined) {
    documents[index].content = content;
  }

  documents[index].updatedAt = new Date().toISOString();

  saveDocuments(documents);

  res.json(documents[index]);
});

// Share document
app.post("/api/documents/:id/share", (req, res) => {
  const documents = readDocuments();

  const document = documents.find(
    doc => doc.id === req.params.id
  );

  const { email } = req.body;

  if (!document) {
    return res.status(404).json({
      error: "Document not found"
    });
  }

  if (!email?.trim() || !email.includes("@")) {
    return res.status(400).json({
      error: "Valid email is required"
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail === document.owner) {
    return res.status(400).json({
      error: "Owner already has access"
    });
  }

  if (!document.sharedWith.includes(normalizedEmail)) {
    document.sharedWith.push(normalizedEmail);
  }

  saveDocuments(documents);

  res.json(document);
});

// Upload TXT or Markdown file
app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: "Upload a TXT or MD file (maximum 2 MB)"
    });
  }

  try {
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

    res.status(201).json(document);
  } finally {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  }
});
// Serve React frontend
app.use(express.static(path.join(process.cwd(), "dist")));

// React app fallback
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    return res.sendFile(
      path.join(process.cwd(), "dist", "index.html")
    );
  }

  next();
});
// Error handling
app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.status || 400).json({
    error: err.message || "Something went wrong"
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`DocSpace API running on port ${PORT}`);
});

