# BDH Central V2 — Master Genesis Prompt Document
**Classification:** Confidential Internal Use Only
**Generated:** 2026-06-10
**Purpose:** Complete infrastructure reference and Genesis prompt for connecting BDH Central V2 (Taskade app) to the VPS and OpenClaw backend

---

## Section 1 — Verified Infrastructure Reference

This section contains all confirmed live values from the VPS as of 2026-06-10. Use these exact values in all Genesis code fixes — do not guess or substitute.

### 1.1 VPS Host

| Property | Value |
|---|---|
| Provider | Hostinger KVM 4 |
| Public IP | `147.93.116.67` |
| Operating System | Ubuntu 24.04 LTS |
| RAM | 16 GB total / 3.7 GB used / 11 GB available |
| Disk | 194 GB total / 112 GB used (58%) |
| SSH Access | root |
| Active Subdomain | `openclaw.bcall.dev` |
| External HTTPS Port | `8443` |

### 1.2 OpenClaw Container

| Property | Value |
|---|---|
| Container Name | `openclaw` |
| Internal Docker IP | `172.19.0.2` |
| Host Port Mappings | None published — accessed via internal Docker IP only |
| WebSocket Gateway Port | `18789` (inside container) |
| Admin API Port | `18790` (inside container) |
| Admin API Token | `,oQ.U46Sp06WJN/WbR5r` |
| Data Volume (host) | `docker/openclaw-69q5/data` |
| Data Volume (container) | `/data` |

> ⚠️ **CRITICAL:** Never stop or remove the OpenClaw container manually. The container depends on a Hostinger-managed gateway at `127.0.0.1:18789` that cannot be recreated from standard Docker commands. If removed, the entire system goes offline until Hostinger support reinstates it.

### 1.3 Nginx Routing (Port 8443)

| Location Block | Proxy Target | Purpose |
|---|---|---|
| `/ws` | `http://172.19.0.2:18789/api/messages` | WebSocket connections — real-time agent chat |
| `/api` | `http://172.19.0.2:18790/api/messages` | REST API — file validation, admin endpoints |

**WebSocket full public URL:**
```
wss://openclaw.bcall.dev:8443/ws?token={token}
```

**REST API full public URL:**
```
https://openclaw.bcall.dev:8443/api/files?path=/
```

### 1.4 Ollama Local Model Stack

| Property | Value |
|---|---|
| Port | `11434` (internal, not public) |
| OLLAMA_KEEP_ALIVE | `-1` (models permanently resident in memory) |
| Status | Running |

**Installed Models:**

| Model | Agent Assignment | RAM Footprint |
|---|---|---|
| `smollm2:1.7b` | Main Orchestrator — intent triage and routing | 0.3 GB |
| `qwen2.5:3b` | OPERATE, BUILD — structured JSON, CRM, scripts | 2.5 GB |
| `deepseek-r1:1.5b` | MONITOR — financial analysis, reasoning | 1.2 GB |
| `llama3.2:3b` | CREATE, PUBLISH — copy, captions, translation | 2.0 GB |

**Total model RAM footprint: ~6.0 GB — within safe limits (11 GB available)**

### 1.5 Other Services

| Service | Port | Status |
|---|---|---|
| n8n Automation | `5678` (internal) | ✅ Running |
| Zep Memory | `8000` (internal) | ❌ Not yet installed |

### 1.6 BDH Central V2 App (Taskade Genesis)

| Property | Value |
|---|---|
| App URL | `https://now-openclaw-2074.taskade.app` |
| Gateway connection entry | `openclaw.bcall.dev` (user types at login) |
| Port hardcoded in app | `8443` |
| Token storage | `localStorage` keys: `bdh-token`, `bdh-subdomain` |
| WebSocket hook file | `src/hooks/use-openclaw.ts` |

### 1.7 Taskade Agent IDs

