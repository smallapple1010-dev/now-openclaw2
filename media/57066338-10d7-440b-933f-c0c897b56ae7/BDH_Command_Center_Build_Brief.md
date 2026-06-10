# BDH Command Center — Product Build Brief

**Document Type:** UI/UX Build Brief + Information Architecture  
**Product:** BDH Command Center Dashboard  
**Version:** v3.0  
**Client:** BDH Collective Inc.  
**Classification:** Confidential / Internal Use Only  
**Audience:** Taskade Genesis, Frontend Developer, Technical Operators  

---

## 1. Product Overview

### What We Are Building

The **BDH Command Center** is a single-page web application built inside Taskade Genesis. It serves as the central operational interface for BDH Collective — a multi-brand creative and consulting company — to control, monitor, and configure a self-hosted AI agent system called **OpenClaw**, running on a private VPS.

The dashboard is the daily command interface for the business owner and delegated operators. It is **not** a marketing site, a step-by-step guide, or a documentation viewer. It is a **functional operations control panel** — similar in behaviour to a SaaS admin product like Linear, Vercel, or Retool.

### The Product in One Sentence

> A bilingual, real-time AI operations dashboard that lets the owner talk to 5 specialized AI agents, monitor their activity, and configure the entire backend — all from a single, persistent interface.

### Technology Context

| Layer | Technology |
|---|---|
| Frontend Host | Taskade Genesis (app builder) |
| Backend AI System | OpenClaw (self-hosted, private VPS) |
| Backend URL | `https://[RANDOMIZED_SUBDOMAIN].bcall.dev:8443` |
| Connection Protocol | WebSocket (`wss://`) + REST (`https://`) |
| Authentication | Gateway token (POST to `/login`) + Admin Bearer token |
| Memory Layer | Zep (graph/vector memory, port 8000) |
| Automation Layer | n8n (workflow engine, port 5678) |
| Local AI Models | Ollama (4 resident models, port 11434) |
| Agent Logging | Taskade API (each agent has its own Taskade project) |
| Design Language | Dark navy sidebar + white/light gray content area |
| Languages | English + French (bilingual toggle) |

---

## 2. The 5 AI Agents

These agents are the core actors in the system. Every feature in the dashboard must be designed with these five identities in mind.

| Agent | Color | Local Model | Primary Responsibility |
|---|---|---|---|
| **CREATE** | Coral `#D85A30` | llama3.2:3b | Content creation, copywriting, voiceovers, bilingual generation |
| **PUBLISH** | Teal `#1D9E75` | llama3.2:3b | Social media scheduling, WordPress posting, Radaar queuing |
| **OPERATE** | Blue `#185FA5` | qwen2.5:3b | CRM management (Fusebase), lead tagging, Taskade task writes |
| **MONITOR** | Amber `#BA7517` | deepseek-r1:1.5b | Analytics, financial tracking, Google Workspace, OneDrive |
| **BUILD** | Purple `#534AB7` | qwen2.5:3b | VPS commands, GitHub, n8n workflows, technical scripts |

A 6th orchestrating agent (the **Main Orchestrator**) uses `smollm2:1.7b` for intent triage and routes requests to the correct specialist above. It does not have a visible dedicated card in the UI but is active behind all interactions.

---

## 3. Information Architecture (IA)

### 3.1 Top-Level Structure

The app has **one persistent layout** — a fixed left sidebar and a main content area. There is no routing between separate pages. All navigation is handled by switching the main content panel.

```
BDH Command Center App
│
├── [AUTH GATE] — Full-screen login overlay on first load
│    └── Single token input field + Connect button
│
├── [PERSISTENT CHROME]
│    ├── Left Sidebar Navigation (always visible)
│    │    ├── Logo: BDH Collective (top)
│    │    ├── Nav Item: Command (chat icon)
│    │    ├── Nav Item: Activity (grid icon)
│    │    ├── Nav Item: Admin (settings icon)
│    │    └── Footer: Connection status dot + EN/FR language toggle
│    │
│    └── Top Bar (always visible)
│         ├── Current panel name (left)
│         ├── Notification bell (center-right)
│         ├── Dark mode toggle (center-right)
│         └── User avatar circle (far right)
│
├── PANEL 1: Command  ← Default panel on load
├── PANEL 2: Activity
└── PANEL 3: Admin
     ├── Tab 1: Agent Settings
     ├── Tab 2: Documents
     ├── Tab 3: File Browser
     ├── Tab 4: Memory
     └── Tab 5: Credentials
```

