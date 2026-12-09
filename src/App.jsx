
import { useEffect, useRef, useState } from "react";
import "./App.css";

const API = "https://docspace.ethiodeploy.app/api";
const USER = "noor@example.com";

function App() {
  const [documents, setDocuments] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [search, setSearch] = useState("");
  const [shareEmail, setShareEmail] = useState("");
  const [showShare, setShowShare] = useState(false);
  const [message, setMessage] = useState("Ready");
  const [loading, setLoading] = useState(true);
  const editorRef = useRef(null);

  async function loadDocuments() {
    try {
      const response = await fetch(`${API}/documents`);
      if (!response.ok) throw new Error("Could not load documents");

      const data = await response.json();
      setDocuments(data);

      if (activeDoc) {
        const updated = data.find(doc => doc.id === activeDoc.id);
        if (updated) setActiveDoc(updated);
      }
    } catch (error) {
      setMessage("Backend connection failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    if (!activeDoc || !editorRef.current) return;
    editorRef.current.innerHTML = activeDoc.content || "";
  }, [activeDoc?.id]);

  async function createDocument() {
    try {
      const response = await fetch(`${API}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Untitled document",
          content: "",
          owner: USER
        })
      });

      if (!response.ok) throw new Error("Creation failed");

      const doc = await response.json();
      setDocuments(prev => [...prev, doc]);
      setActiveDoc(doc);
      setMessage("New document created");
    } catch {
      setMessage("Could not create document");
    }
  }

  async function renameDocument() {
    if (!activeDoc) return;

    const title = prompt("Enter document name:", activeDoc.title);
    if (!title?.trim()) return;

    try {
      const response = await fetch(`${API}/documents/${activeDoc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() })
      });

      if (!response.ok) throw new Error("Rename failed");

      const updated = await response.json();
      setActiveDoc(updated);
      setDocuments(prev =>
        prev.map(doc => doc.id === updated.id ? updated : doc)
      );
      setMessage("Document renamed");
    } catch {
      setMessage("Rename failed");
    }
  }

  async function saveContent() {
    if (!activeDoc || !editorRef.current) return;

    const content = editorRef.current.innerHTML;

    try {
      setMessage("Saving...");
      const response = await fetch(`${API}/documents/${activeDoc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });

      if (!response.ok) throw new Error("Save failed");

      const updated = await response.json();
      setActiveDoc(updated);
      setDocuments(prev =>
        prev.map(doc => doc.id === updated.id ? updated : doc)
      );
      setMessage("All changes saved");
    } catch {
      setMessage("Save failed");
    }
  }

  async function shareDocument() {
    if (!activeDoc || !shareEmail.trim()) return;

    try {
      const response = await fetch(
        `${API}/documents/${activeDoc.id}/share`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: shareEmail })
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setActiveDoc(data);
      setDocuments(prev =>
        prev.map(doc => doc.id === data.id ? data : doc)
      );
      setShareEmail("");
      setMessage("Access added successfully");
    } catch (error) {
      setMessage(error.message || "Sharing failed");
    }
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setMessage("Uploading...");
      const response = await fetch(`${API}/upload`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setDocuments(prev => [...prev, data]);
      setActiveDoc(data);
      setMessage("File imported successfully");
    } catch (error) {
      setMessage(error.message || "Upload failed");
    }

    event.target.value = "";
  }

  function format(command, value = null) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  }

  const visibleDocuments = documents.filter(doc =>
    doc.title.toLowerCase().includes(search.toLowerCase()) &&
    (doc.owner === USER || doc.sharedWith?.includes(USER))
  );

  const owned = visibleDocuments.filter(doc => doc.owner === USER);
  const shared = visibleDocuments.filter(doc => doc.owner !== USER);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">D</div>
          <span>DocSpace</span>
        </div>

        <button className="new-button" onClick={createDocument}>
          + New document
        </button>

        <label className="upload-button">
          ↑ Import TXT / MD
          <input
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            onChange={uploadFile}
            hidden
          />
        </label>

        <div className="sidebar-label">WORKSPACE</div>

        <div className="nav-item active">▤ All documents</div>

        <div className="sidebar-label">MY DOCUMENTS</div>

        {owned.map(doc => (
          <button
            key={doc.id}
            className={`document-link ${activeDoc?.id === doc.id ? "selected" : ""}`}
            onClick={() => setActiveDoc(doc)}
          >
            ▤ {doc.title}
          </button>
        ))}

        <div className="sidebar-label">SHARED WITH ME</div>

        {shared.map(doc => (
          <button
            key={doc.id}
            className="document-link"
            onClick={() => setActiveDoc(doc)}
          >
            ▤ {doc.title}
          </button>
        ))}

        <div className="profile">
          <div className="avatar">N</div>
          <div>
            <strong>Noor Khalid</strong>
            <small>{USER}</small>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{activeDoc?.title || "My documents"}</strong>
          </div>
          <div className="top-actions">
            <span className="save-status">{message}</span>
            {activeDoc && (
              <>
                <button className="secondary-button" onClick={renameDocument}>
                  Rename
                </button>
                <button
                  className="primary-button"
                  onClick={() => setShowShare(!showShare)}
                >
                  Share
                </button>
              </>
            )}
          </div>
        </header>

        {showShare && activeDoc && (
          <div className="share-panel">
            <strong>Share document</strong>
            <p>Enter another user's email address.</p>
            <div className="share-input">
              <input
                type="email"
                placeholder="colleague@example.com"
                value={shareEmail}
                onChange={e => setShareEmail(e.target.value)}
              />
              <button className="primary-button" onClick={shareDocument}>
                Grant access
              </button>
            </div>
            <small>
              Shared with: {activeDoc.sharedWith?.join(", ") || "Nobody yet"}
            </small>
          </div>
        )}

        {!activeDoc ? (
          <section className="dashboard">
            <div className="welcome">
              <span className="eyebrow">YOUR WORKSPACE</span>
              <h1>Good work starts here.</h1>
              <p>Create, organize and share your documents in one place.</p>
              <button className="primary-button" onClick={createDocument}>
                + Create a document
              </button>
            </div>

            <div className="document-heading">
              <h2>Your documents</h2>
              <input
                className="search-input"
                placeholder="Search documents..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <p>Loading documents...</p>
            ) : visibleDocuments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">▤</div>
                <h3>No documents yet</h3>
                <p>Create a new document or import a TXT/MD file.</p>
              </div>
            ) : (
              <div className="document-grid">
                {visibleDocuments.map(doc => (
                  <button
                    className="document-card"
                    key={doc.id}
                    onClick={() => setActiveDoc(doc)}
                  >
                    <div className="card-icon">▤</div>
                    <h3>{doc.title}</h3>
                    <p>
                      {doc.owner === USER ? "Owned by you" : `Shared by ${doc.owner}`}
                    </p>
                    <small>
                      {new Date(doc.updatedAt).toLocaleDateString()}
                    </small>
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="editor-page">
            <div className="editor-heading">
              <span className="eyebrow">DOCUMENT EDITOR</span>
              <h1>{activeDoc.title}</h1>
            </div>

            <div className="toolbar">
              <button onClick={() => format("bold")} title="Bold"><b>B</b></button>
              <button onClick={() => format("italic")} title="Italic"><i>I</i></button>
              <button onClick={() => format("underline")} title="Underline"><u>U</u></button>
              <span className="toolbar-divider"></span>
              <select
                defaultValue="p"
                onChange={e => format("formatBlock", e.target.value)}
                aria-label="Text style"
              >
                <option value="p">Normal text</option>
                <option value="h1">Heading 1</option>
                <option value="h2">Heading 2</option>
                <option value="h3">Heading 3</option>
              </select>
              <span className="toolbar-divider"></span>
              <button onClick={() => format("insertUnorderedList")} title="Bulleted list">• List</button>
              <button onClick={() => format("insertOrderedList")} title="Numbered list">1. List</button>
            </div>

            <div
              className="writing-page"
              ref={editorRef}
              contentEditable={activeDoc.owner === USER || activeDoc.sharedWith?.includes(USER)}
              suppressContentEditableWarning
              onInput={() => setMessage("Unsaved changes")}
              onBlur={saveContent}
              data-placeholder="Start writing your document..."
            ></div>

            <div className="editor-footer">
              <span>{message}</span>
              <button className="primary-button" onClick={saveContent}>
                Save document
              </button>
              <button className="secondary-button" onClick={() => setActiveDoc(null)}>
                Back to documents
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
