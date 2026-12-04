# SUTRA — Algorithm Visualization & DSA Learning Platform

**Tagline:** Visualize Logic. Master Algorithms.  
**A Proud Product of AkashaVyom Labs**

SUTRA is a lightweight, interactive Data Structures and Algorithms learning platform built with React, TypeScript, Vite, Tailwind CSS, and a Python Flask + MongoDB Atlas backend. Algorithm execution and step-by-step snapshot generation run deterministically in the browser.

## Project Structure

```text
.
├── frontend/               # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── engine/         # Deterministic visualization engine & algorithms
│   │   ├── hooks/          # RequestAnimationFrame playback & keyboard controls
│   │   ├── components/     # ArrayVisualizer, PlaybackControls, CodeInspector, Navbar, Footer
│   │   ├── pages/          # Homepage, Workspace, Explore, Details, Compare, Roadmaps, Quizzes, etc.
│   │   └── context/        # Theme & User activity state
├── backend/                # Python Flask API + MongoDB Atlas + Firebase Auth RBAC
│   ├── app.py
│   ├── db.py
│   ├── requirements.txt
│   └── tests/
└── docs/                   # API & Deployment documentation
```

## Phase 1 Implemented Algorithms

- **Sorting:** Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort
- **Searching:** Linear Search, Binary Search

All 7 algorithms include deterministic step snapshots, reversible step navigation, custom input validation, 7-language line-highlighted code (`Pseudocode`, `Python`, `JavaScript`, `TypeScript`, `Java`, `C++`, `C`), and English + Telugu explanations.

## Local Installation

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```

## Running Tests

### Frontend (Vitest)

```bash
cd frontend
npx vitest run
```

### Backend (Pytest)

```bash
cd backend
pytest
```

## Production Build & Free-Tier Deployment

- **Frontend (Cloudflare Pages):**
  - Build command: `cd frontend && npm run build`
  - Output directory: `frontend/dist`
- **Backend (Render / Railway / Fly.io free tier):**
  - Start command: `gunicorn app:app`
  - Set `MONGODB_URI`, `ALLOWED_ORIGINS`, and `FIREBASE_CREDENTIALS_PATH` in environment variables.