### 3.2 Detailed IA — Panel 1: Command

```
Command Panel
│
├── Status Bar (top of chat)
│    └── Connection status: ● Connected / ● Reconnecting / ● Offline (green/yellow/red)
│
├── Session History (collapsible left sub-panel)
│    └── Past conversation sessions listed by date (most recent first)
│
├── Chat Thread (main area — full height, scrollable)
│    ├── User messages → right-aligned, blue bubble (#185FA5)
│    ├── Agent responses → left-aligned, white card
│    │    └── Agent name label (e.g. "CREATE", "PUBLISH") top-left of each card
│    ├── Typing indicator → three animated dots while awaiting response
│    └── Voice registration card → special UI triggered by audio file + "voice"/"clone" keyword
│
└── Input Bar (pinned to bottom)
     ├── Text input field
     ├── File attachment button (accepts: PDF, DOC, DOCX, TXT, MD, MP3, WAV, M4A)
     ├── File preview chip (shown above input when file attached)
     └── Send button
```

### 3.3 Detailed IA — Panel 2: Activity

```
Activity Panel
│
├── Global "All Activity" Feed (top of panel)
│    └── 20 most recent actions across all agents, chronological, timestamped
│
├── Agent Card Grid (2 columns wide / 1 column narrow — responsive)
│    ├── Card: CREATE
│    ├── Card: PUBLISH
│    ├── Card: OPERATE
│    ├── Card: MONITOR
│    └── Card: BUILD
│
│    [Each Agent Card contains:]
│    ├── Header: Agent name + colored accent + status dot (green/yellow/red)
│    ├── Last Action: Most recent task description + timestamp + status badge
│    ├── API Call Log (expandable): Last 10 calls — tool name, action, success/fail badge
│    ├── "View all logs" link → opens full log view
│    └── Refresh button (manual) + auto-refresh every 60 seconds
│
└── [Data Source: Taskade API — one project per agent]
     ├── GET https://www.taskade.com/api/v1/projects/[CREATE_PROJECT_ID]/tasks
     ├── GET https://www.taskade.com/api/v1/projects/[PUBLISH_PROJECT_ID]/tasks
     ├── GET https://www.taskade.com/api/v1/projects/[OPERATE_PROJECT_ID]/tasks
     ├── GET https://www.taskade.com/api/v1/projects/[MONITOR_PROJECT_ID]/tasks
     └── GET https://www.taskade.com/api/v1/projects/[BUILD_PROJECT_ID]/tasks
```

### 3.4 Detailed IA — Panel 3: Admin

