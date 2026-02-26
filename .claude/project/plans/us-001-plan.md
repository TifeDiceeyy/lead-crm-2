# Plan: US-001 — Lead CRM 2

## 1. Context
Building a Next.js frontend for the MBA Academy Lead CRM. The existing n8n workflow (ID: `5TqkFOss76QiRwQL`) handles all automation. We are:
1. Fixing 2 scheduling bugs in the workflow
2. Adding 3 new webhook flows to the workflow (read leads, update lead, trigger follow-up)
3. Building a 2-page Next.js app: public intake form + internal admin dashboard

---

## 2. UI Type
**Frontend (Next.js App Router + TypeScript + Tailwind CSS)**
- `/` — Public intake form for new students
- `/admin` — Internal team dashboard for managing leads

---

## 3. n8n Integration

### n8n Instance
`https://n8ninstancee.omiktest.fun`

### Workflow ID
`5TqkFOss76QiRwQL`

### Existing Webhook (unchanged)
| Purpose | Method | URL |
|---------|--------|-----|
| New lead intake | POST | `https://n8ninstancee.omiktest.fun/webhook/d549c5b0-9de8-4fc7-a56e-6797c8117a4b` |

### New Webhooks (added in Step 1 below)
Paths will be assigned when nodes are created. Will be recorded here after Step 1.

| Purpose | Method | Env Var |
|---------|--------|---------|
| Get all leads | GET | `N8N_WEBHOOK_GET_LEADS` |
| Update lead | POST | `N8N_WEBHOOK_UPDATE_LEAD` |
| Trigger follow-up | POST | `N8N_WEBHOOK_TRIGGER_FOLLOWUP` |

### Request / Response Shapes

**POST — New Intake**
```json
{ "firstName": "Jane", "lastName": "Doe", "email": "jane@example.com", "phoneNumber": "0801234567" }
```

**GET — All Leads response**
```json
[{ "Full Name": "...", "Email": "...", "Phone": "...", "Status": "...", "PaymentDate": "...", "Notes": "...", ... }]
```

**POST — Update Lead**
```json
{ "email": "jane@example.com", "status": "Account Created", "notes": "Helped with setup" }
```

**POST — Trigger Follow-up**
```json
{ "email": "jane@example.com", "fullName": "Jane Doe" }
```

---

## 4. File Tree

```
Lead CRM 2/
├── .env.local                              # Webhook URLs — never committed
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
└── src/
    ├── types/
    │   └── index.ts                        # Lead, IntakeForm, UpdatePayload interfaces
    ├── lib/
    │   └── n8n.ts                          # Webhook helper (30s timeout, array unwrap)
    ├── app/
    │   ├── globals.css                     # Dark theme variables
    │   ├── layout.tsx                      # Root layout (dark bg, fonts)
    │   ├── page.tsx                        # Redirects to /intake
    │   ├── intake/
    │   │   └── page.tsx                    # Public intake form (client)
    │   ├── admin/
    │   │   └── page.tsx                    # Admin dashboard (client)
    │   └── api/
    │       ├── intake/
    │       │   └── route.ts                # POST → new lead webhook
    │       ├── leads/
    │       │   └── route.ts                # GET → read all leads webhook
    │       ├── update-lead/
    │       │   └── route.ts                # POST → update lead webhook
    │       └── trigger-followup/
    │           └── route.ts                # POST → trigger follow-up webhook
    └── components/
        ├── LeadTable.tsx                   # Lead rows with search + status
        ├── UpdateLeadModal.tsx             # Modal: edit status + notes
        └── FollowUpModal.tsx              # Confirm modal before sending email
```

---

## 5. Implementation Steps

### Step 1 — Fix Bugs + Add New Webhooks to n8n Workflow

**1a. Fix Day 3 follow-up filter (node: "Get row(s) in sheet")**
- Change: `$now.plus({days: 3}).format('yyyy-MM-dd')`
- To: `$now.format('yyyy-MM-dd')`

**1b. Fix Day 5 escalation filter (node: "Get row(s) in sheet1")**
- Same fix as above

**1c. Add GET leads flow**
- Add: Webhook node (GET, new path) → Google Sheets read all rows → Respond to Webhook node
- Record the generated webhook path

**1d. Add POST update-lead flow**
- Add: Webhook node (POST, new path) → Google Sheets update row (match by Email, update Status + Notes) → Respond to Webhook node
- Record the generated webhook path