| Agent | Agent ID | Project ID | Model |
|---|---|---|---|
| BUILD | `01KSP944S3SQCYG0HBGSJ9TVWB` | `bcgaX5RYY55nLFyW` | `qwen2.5:3b` |
| CREATE | `01KSP9ZTEJ6C836KKFMNF93E8K` | `BDdYMD2bD6Lbj2RK` | `llama3.2:3b` |
| PUBLISH | `01KSPA04AJ4DWSHP3TSAM8R4VA` | `C8nDMw7ZBcrh9Vwe` | `llama3.2:3b` |
| OPERATE | `01KSPA0MEAVQP76YWG11BECTQ2` | `xzrXBjBdPaYRKQGA` | `qwen2.5:3b` |
| MONITOR | `01KSPA11TBRCZJA14H4H2B3GG4` | `aTKdnTRkW3TZgSAy` | `deepseek-r1:1.5b` |

---

## Section 2 — Confirmed Issues to Fix

These are all confirmed issues in the V2 codebase that must be resolved for a fully functional connection to the VPS and OpenClaw backend.

### Issue 1 — WebSocket Sub-Protocol Version Mismatch (CRITICAL)

**File:** `src/hooks/use-openclaw.ts`
**Severity:** 🔴 Critical — blocks all WebSocket connections

**Problem:** The WebSocket constructor opens a connection without declaring a sub-protocol. The OpenClaw gateway at `172.19.0.2:18789` requires sub-protocol version 4 (`vbdh-control.4`) to accept the handshake. Without this declaration, the gateway rejects every connection with error code `1002 protocol mismatch`. This is the root cause of the persistent `WebSocket connection failed: Unexpected response code: 404` error in the browser console.

**What needs to change:** The WebSocket constructor in `use-openclaw.ts` must declare `vbdh-control.4` as the negotiated sub-protocol. Additionally, the `onopen` handler should include a safety check that logs a warning if the server negotiates an unexpected protocol version.

**Desired outcome:** The browser console no longer shows a WebSocket 404 error. The gateway logs show `webchat connected` instead of `protocol mismatch`.

---

### Issue 2 — Gateway Panel Does Not Auto-Authenticate

**File:** `src/components/GatewayPanel.tsx`
**Severity:** 🟡 High — requires manual re-entry of token

**Problem:** The Gateway panel renders the OpenClaw native UI inside an iframe pointed at `https://openclaw.bcall.dev:8443`. The iframe opens without any authentication, forcing the user to manually enter their token a second time inside the iframe even though they already authenticated in V2.

**What needs to change:** The Gateway panel must receive the user's token as a prop and append it to the iframe URL as a `?token=` query parameter. The OpenClaw gateway already accepts `?token=` for authentication — the same mechanism used by the WebSocket connection.

**Desired outcome:** When the user opens the Gateway tab in V2, the OpenClaw native UI loads already authenticated — no second login required.

---

### Issue 3 — GatewayPanel Not Receiving Token from App

**File:** `src/App.tsx`
**Severity:** 🟡 High — required to support Issue 2 fix

**Problem:** The `GatewayPanel` component currently does not receive the `token` value as a prop. The token already exists in App state as `bdh-token`.

**What needs to change:** The render call for `GatewayPanel` in `App.tsx` must pass the `token` state value down as a prop.

**Desired outcome:** `GatewayPanel` receives `token` from App state and uses it to construct the authenticated iframe URL.

---

### Issue 4 — Radix UI Accessibility Warnings on All Dialog Components

**Files:** All files containing `<DialogContent`
**Severity:** 🟢 Low — console warnings only, does not break functionality

**Problem:** Every `DialogContent` component in the app is missing two required Radix UI accessibility attributes: a `DialogTitle` for screen readers, and either a `Description` or `aria-describedby={undefined}` declaration.

**What needs to change:** Every instance of `DialogContent` must have a `DialogTitle` added inside it (visually hidden if not needed visually), and `aria-describedby={undefined}` added to the opening tag.

**Desired outcome:** No Radix UI accessibility warnings appear in the browser console.

---

### Issue 5 — Hardcoded Token in SetupPanel Source Code