```
Admin Panel
│
├── Horizontal Tab Bar (5 tabs)
│
├── TAB 1: Agent Settings
│    └── 5 collapsible accordions (one per agent)
│         ├── System Prompt textarea (pre-filled from API, large, editable)
│         ├── Character count display
│         ├── Save button → PUT /api/agents/[agent-name]/prompt
│         └── Reset to Default button
│
├── TAB 2: Documents
│    └── 5 sections (one per agent)
│         ├── Drag-and-drop upload zone (PDF, DOC, DOCX, TXT, MD — max 20MB)
│         ├── Upload progress bar
│         └── File list: filename | size | upload date | delete button
│
├── TAB 3: File Browser
│    ├── Left panel: Folder tree (uploads/ | memory/ | logs/ | services/)
│    ├── Right panel: File list (name | size | modified date | download | delete)
│    ├── Confirmation dialog before any delete action
│    └── Total storage used (footer)
│
├── TAB 4: Memory
│    ├── Search bar (filter by key name or content)
│    ├── Category filter dropdown
│    │    └── Categories: Voice IDs | Brand Rules | Client Notes | SOPs | Tool Configs | Learned Patterns
│    ├── Memory entry cards (masonry grid)
│    │    ├── Category badge
│    │    ├── Key name (bold)
│    │    ├── Value text (truncated to 3 lines + expand button)
│    │    ├── Created date + last modified date
│    │    ├── Edit button (inline editor)
│    │    └── Delete button (with confirmation)
│    └── "New entry" button → modal (category + key name + value fields)
│
└── TAB 5: Credentials
     ├── API key table: Service Name | Agent | Status | Last Tested | Actions
     │    ├── Status badge: green "Configured" or red "Missing"
     │    ├── Values always masked (show last 4 characters only)
     │    ├── Update Key button → password modal
     │    └── Test Connection button → calls /api/credentials/[service]/test
     └── Pre-populated services (12 total):
          fish-audio (CREATE) | wordpress (PUBLISH) | radaar (PUBLISH) |
          genpage (PUBLISH) | manychat (PUBLISH) | taskade (OPERATE) |
          fusebase (OPERATE) | google-workspace (OPERATE/MONITOR) |
          onedrive (MONITOR) | obsidian (MONITOR/OPERATE) |
          github (BUILD) | n8n (BUILD)
```

---

## 4. User Flows

### 4.1 First-Time Authentication Flow

```
User opens the app
       │
       ▼
Full-screen login overlay appears
(token input field + Connect button)
       │
       ▼
User enters gateway token → clicks Connect
       │
       ├──[FAIL]──► Error message shown on overlay: "Authentication failed. Check your token."
       │             User retries. Overlay remains.
       │
       └──[SUCCESS]──► Token stored in localStorage
                        │
                        ▼
                    WebSocket connection established
                        │
                        ▼
                    Overlay dismissed — Command panel loads
                        │
                        ▼
                    Connection status dot turns green
```

### 4.2 Returning User Flow (Token Already Stored)

```
User opens the app
       │
       ▼
App reads token from localStorage
       │
       ▼
Silent POST to /login with stored token
       │
       ├──[FAIL]──► Login overlay shown again (token expired or revoked)
       │
       └──[SUCCESS]──► WebSocket established → Command panel loads immediately
                        No login screen shown
```

### 4.3 Daily Command Flow (Owner Sends a Task)

```
Owner types request in Command panel input bar
(e.g. "Write 5 social posts about BDH Workshops for next week")
       │
       ▼
WebSocket sends: { type: 'chat.send', sessionKey: 'main', content: userInput }
       │
       ▼
Typing indicator (three animated dots) appears in chat thread
       │
       ▼
Main Orchestrator (smollm2:1.7b) receives request
→ routes to CREATE agent (content) and PUBLISH agent (scheduling)
       │
       ▼
Agent name label "CREATE" appears on response card
Streaming delta tokens appear in real-time as text arrives
       │
       ▼
Final message rendered as white card with full agent response
       │
       ▼
CREATE agent writes log entry → BDH CREATE Logs Taskade project
PUBLISH agent schedules in Radaar → writes log entry → BDH PUBLISH Logs Taskade project
       │
       ▼
Activity panel auto-refreshes (60s cycle) → cards update with new log entries
```

### 4.4 File Attachment + Voice Registration Flow

```
Owner clicks file attach button in Command input bar
       │
       ▼
File picker opens — selects MP3 audio file
       │
       ▼
File preview chip appears above input: "voice-sample.mp3"
Owner types: "Save this as Lucas FR voice"
       │
       ▼
App detects: audio file + keyword "voice" → triggers Voice Registration path
       │
       ▼
Special card appears in chat:
"Voice registration detected. File: voice-sample.mp3. Name: Lucas FR voice.
Sending to Fish Audio for cloning..."
       │
       ▼
Orchestrator calls Fish Audio API via CREATE agent
Voice ID returned and stored in Zep memory under category: voice_ids
       │
       ▼
Success card shown in chat:
"Voice cloned successfully. Saved as: Lucas FR voice.
Available for all future voiceover requests."
```

