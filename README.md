# BriefReady

### Turn unclear client requests into clear project briefs.

**BriefReady** is an AI-powered web application designed to help freelancers understand client requirements before starting a project.

Clients often describe their ideas through informal messages or documents. Important details can be vague, incomplete or missing. BriefReady analyses these requests, identifies uncertainties and helps turn them into a structured, editable project brief.

**Live Demo:** https://briefready1-sigma.vercel.app  
**Source Code:** https://github.com/hhimanshibhargava-spec/BriefReady

---

## What does BriefReady do?

Users can submit a client request and supporting files for analysis. BriefReady organises the extracted requirements into three categories:

- **Confirmed:** Requirements supported by evidence in the original request.
- **Unclear:** Requirements that need further clarification.
- **Missing:** Important project details that have not been provided.

It then helps users prepare clarification questions and a structured project brief.

## Key Features

- **AI-powered requirement analysis:** Analyses client requests using the Google Gemini API.
- **Evidence-based verification:** Checks whether quoted evidence appears in the original source.
- **Three-state classification:** Separates confirmed, unclear and missing information.
- **Clarification questions:** Highlights details that should be discussed with the client.
- **Project brief generation:** Creates a structured brief from the analysis.
- **Deliverables checklist:** Builds a checklist from confirmed requirements.
- **Editable results:** Allows users to review and modify generated content.
- **Source highlighting:** Helps users trace evidence back to the original request.
- **Project history:** Saves analysis history locally in the browser.

## How It Works

1. Submit a client request and supported attachments.
2. The frontend sends the request to the backend API.
3. The backend processes the input and requests analysis from Gemini.
4. The response is validated using Zod.
5. The evidence verification logic checks supporting phrases against the original request.
6. The results are displayed in the workspace for the user to review and edit.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend interface |
| Vite 8 | Development and build tooling |
| JavaScript | Application logic |
| Custom CSS | Styling and responsive UI |
| Google Gemini API | AI-powered analysis |
| Node.js / Vercel Functions | Server-side API handling |
| Zod | Data validation |
| unpdf | PDF text extraction |
| IndexedDB | Local project history |
| Git & GitHub | Version control |
| Vercel | Deployment |

**Styling note:** BriefReady uses custom CSS rather than Tailwind CSS.

## Project Architecture

```text
User
 |
 v
React + Vite Frontend
 |
 v
Vercel Serverless API
 |
 +--> Input validation
 |
 +--> PDF text extraction (unpdf)
 |
 +--> Gemini API analysis
 |
 +--> Response validation (Zod)
 |
 +--> Evidence verification
 |
 v
Structured Analysis
 |
 v
BriefReady Workspace
 |
 +--> Confirmed / Unclear / Missing
 +--> Clarification Questions
 +--> Project Brief
 +--> Deliverables Checklist
 |
 v
Local Project History (IndexedDB)
```

## Running Locally

### Prerequisites

- Node.js and npm
- Google Gemini API key
- Git

### Installation

```bash
git clone https://github.com/hhimanshibhargava-spec/BriefReady.git

cd BriefReady

npm install
```

Create a `.env` file in the project root and configure your API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Keep the API key private. Do not commit your `.env` file to GitHub.

### Start the development server

```bash
npm run dev
```

### Build the project

```bash
npm run build
```

**Note:** The frontend development server and deployed serverless API may have different local-running requirements. Follow the project's Vercel API setup when testing backend functionality locally.

## Privacy and Limitations

- Client requests submitted for analysis are sent to Google's Gemini API.
- Avoid uploading confidential or sensitive client information.
- Project history is stored locally in the browser using IndexedDB.
- Local browser storage is not a substitute for encrypted or secure cloud storage.
- Evidence verification checks whether quoted text appears in the source; it does not guarantee that the AI's interpretation is semantically correct.
- AI-generated results should always be reviewed by the user.
- The rate limiter operates in memory per serverless instance and is not a global rate limit.

## Future Possibilities

The following are ideas for future development, not features currently implemented:

1. **Multilingual Communication:** Support for Hindi, English, Hinglish and other languages.
2. **Scope Change Detection:** Compare approved briefs with later client requests to identify additions, modifications and removals.
3. **Developer-Ready Project Breakdown:** Turn approved briefs into tasks, milestones, dependencies and acceptance criteria.

## Development and Contribution

BriefReady was developed as an individual project by **Himanshi Bhargava**.

The development process involved AI-assisted planning, implementation, debugging and testing, alongside independent product decisions, UI/UX refinement, integration and deployment work.

Development support tools included Google Antigravity and ChatGPT. Google Gemini API is the AI service integrated into the application itself.

---

**BriefReady — Make expectations clear before work begins.**