**File:** `src/components/SetupPanel.tsx`
**Severity:** 🔴 Critical Security Issue

**Problem:** The old gateway token `pg2804FmCh10aTHkJrcZZfj8Y1RuPG0h` is hardcoded directly in the SetupPanel source code. This token is compiled into the JavaScript bundle and is visible to anyone who opens browser DevTools. The token has since been updated but the hardcoded value remains in the source.

**What needs to change:** Remove the hardcoded token constant. Replace all references to it with the user's live session token from App state — the same `token` value already used throughout the rest of the app.

**Desired outcome:** No token value is hardcoded anywhere in the compiled bundle. The SetupPanel uses the live session token dynamically.

---

### Issue 6 — Hardcoded Subdomain in SetupPanel

**File:** `src/components/SetupPanel.tsx`
**Severity:** 🟡 High

**Problem:** The subdomain `openclaw.bcall.dev` is hardcoded in the Phase 0 status checker URL and bash command examples inside SetupPanel. When the subdomain is renamed (Phase 1 security step), all of these references will be wrong.

**What needs to change:** Replace the hardcoded subdomain string with the user's live session subdomain from App state — the same `subdomain` value already used in `use-openclaw.ts` and `App.tsx`.

**Desired outcome:** The SetupPanel always reflects the subdomain the user actually entered at login.

---

## Section 3 — Connection Architecture Diagram

```
┌─────────────────────────────────────────┐
│   BDH Central V2 (Taskade Genesis App)  │
│   https://now-openclaw-2074.taskade.app │
│                                         │
│  ┌─────────────┐   ┌─────────────────┐  │
│  │ Command     │   │ Gateway Panel   │  │
│  │ Panel       │   │ (iframe)        │  │
│  │ WebSocket   │   │ token via ?token│  │
│  └──────┬──────┘   └────────┬────────┘  │
└─────────┼───────────────────┼───────────┘
          │ wss://            │ https://
          ▼                   ▼
┌─────────────────────────────────────────┐
│   Nginx (port 8443, SSL)                │
│   openclaw.bcall.dev                    │
│                                         │
│   /ws  → 172.19.0.2:18789/api/messages  │
│   /api → 172.19.0.2:18790/api/messages  │
└─────────┬───────────────────┬───────────┘
          │                   │
          ▼                   ▼
┌─────────────────────────────────────────┐
│   OpenClaw Container (172.19.0.2)       │
│                                         │
│   WebSocket Gateway  → port 18789       │
│   Admin API          → port 18790       │
│   Token: ,oQ.U46Sp06WJN/WbR5r           │
└─────────────────────┬───────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────┐
│   Ollama (port 11434, internal only)    │
│   KEEP_ALIVE = -1 (always resident)     │
│                                         │
│   smollm2:1.7b   → Orchestrator         │
│   qwen2.5:3b     → OPERATE, BUILD       │
│   deepseek-r1:1.5b → MONITOR           │
│   llama3.2:3b    → CREATE, PUBLISH      │
└─────────────────────────────────────────┘
```

---

## Section 4 — Genesis Master Prompt

Copy and paste the following prompt in full into Taskade Genesis to apply all fixes in one pass.

---