### 4.5 Agent Configuration Flow (Admin → Agent Settings)

```
Owner clicks Admin in left sidebar
       │
       ▼
Admin panel opens on last active tab (default: Agent Settings)
       │
       ▼
5 accordion sections load — each fetches current system prompt
GET /api/agents/[agent-name]/prompt (Authorization: Bearer [ADMIN_TOKEN])
       │
       ▼
Owner expands CREATE accordion → edits system prompt text
Character count updates in real-time
       │
       ▼
Owner clicks Save
PUT /api/agents/create/prompt { prompt: newText }
       │
       ├──[FAIL]──► Error toast: "Failed to save. Check API connection."
       │
       └──[SUCCESS]──► Success toast: "CREATE agent prompt updated."
                        Textarea reflects saved state
```

### 4.6 Credential Update Flow (Admin → Credentials)

```
Owner clicks Credentials tab in Admin panel
       │
       ▼
Table loads — fetches all credential statuses
GET /api/credentials (Authorization: Bearer [ADMIN_TOKEN])
       │
       ▼
Table shows 12 services with masked values (last 4 chars only)
Red badge on any service with status "Missing"
       │
       ▼
Owner clicks "Update key" on a row (e.g. radaar)
       │
       ▼
Modal opens with password-type input field
Owner pastes new API key → clicks Save
PUT /api/credentials/radaar { key: newKey }
       │
       ▼
Owner clicks "Test connection"
GET /api/credentials/radaar/test
       │
       ├──[FAIL]──► Inline result: "❌ Connection failed: Invalid key"
       └──[SUCCESS]──► Inline result: "✅ Connection verified"
                        Status badge updates to green "Configured"
```

### 4.7 Disconnection Recovery Flow

```
WebSocket connection drops (network interruption / VPS restart)
       │
       ▼
Connection status dot turns yellow: "Reconnecting..."
       │
       ▼
App automatically attempts reconnection every 5 seconds
       │
       ├──[Reconnected]──► Dot turns green: "Connected"
       │                    Chat thread remains intact
       │
       └──[Still failing after 30s]──► Dot turns red: "Offline"
                                        Notification bell badge appears
                                        Owner manually clicks reconnect or refreshes
```

---

## 5. Visual Design Specification

### 5.1 Layout

| Zone | Specification |
|---|---|
| Sidebar | Fixed left, dark navy `#0C1A2E`, white icons and labels, 240px wide on desktop |
| Sidebar (mobile) | Collapses to icon-only (no labels) below 768px width |
| Top Bar | Fixed top, white/light gray, 56px height |
| Content Area | Remaining space, light gray background `#F4F5F7` |
| Admin tabs (mobile) | Collapse to a dropdown select below 768px |

### 5.2 Agent Color System

| Agent | Primary Color | Usage |
|---|---|---|
| CREATE | Coral `#D85A30` | Card header accent, label badge |
| PUBLISH | Teal `#1D9E75` | Card header accent, label badge |
| OPERATE | Blue `#185FA5` | Card header accent, label badge |
| MONITOR | Amber `#BA7517` | Card header accent, label badge |
| BUILD | Purple `#534AB7` | Card header accent, label badge |

### 5.3 Status Indicators (Universal)

| Status | Color | Meaning |
|---|---|---|
| Active / Connected / Configured | Green `#22C55E` | Healthy, live, verified |
| Idle / Reconnecting / Warning | Yellow `#EAB308` | Degraded, pending, stale |
| Error / Offline / Missing | Red `#EF4444` | Failed, disconnected, not configured |

### 5.4 Key UX Behaviours

- **Smooth slide transitions** between all three main panels
- **Streaming text** in chat — delta tokens render as they arrive, never wait for full response
- **Auto-reconnect** every 5 seconds on WebSocket drop
- **Toast notifications** (non-blocking, top-right, 3 second auto-dismiss) for save/delete confirmations
- **Confirmation dialogs** before any destructive action (file delete, credential delete, memory delete)
- **Dark mode toggle** accessible from top bar — stored in preference

---

## 6. API Endpoints Reference

