# DockMind AI – AI-Powered Document & Voice Knowledge Assistant

A full-stack **MERN** application implementing **Retrieval-Augmented Generation (RAG)** with **Groq LLM**, **MongoDB Atlas Vector Search**, **Cloudinary** document storage, and browser-native **Web Speech API (STT)** + **SpeechSynthesis API (TTS)**.

## Features
- **JWT Authentication**: User registration, login, protected routes, and user-isolated document/chat access.
- **Document Processing Pipeline**: Upload PDF, DOCX, and TXT files with Multer validation, Cloudinary raw storage, page-preserving text extraction (`pdf-parse`, `mammoth`), overlapping text chunking, and vector embedding generation.
- **Semantic Vector Search & Grounded RAG**: Queries MongoDB Atlas `$vectorSearch` scoped by `userId` and optional `documentIds`, passing retrieved context to Groq LLM (`openai/gpt-oss-120b`) with strict anti-hallucination and prompt-injection rules.
- **Source Citations & Conversation History**: Displays deduplicated source references (document name, page number, and excerpt) and persists multi-turn conversations in MongoDB.
- **Voice Assistant**: Browser-native Speech-to-Text (with editable transcription) and Text-to-Speech (play, pause, resume, stop, voice/language selection, and playback speed control).
- **Modern UI**: Built with React 19, Vite, Redux Toolkit, and Tailwind CSS (navy blue, light blue, and white theme).

---

## Tech Stack
- **Frontend**: React.js (Vite), Redux Toolkit, React Router DOM, Axios, Tailwind CSS, Lucide React, React Toastify
- **Backend**: Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Multer, Cloudinary, Groq SDK
- **AI & Vector Search**: Groq Chat Completions API, Provider-Agnostic Embedding Service (`gemini`, `huggingface`, `openai`, `voyage`), MongoDB Atlas Vector Search

---

## Project Structure
```text
├── backend/
│   └── src/
│       ├── config/         # MongoDB, Groq, and Cloudinary setup
│       ├── controllers/    # Auth, Document, and Chat controllers
│       ├── middleware/     # JWT auth, Multer upload, error handler
│       ├── models/         # User, Document, DocumentChunk, Conversation
│       ├── routes/         # Express API routes
│       └── services/       # AI (LLM & Embeddings) and RAG pipeline
└── frontend/
    └── src/
        ├── api/            # Axios client & API modules
        ├── app/            # Redux store
        ├── components/     # Reusable UI & modals
        ├── features/       # Redux slices (auth, documents, chat, voice)
        ├── hooks/          # useSpeechToText & useTextToSpeech
        ├── layouts/        # AuthLayout & DashboardLayout
        └── pages/          # Dashboard, Documents, Assistant, ChatHistory, Settings
```

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/H123emt/DocMind-AI.git
cd DocMind-AI
```

### 2. Configure Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your credentials:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
EMBEDDING_PROVIDER=gemini
EMBEDDING_API_KEY=your_embedding_api_key
EMBEDDING_MODEL=gemini-embedding-001
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:5173
MAX_FILE_SIZE_MB=10
```

### 3. Configure Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 4. MongoDB Atlas Vector Search Index
In MongoDB Atlas, create a Vector Search Index named **`vector_index`** on the `documentchunks` collection:
```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 3072,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "userId"
    },
    {
      "type": "filter",
      "path": "documentId"
    }
  ]
}
```
> Adjust `numDimensions` if you use a different embedding model (`3072` for `gemini-embedding-001`, `384` for `BAAI/bge-small-en-v1.5`, `1536` for `text-embedding-3-small`).

### 5. Run Locally
```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in Chrome or Edge.