**1e. Add POST trigger-followup flow**
- Add: Webhook node (POST, new path) → Gmail send follow-up email → Google Sheets update Status to "Manual FU Sent" → Respond to Webhook node
- Record the generated webhook path

---

### Step 2 — Next.js Project Init

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
```

---

### Step 3 — TypeScript Types (`src/types/index.ts`)

```typescript
export interface Lead {
  "Full Name": string;
  Email: string;
  Phone: string;
  Status: LeadStatus;
  PaymentDate: string;
  "First Follow Up": string;
  "Human Take Over": string;
  "Business Name": string;
  "Team Size": string;
  Goal: string;
  "90 days": string;
  Notes: string;
  row_number?: number;
}

export type LeadStatus =
  | "Account Creation"
  | "1st FU Sent"
  | "Account Created"
  | "Human Notified"
  | "Manual FU Sent"
  | string;

export interface IntakeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

export interface UpdateLeadPayload {
  email: string;
  status?: string;
  notes?: string;
}

export interface TriggerFollowUpPayload {
  email: string;
  fullName: string;
}
```

---

### Step 4 — Webhook Helper (`src/lib/n8n.ts`)

Standard helper: 30s timeout, AbortController, array unwrapping.

---

### Step 5 — API Routes

Four proxy routes — one per webhook. Each:
- Validates required input
- Reads URL from `process.env`
- Calls n8n via the helper
- Returns result to client

---

### Step 6 — Global CSS + Layout

Dark theme: `#0a0a0a` background, `#1a1a1a` cards, `#e5e5e5` text, accent `#6366f1` (indigo).

---

### Step 7 — Public Intake Form (`/intake`)

**Fields:** First Name, Last Name, Email, Phone Number

**States:**
- Idle: form with submit button
- Loading: spinner + "Registering student..."
- Success: green checkmark + "Student registered successfully"
- Error: red message + retry

---

### Step 8 — Admin Dashboard (`/admin`)

**Layout:** Full-width dark table with sticky header

**Features:**
- Load all leads on mount (GET `/api/leads`)
- Search input filters by Full Name or Email (client-side, instant)
- Table columns: Full Name, Email, Phone, Status, Payment Date, Business Name, Actions
- Actions column: "Edit" button → opens UpdateLeadModal, "Follow Up" button → opens FollowUpModal

**States:**
- Loading: skeleton rows
- Error: error banner with retry
- Empty: "No leads found" message
- Empty search: "No leads match your search"

---

### Step 9 — UpdateLeadModal Component

- Opens as overlay modal
- Shows current status (dropdown to change) + Notes (textarea)
- "Save" → POST `/api/update-lead` → closes modal + refreshes list
- "Cancel" → closes without saving
- Loading state while saving

---

### Step 10 — FollowUpModal Component

- Confirmation modal: "Send follow-up email to [name]?"
- "Confirm" → POST `/api/trigger-followup` → shows success toast → closes
- "Cancel" → closes
- Loading state while sending

---

### Step 11 — `.env.local`

```
N8N_WEBHOOK_INTAKE=https://n8ninstancee.omiktest.fun/webhook/d549c5b0-9de8-4fc7-a56e-6797c8117a4b
N8N_WEBHOOK_GET_LEADS=https://n8ninstancee.omiktest.fun/webhook/[path-from-step-1c]
N8N_WEBHOOK_UPDATE_LEAD=https://n8ninstancee.omiktest.fun/webhook/[path-from-step-1d]
N8N_WEBHOOK_TRIGGER_FOLLOWUP=https://n8ninstancee.omiktest.fun/webhook/[path-from-step-1e]
```

---

### Step 12 — Verification

- [ ] `npm run build` passes with zero errors
- [ ] `npx tsc --noEmit` passes
- [ ] Intake form submits successfully → check Google Sheet for new row + Gmail for welcome email
- [ ] Admin dashboard loads all leads from Sheet
- [ ] Search filters leads correctly
- [ ] Status update saves to Sheet
- [ ] Follow-up email sends (with confirm modal working)
- [ ] All 3 UI states (loading/error/success) visible

---

## 6. Enhancement Details

| Enhancement | Where |
|-------------|-------|
| Search by name/email | Admin dashboard — client-side filter, no extra API call |
| Confirm modal before follow-up | FollowUpModal component |
| Notes field | UpdateLeadModal + update-lead webhook maps to "Notes" column in Sheet |

---

## 7. .env.local (never committed)

Add to `.gitignore`:
```
.env.local
```