All requests to the VPS backend use:
- **Base URL:** `https://[RANDOMIZED_SUBDOMAIN].bcall.dev:8443`
- **Auth (Chat/WebSocket):** Gateway token via POST `/login`
- **Auth (Admin REST):** `Authorization: Bearer [ADMIN_TOKEN]`

| Feature | Method | Endpoint |
|---|---|---|
| Authenticate | POST | `/login` (form body: `token=[GATEWAY_TOKEN]`) |
| WebSocket connect | WSS | `wss://[SUBDOMAIN].bcall.dev:8443` |
| Get agent prompt | GET | `/api/agents/[name]/prompt` |
| Update agent prompt | PUT | `/api/agents/[name]/prompt` |
| Get agent documents | GET | `/api/agents/[name]/documents` |
| Upload agent document | POST | `/api/agents/[name]/documents` |
| Delete agent document | DELETE | `/api/agents/[name]/documents/[filename]` |
| Browse VPS files | GET | `/api/files?path=[path]` |
| Download VPS file | GET | `/api/files/download?path=[filepath]` |
| Delete VPS file | DELETE | `/api/files?path=[filepath]` |
| Get memory entries | GET | `/api/memory` |
| Create/Update memory | PUT/POST | `/api/memory` |
| Get credentials | GET | `/api/credentials` |
| Update credential | PUT | `/api/credentials/[service-name]` |
| Test credential | GET | `/api/credentials/[service-name]/test` |

**Taskade API (Activity Panel):**
- Base: `https://www.taskade.com/api/v1`
- Auth: `Authorization: Bearer [TASKADE_API_KEY]`
- Fetch agent logs: `GET /projects/[PROJECT_ID]/tasks`

---

## 7. Feature Completeness Checklist

Use this to confirm every feature is built before marking the dashboard complete.

### Shell & Authentication
- [ ] Full-screen login overlay on first load
- [ ] Gateway token input + Connect button
- [ ] Silent auto-auth on return visit (token from localStorage)
- [ ] WebSocket established after successful auth
- [ ] Persistent left sidebar with 3 nav items
- [ ] Persistent top bar with panel name, notification bell, dark mode toggle, avatar
- [ ] EN/FR language toggle in sidebar footer
- [ ] Connection status dot (green/yellow/red) in sidebar footer
- [ ] Dark mode toggle functional
- [ ] Smooth slide transitions between panels
- [ ] Responsive layout: sidebar icon-only below 768px

### Panel 1: Command
- [ ] Full-height scrollable chat thread
- [ ] Streaming delta response rendering (no wait for full message)
- [ ] User message bubbles: right-aligned, blue
- [ ] Agent response cards: left-aligned, white, agent name label
- [ ] Typing indicator: three animated dots
- [ ] File attachment button (PDF, DOC, DOCX, TXT, MD, MP3, WAV, M4A)
- [ ] File preview chip above input when file attached
- [ ] Voice registration detection + special card UI
- [ ] Session history sub-panel (collapsible, sorted by date)
- [ ] Auto-reconnect every 5 seconds on drop
- [ ] Connection status reflected in status bar at top of chat

### Panel 2: Activity
- [ ] Global "All Activity" feed (20 most recent across all agents)
- [ ] 5 agent cards in responsive 2-column grid
- [ ] Each card: colored header + agent name + status dot
- [ ] Each card: Last Action row (description + timestamp + status badge)
- [ ] Each card: API Call Log expandable (last 10 calls)
- [ ] Each card: "View all logs" link
- [ ] Each card: Manual refresh button
- [ ] Auto-refresh every 60 seconds
- [ ] Data fetched from correct Taskade project per agent

### Panel 3: Admin — Agent Settings Tab
- [ ] 5 collapsible accordions (one per agent)
- [ ] System prompt textarea pre-filled from API
- [ ] Character count below each textarea
- [ ] Save button with success/error toast
- [ ] Reset to Default button

### Panel 3: Admin — Documents Tab
- [ ] 5 sections (one per agent)
- [ ] Drag-and-drop upload zone
- [ ] Upload progress bar
- [ ] File list with filename, size, date, delete button

