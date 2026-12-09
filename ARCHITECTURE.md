# DocSpace – Architecture Notes

## 1. Overview

DocSpace uses a simple client-server architecture.

- Frontend: React with Vite.
- Backend: Node.js with Express.
- Storage: Local JSON file.
- File uploads: Multer.

## 2. Frontend Architecture

The React application provides the user interface.

Main responsibilities:

- Display the document dashboard.
- Show owned and shared document lists.
- Create and rename documents.
- Edit document content.
- Provide rich-text formatting controls.
- Upload TXT and Markdown files.
- Send API requests to the backend.

The main frontend files are:

- `src/App.jsx`
- `src/App.css`
- `src/index.css`

## 3. Backend Architecture

The Express server handles document operations through REST API endpoints.

Main endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/documents` | Retrieve documents |
| POST | `/api/documents` | Create a document |
| PUT | `/api/documents/:id` | Update document |
| POST | `/api/documents/:id/share` | Add a shared email |
| POST | `/api/upload` | Import TXT or MD file |

## 4. Data Storage

Document data is stored in:

`server/data/documents.json`

The backend reads and writes this file to preserve document information between server restarts.

Uploaded files are temporarily handled in `server/uploads/`.

## 5. Document Flow

1. The user performs an action in the React interface.
2. React sends an HTTP request to the Express API.
3. Express validates the required input.
4. The backend updates the JSON data file.
5. The API returns the result.
6. React updates the interface.

## 6. Sharing Design

Each document stores an owner email and a `sharedWith` email list.

The current implementation records sharing information but does not provide secure authentication or enforce access permissions. This is a prototype implementation.

## 7. Error Handling

The backend checks required document fields, validates email input, checks document existence, and applies a 2 MB upload limit.

## 8. Current Limitations

- Local JSON storage is not suitable for production-scale concurrent access.
- Authentication and secure authorization are not implemented.
- Real-time simultaneous collaboration is not implemented.
- DOCX import is not currently supported.

## 9. Future Architecture Improvements

- Add a database such as PostgreSQL or MongoDB.
- Add secure authentication and authorization.
- Implement real-time collaboration.
- Add DOCX import support.
- Add production deployment and monitoring.