# DocSpace – Assessment Submission

## Project Overview

DocSpace is a lightweight document editor built with React and Node.js.

## Implemented Features

- Create and edit documents.
- Rename documents.
- Rich-text formatting.
- Import TXT and Markdown files.
- Add email addresses to a document's shared list.
- Save document data locally.
- Search and organize documents.

## Testing

Automated validation tests were run using:

`node --test server/validation.test.js`

**Results:** 4 tests passed, 0 failed.

Manual testing confirmed document creation, editing, importing, renaming, saving after refresh, and sharing-list persistence.

## Technology Stack

- React
- Vite
- JavaScript
- Node.js
- Express
- Multer
- CSS

## Project Links

**Source Code:** [Add GitHub repository URL]

**Live Application:** [Add deployed application URL]

**Walkthrough Video:** [Add 3–5 minute video URL]

## Documentation

- README.md
- ARCHITECTURE.md
- AI_WORKFLOW.md

## Known Limitations

- Sharing is currently a stored email list, not secure permission enforcement.
- Authentication is not implemented.
- Storage uses a local JSON file.
- DOCX import is not implemented.
- Real-time collaboration is not implemented.

## Future Improvements

- Secure authentication and authorization.
- Database integration.
- Real-time collaboration.
- DOCX import support.
- Production deployment.

## AI Disclosure

ChatGPT assisted with planning, coding guidance, debugging, testing guidance, and documentation. The application was run and manually tested during development.