### Panel 3: Admin — File Browser Tab
- [ ] Left panel folder tree (uploads/ memory/ logs/ services/)
- [ ] Right panel file list (name, size, modified, download, delete)
- [ ] Confirmation dialog on delete
- [ ] Total storage used at bottom

### Panel 3: Admin — Memory Tab
- [ ] Search bar (filters by key and content)
- [ ] Category filter dropdown (6 categories)
- [ ] Masonry grid of memory entry cards
- [ ] Each card: category badge, key, value (truncated + expand), dates, edit, delete
- [ ] "New entry" modal

### Panel 3: Admin — Credentials Tab
- [ ] Table with 12 pre-populated services
- [ ] Masked values (last 4 chars only)
- [ ] Green/red status badges
- [ ] Update Key modal (password input)
- [ ] Test Connection button with inline result display

---

## 8. Taskade Project Setup (Pre-Build Requirement)

Before building the Activity panel, create these 5 Taskade projects. Copy the project ID from the browser URL (`/projects/[ID]`) and store in the placeholder reference below.

| Project Name | Assigned Agent | Placeholder |
|---|---|---|
| BDH CREATE Logs | CREATE | `[CREATE_PROJECT_ID]` |
| BDH PUBLISH Logs | PUBLISH | `[PUBLISH_PROJECT_ID]` |
| BDH OPERATE Logs | OPERATE | `[OPERATE_PROJECT_ID]` |
| BDH MONITOR Logs | MONITOR | `[MONITOR_PROJECT_ID]` |
| BDH BUILD Logs | BUILD | `[BUILD_PROJECT_ID]` |

---

## 9. Placeholder Reference

Replace every placeholder below with real values before building.

| Placeholder | Description | Where to Find It |
|---|---|---|
| `[RANDOMIZED_SUBDOMAIN]` | Obfuscated bcall.dev subdomain | Cloudflare DNS console |
| `[GATEWAY_TOKEN]` | WebSocket authentication token | OpenClaw setup / Admin API server.log |
| `[ADMIN_TOKEN]` | REST Admin API bearer token | OpenClaw setup — separate from gateway token |
| `[TASKADE_API_KEY]` | Taskade personal API token | Taskade → Settings → API |
| `[CREATE_PROJECT_ID]` | Taskade project ID for CREATE logs | Create project → copy from URL |
| `[PUBLISH_PROJECT_ID]` | Taskade project ID for PUBLISH logs | Create project → copy from URL |
| `[OPERATE_PROJECT_ID]` | Taskade project ID for OPERATE logs | Create project → copy from URL |
| `[MONITOR_PROJECT_ID]` | Taskade project ID for MONITOR logs | Create project → copy from URL |
| `[BUILD_PROJECT_ID]` | Taskade project ID for BUILD logs | Create project → copy from URL |

---

## 10. Build Sequence for Taskade Genesis

Paste into Taskade Genesis in this **exact order**. Each block builds on the previous.

1. **Master Context Block** — establishes the full product identity, design system, and agent roster
2. **Command Panel Block** — builds the chat interface with WebSocket and streaming
3. **Activity Panel Block** — builds the 5 agent cards and Taskade API integration
4. **Admin Panel — Agent Settings Tab** — builds the prompt editor
5. **Admin Panel — Documents Tab** — builds the knowledge base file uploader
6. **Admin Panel — File Browser Tab** — builds the VPS file explorer
7. **Admin Panel — Memory Tab** — builds the Zep memory viewer/editor
8. **Admin Panel — Credentials Tab** — builds the API key manager
9. **Final Assembly Block** — stitches all panels into the single-page layout with sidebar, top bar, transitions, responsive behaviour, and dark mode

**Do not skip steps or combine blocks.** Each panel must be built and verified individually before assembly.

---

*BDH Collective — BDH Command Center Product Build Brief v3.0*  
*Classification: Confidential / Internal Use Only*  
*Companion documents: SOP v3.0 Complete Installation Manual | Taskade Genesis Prompt Document v1.0*
