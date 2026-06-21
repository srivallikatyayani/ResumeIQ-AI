# ResumeIQ AI: Enterprise-Grade Resume Audit & Recruiter Analytics Platform

[![Node.js](https://img.shields.io/badge/Next.js-15.0-black?logo=next.js&style=flat-square)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi&style=flat-square)](https://fastapi.tiangolo.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-red?style=flat-square)](https://www.sqlalchemy.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

ResumeIQ AI is an advanced dual-faceted platform designed for both engineering candidates and technical recruiters. It moves beyond standard keyword-matching ATS parsers by executing deep semantic audits against FAANG and tier-1 startup software engineering hiring standards.

Developed with a production-grade tech stack, ResumeIQ AI analyzes resume text, evaluates project complexity, inspects GitHub repositories and LeetCode solve-metrics, and provides a custom ex-Google hiring committee-style evaluation alongside a 90-day learning roadmap and interactive AI mentor.

---

## 1. Project Overview

ResumeIQ AI offers two distinct modules:
1. **Candidate Audit Suite**: Allows developers to upload their resumes (`.pdf`, `.docx`), view sub-category performance rankings (Backend, Cloud, DSA, Databases), receive Google-readiness metrics, see impact rewrites using the Google XYZ formula, and converse with an AI career mentor in a state-preserved chat interface.
2. **Recruiter Telemetry Dashboard**: Provides engineering recruitment teams with aggregate metrics regarding cohort performance, including score distribution bins, most frequently missing tech-stack keywords, and recurring candidate profile weaknesses to accelerate target pipeline auditing.

---

## 2. Problem Statement

Modern software engineering recruiting is broken on both sides of the hiring table:
* **For Candidates**: Standard resume tools check for simple layout parameters but fail to evaluate the *engineering substance*. Software engineering resumes are frequently rejected because they are passive, lack quantifiable metrics, omit critical cloud/distributed systems context, and fail to satisfy ex-Google/FAANG hiring committee criteria.
* **For Recruiters**: Traditional Applicant Tracking Systems (ATS) sort resumes based on dry keyword matches, missing developers with excellent public contributions (GitHub/LeetCode) who might have sub-optimal document wording. Recruiters have no unified, data-driven telemetry to view aggregated talent pool skills and weaknesses.

---

## 3. Features

* 🚀 **Multi-Format Parsing Engine**: Extracts text accurately from complex PDF tables and multi-column DOCX structures without structural data loss.
* 🤖 **Dual-LLM & Smart Heuristic Core**: Integrates with Google Gemini (`gemini-1.5-flash`) and OpenAI (`gpt-4o-mini`) using schema-enforced JSON structures. Automatically falls back to a smart regex-based local analyzer if API limits or credentials are not configured.
* 📊 **Interactive Skill Assessment**: Generates responsive data visualizations of candidate strengths (Frontend, Backend, Databases, Cloud, Machine Learning, DSA) using interactive charts.
* 📐 **Google/FAANG Readiness Auditing**: Scores experience descriptions against rigorous system architecture, scale, complexity, and algorithmic efficiency benchmarks.
* ✍️ **Google-Style XYZ Bullet Rewriting**: Automatically reframes passive descriptions (e.g., *"Responsible for maintaining backend APIs"*) into high-impact metrics (e.g., *"Architected 15+ REST endpoints handling 10k+ daily requests, reducing page latency by 35% via Redis caching"*).
* 📅 **Actionable Career Roadmaps**: Lays out a structured, step-by-step 30, 60, and 90-day preparation schedule targeting the candidate’s direct technical gaps.
* 💬 **Context-Aware AI Mentor**: A chat interface loaded with historic SDE hiring logs, allowing candidate interaction to discuss study strategies and bullet-point optimization.
* 🔗 **External Platform Scrapers**: Live audits of public developer accounts (GitHub repositories, star count, language mix; LeetCode solve counts and difficulty spreads) to capture an developer's complete coding persona.
* 📈 **Recruiter Analytics Portal**: Cohort score statistics, telemetry logs, aggregate cohort weaknesses, and search filters for administrative accounts.

---

## 4. Tech Stack

### Frontend
* **Core Framework**: Next.js 15 (App Router) + React 19 + TypeScript
* **Styling & UI**: TailwindCSS + PostCSS + Glassmorphism UI tokens
* **Animations**: Framer Motion (micro-interactions & page transitions)
* **Visualization**: Recharts (interactive radar and bar charts)
* **Icons**: Lucide React

### Backend
* **Core Engine**: FastAPI (Python 3.11)
* **ORM & Database**: SQLAlchemy with SQLite (Local Development) & PostgreSQL (Production)
* **Authentication**: Clerk JSON Web Tokens (JWT) with mock fallback for local sandboxes
* **Parsing Utilities**: PyPDF & python-docx
* **External Scrapers**: HTTPX (Asynchronous networking client)
* **AI Orchestration**: Google Generative AI SDK, OpenAI client, and fallback Regex Heuristics

---

## 5. System Architecture

```mermaid
graph TD
    %% Frontend Layer
    subgraph Frontend [Next.js Client]
        A[Landing Page / Upload UI] -->|PDF/DOCX Upload| B[Dashboard Visualizations]
        B --> C[AI Chat Mentor UI]
        B --> D[GitHub/LeetCode Audit Page]
        E[Recruiter Admin Panel] -->|Telemetry Views| B
    end

    %% Auth & Middleware
    F[Clerk Identity Provider] -.->|JWT Bearer Token| G[FastAPI Gateway]
    
    %% Backend Layer
    subgraph Backend [FastAPI Application]
        G --> H[API Router /v1]
        H -->|deps.py| I[Auth Validator / Mock Fallback]
        
        subgraph Services [Business Logic Services]
            J[ResumeParser]
            K[StorageService]
            L[AIService]
            M[ProfileScraperService]
        end
        
        H --> J
        H --> K
        H --> L
        H --> M
    end
    
    %% Storage & AI Engines
    L -->|Gemini SDK| N[Google Gemini 1.5 Flash]
    L -->|OpenAI Client| O[GPT-4o-Mini]
    L -->|Local Engine| P[Heuristic Regex Fallback]
    
    K -->|File Stream| Q[(Local Storage / Supabase Bucket)]
    
    %% Database Layer
    I --> R[(SQLAlchemy ORM)]
    R -->|Dev| S[(SQLite DB - resume_iq.db)]
    R -->|Prod| T[(PostgreSQL DB)]
    
    style Frontend fill:#121214,stroke:#06b6d4,stroke-width:2px,color:#fff
    style Backend fill:#18181b,stroke:#8b5cf6,stroke-width:2px,color:#fff
    style Services fill:#27272a,stroke:#a1a1aa,stroke-width:1px,color:#fff
```

---

## 6. Folder Structure

```text
AI-RESUME/
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py
│       ├── api/
│       │   ├── deps.py               # Auth checking & mock developer setup
│       │   ├── router.py             # Central api routers mapping
│       │   └── v1/
│       │       ├── admin.py          # Recruiter analytics metrics aggregator
│       │       ├── chat.py           # Dialogue mentor threads
│       │       ├── integrations.py   # GitHub/LeetCode scraping hooks
│       │       └── resume.py         # File ingestion & AI coordinator
│       ├── core/
│       │   ├── config.py             # Settings configurations & env bindings
│       │   └── database.py           # Database connection setup
│       ├── models/
│       │   └── models.py             # SQLAlchemy models (User, Resume, ProfileAnalysis, ChatMessage)
│       ├── schemas/
│       │   └── schemas.py            # Pydantic schemas (validations & API contracts)
│       └── services/
│           ├── ai_service.py         # LLM pipeline controllers (Gemini/OpenAI/Local)
│           ├── parser.py             # Text extraction helpers
│           ├── scrapers.py           # Third-party profile query engines
│           └── storage.py            # Multi-channel storage layer (Local/Supabase)
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   └── src/
│       ├── app/
│       │   ├── page.tsx              # Modern landing interface
│       │   ├── layout.tsx            # Global layout with responsive Glow background
│       │   ├── dashboard/            # Candidate scoring, roadmap, & rewrites UI
│       │   ├── resumes/              # Detail view of individual candidate audits
│       │   ├── integrations/         # GitHub & LeetCode analytics submission UI
│       │   └── admin/                # Recruiter analytics dashboard page
│       ├── components/               # Reusable UI widgets (Charts, Uploaders, Sidebar)
│       ├── lib/                      # Axios API clients & state maps
│       └── styles/
│           └── globals.css           # Tailwind base classes, scrollbars, & animations
├── docker-compose.yml                # Docker orchestrations (PostgreSQL + API + Next.js)
├── resume_iq.db                      # Local development SQLite file
└── .env                              # System secrets configuration
```

---

## 7. Installation Guide

### Prerequisites
* Python 3.11+
* Node.js 18+ & npm
* *Optional*: Docker & Docker Desktop (for Postgres database container)

### Setup Configurations
1. Clone the repository and navigate to the project folder:
   ```bash
   git clone https://github.com/srivallikatyayani/ResumeIQ-AI.git
   cd ResumeIQ-AI
   ```
2. Create and configure your `.env` file at the root:
   ```bash
   cp .env.example .env
   ```
   Modify `.env` to include your API keys:
   ```env
   DATABASE_URL=sqlite:///./resume_iq.db
   USE_SQLITE_FALLBACK=true

   # Add keys to unlock the advanced LLM evaluation pipeline (otherwise uses heuristic fallbacks)
   GEMINI_API_KEY=your_gemini_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here

   # Set these if integrating with Clerk authentication in production
   CLERK_SECRET_KEY=your_clerk_secret_key
   CLERK_FRONTEND_API=your_clerk_frontend_api
   ```

---

### Local Development Setup

#### 1. Backend API Server
1. Navigate to the backend directory and set up a virtual environment:
   ```bash
   cd backend
   python -m venv .venv
   ```
2. Activate the virtual environment:
   * **Windows (PowerShell)**: `.venv\Scripts\Activate.ps1`
   * **macOS/Linux**: `source .venv/bin/activate`
3. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI development server:
   ```bash
   python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
   ```
   *The Swagger API documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).*

#### 2. Frontend Next.js Client
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js local development server:
   ```bash
   npm run dev
   ```
   *The web client will boot on [http://localhost:3000](http://localhost:3000).*

---

### Docker Compose Setup (Production Ready)
To build and run all services (PostgreSQL Database, FastAPI Backend, and Next.js Frontend) in unified containers:
```bash
docker compose up --build -d
```
* The Next.js client runs on [http://localhost:3000](http://localhost:3000)
* The FastAPI server runs on [http://localhost:8000](http://localhost:8000)
* The PostgreSQL database exposes port `5432`

---

## 8. API Endpoints

All core REST endpoints are version-controlled and documented below. Default base route prefix is `/api/v1`.

### 📄 Resume Endpoints
| HTTP Method | Route | Description | Headers / Auth |
| :--- | :--- | :--- | :--- |
| **POST** | `/resume/upload` | Ingests `.pdf`/`.docx` file, parses text, saves to database, and initiates AI audit. | Bearer JWT (Optional for Sandbox) |
| **GET** | `/resume` | Lists all analyzed resumes submitted by the authenticated user. | Bearer JWT |
| **GET** | `/resume/{resume_id}` | Retrieves full structural JSON payload (ATS scores, skill charts, XYZ rewrites, roadmaps). | Bearer JWT |
| **DELETE** | `/resume/{resume_id}` | Deletes the target audit entry and clears database registers. | Bearer JWT |
| **GET** | `/resume/download/{filename}` | Streams the uploaded raw file for local download. | Public Access |

### 💬 Chat Mentor Endpoints
| HTTP Method | Route | Description | Headers / Auth |
| :--- | :--- | :--- | :--- |
| **POST** | `/chat` | Submits user message, processes context against the resume details, and returns AI Mentor response. | Bearer JWT |
| **GET** | `/chat/history/{resume_id}`| Returns chronological chat dialogue logs for a given resume thread context. | Bearer JWT |

### 🔗 Third-Party Integrations
| HTTP Method | Route | Description | Headers / Auth |
| :--- | :--- | :--- | :--- |
| **POST** | `/integrations/analyze` | Scrapes public profiles on GitHub or LeetCode to calculate SDE rankings. | Bearer JWT |
| **GET** | `/integrations` | Lists all platform analyses associated with the candidate's account. | Bearer JWT |

### 📈 Recruiter Admin Telemetry
| HTTP Method | Route | Description | Headers / Auth |
| :--- | :--- | :--- | :--- |
| **GET** | `/admin/dashboard` | Aggregates global system statistics (cohort sizes, average scores, missing skills, weakness freqs). | Bearer JWT (Admin Role Required) |

---

## 9. Screenshots Section

Here is a visual map of the ResumeIQ AI portal interfaces:

### Candidate Landing Page
> A premium dark-themed interface built using custom CSS glassmorphism, glowing layout grids, and interactive animated cards highlighting features.
*(Placeholder: `c:\Users\thesp\OneDrive\Documents\AI RESUME\artifacts\landing.png`)*

### Student Performance Dashboard
> Visual representation of the resume score, radar maps displaying skill sectors (Frontend, Cloud, DSA), Google-readiness recommendations, and side-by-side metric comparisons.
*(Placeholder: `c:\Users\thesp\OneDrive\Documents\AI RESUME\artifacts\dashboard.png`)*

### Interactive Recruiter AI Chat Coach
> Dynamic chat terminal where candidates receive specialized interview advice, algorithmic hints, and live resume formatting answers from the AI.
*(Placeholder: `c:\Users\thesp\OneDrive\Documents\AI RESUME\artifacts\chat.png`)*

### Admin Telemetry Portal
> Visual charts depicting score frequencies, top five missing languages across candidates, and summary stats to speed up recruitment audits.
*(Placeholder: `c:\Users\thesp\OneDrive\Documents\AI RESUME\artifacts\admin.png`)*

---

## 10. Future Improvements

To transition this platform into a production enterprise application, the following milestones are scheduled:
1. **GitHub Repository Code Auditer**: Allow users to connect their active repositories directly. The system will retrieve the project files and run code audits to verify system design complexity, formatting, and unit testing coverage automatically.
2. **Interactive Audio Mock Interview Loops**: Incorporate real-time Text-to-Speech (TTS) and Speech-to-Text (STT) capabilities into the AI Coach to simulate mock phone calls and live technical screenings.
3. **Automated Skill Path Assessments**: Inject brief interactive coding assignments matching the missing categories in the candidate’s 30/60/90-day roadmaps, providing auto-graded feedback.
4. **Tailored Job Matching Pipelines**: Match candidates directly with open roles at startups and partner companies using cosine-similarity indexing on resume features.
