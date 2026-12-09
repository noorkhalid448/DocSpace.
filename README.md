# DocSpace – Collaborative Document Editor

DocSpace is a lightweight document editor built with React and Node.js. It allows users to create, edit, rename, import, and share documents through a simple interface.

## Features

- Create and rename documents.
- Edit document content.
- Rich-text formatting: bold, italic, underline, headings, and lists.
- Import TXT and Markdown files.
- Share documents by adding email addresses.
- View owned and shared documents.
- Save document data using a local JSON file.
- Search documents.

## Tech Stack

**Frontend**
- React
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- Multer
- CORS

**Testing**
- Node.js built-in test runner

## Project Structure

```text
docspace/
├── server/
│   ├── data/
│   ├── uploads/
│   ├── index.js
│   ├── validation.js
│   └── validation.test.js
├── src/
│   ├── App.jsx
│   ├── App.css
│   └── index.css
├── package.json
└── README.md
```

## Installation

Make sure Node.js is installed.

Install dependencies:

```bash
npm install
```

## Run the Application

Start the backend in one terminal:

```bash
node server/index.js
```

The backend runs at:

`http://localhost:5000`

Start the frontend in another terminal:

```bash
npm run dev
```

Open the local URL shown by Vite, usually:

`http://localhost:5173`

## Run Automated Tests

```bash
node --test server/validation.test.js
```

The validation test suite checks valid and invalid email addresses and document inputs.

## Data Storage

Documents are stored in:

`server/data/documents.json`

This is local file-based storage for the current project.

## Current Limitations

- File import currently supports TXT and Markdown files up to 2 MB.
- Sharing currently stores email addresses in a document's shared list. It does not implement secure authentication or enforce user permissions.
- Data is stored locally in a JSON file; this is not production-grade database storage.

## Future Improvements

- Add secure user authentication and authorization.
- Implement real-time collaborative editing.
- Add database integration.
- Support DOCX file imports.
- Improve deployment and production security.

## Project Status

DocSpace is a working development project. Features and limitations are documented honestly for assessment and review.