> **BDH Central V2 — Master Connection Fix**
>
> You are working on the BDH Central V2 dashboard app. The app connects to an OpenClaw gateway running on a VPS. There are 6 confirmed issues preventing full connectivity. Review the codebase and fix all 6 issues described below. Do not rebuild between fixes — apply all changes first, then confirm.
>
> **Infrastructure reference (use these exact values):**
> - Gateway public address: `openclaw.bcall.dev`
> - External port: `8443`
> - WebSocket path: `/ws`
> - REST API path: `/api`
> - Container internal IP: `172.19.0.2`
> - WebSocket port inside container: `18789`
> - Admin API port inside container: `18790`
> - Required WebSocket sub-protocol: `vbdh-control.4`
> - Admin API token: `,oQ.U46Sp06WJN/WbR5r`
>
> ---
>
> **Issue 1 — WebSocket sub-protocol mismatch (CRITICAL)**
> File: `src/hooks/use-openclaw.ts`
> The WebSocket constructor does not declare a sub-protocol. The OpenClaw gateway requires sub-protocol `vbdh-control.4` to accept the handshake. Without it, every connection is rejected with error code 1002. Fix the WebSocket constructor to negotiate `vbdh-control.4`. Add a safety check in the `onopen` handler to log a warning if an unexpected protocol is negotiated.
>
> **Issue 2 — Gateway panel iframe does not auto-authenticate**
> File: `src/components/GatewayPanel.tsx`
> The iframe opens `https://{subdomain}:8443` without a token, forcing manual re-login. The gateway accepts `?token=` as a URL query parameter for authentication. Update `GatewayPanel` to receive `token` as a prop and append it to the iframe URL.
>
> **Issue 3 — GatewayPanel not receiving token from App**
> File: `src/App.tsx`
> The render call for `GatewayPanel` does not pass the `token` prop. The token already exists in App state. Update the render call to pass `token` down to `GatewayPanel`.
>
> **Issue 4 — Radix UI accessibility warnings**
> Files: All files containing `<DialogContent`
> Every `DialogContent` is missing a `DialogTitle` and `aria-describedby`. Find every instance, add a visually hidden `DialogTitle` inside each one, and add `aria-describedby={undefined}` to the opening tag.
>
> **Issue 5 — Hardcoded token in SetupPanel**
> File: `src/components/SetupPanel.tsx`
> An old gateway token is hardcoded in the source. Remove it and replace all references with the live session token from App state.
>
> **Issue 6 — Hardcoded subdomain in SetupPanel**
> File: `src/components/SetupPanel.tsx`
> The subdomain `openclaw.bcall.dev` is hardcoded. Replace it with the live session subdomain from App state so it updates automatically when the subdomain changes.
>
> **After completing all fixes, confirm:**
> 1. The exact change made in `use-openclaw.ts` for Issue 1
> 2. The updated props interface and iframe URL in `GatewayPanel.tsx`
> 3. The updated render call in `App.tsx`
> 4. Every file where `DialogContent` was found and what was changed
> 5. Confirmation that the hardcoded token was removed from `SetupPanel.tsx`
> 6. Confirmation that the hardcoded subdomain was removed from `SetupPanel.tsx`

---

## Section 5 — Post-Fix Verification Checklist

After Genesis applies all fixes and the app rebuilds, verify each item:

- [ ] Browser console shows no `WebSocket connection failed` error
- [ ] Gateway logs show `webchat connected` (not `protocol mismatch`)
- [ ] Command Panel shows green connected status
- [ ] Gateway tab opens OpenClaw native UI without asking for token
- [ ] No Radix UI `DialogContent` warnings in console
- [ ] SetupPanel bash examples show the live subdomain, not `openclaw.bcall.dev` hardcoded
- [ ] SetupPanel no longer contains the old hardcoded token in the compiled bundle

---

## Section 6 — Remaining Installation Phases

Once the V2 connection is confirmed working, proceed in this order per the SOP:

| Phase | Task | Status |
|---|---|---|
| Phase 0 | Admin API cron auto-start, CORS fix, diagnostic chain | ⏳ Pending |
| Phase 1 | Cloudflare Full Strict SSL, subdomain rename | ⏳ Pending |
| Phase 2 | MCP Servers — Taskade, Fusebase, Radaar | ⏳ Pending |
| Phase 3 | Ollama + model routing | ✅ Complete |
| Phase 4 | Zep Memory deployment (port 8000) | ❌ Not started |
| Phase 5 | n8n automation + 3 core pipelines | ✅ Running (pipelines pending) |
| Phase 6 | External APIs — NewsData, Exchangerate, REST Countries | ⏳ Pending |

---

*BDH Collective — Confidential Internal Use Only*
*Generated: 2026-06-10 | Do not share outside the technical operations team*
