# US-001: Lead CRM 2 — MBA Academy Onboarding CRM

## Summary
As the MBA Academy team, I want a Next.js frontend with a public intake form and an internal admin dashboard so that new students can be registered easily and the team can manage all leads from one place.

## Workflow
- **n8n Workflow ID:** `5TqkFOss76QiRwQL`
- **n8n Instance:** `https://n8ninstancee.omiktest.fun`

### Existing Webhooks (used as-is)
| Webhook | Method | Path | Purpose |
|---------|--------|------|---------|
| New Lead Intake | POST | `/webhook/d549c5b0-9de8-4fc7-a56e-6797c8117a4b` | Register new student after payment |

### New Webhooks (to be added to existing workflow)
| Webhook | Method | Path | Purpose |
|---------|--------|------|---------|
| Get All Leads | GET | TBD (added in build) | Return all rows from Google Sheets |
| Update Lead | POST | TBD (added in build) | Update lead status and/or notes |
| Trigger Follow-up | POST | TBD (added in build) | Send follow-up email to specific lead |

### Intake Form — Request Payload
```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phoneNumber": "string"
}
```

### Get Leads — Response Shape
```json
[
  {
    "Full Name": "John Doe",
    "Email": "john@example.com",
    "Phone": "1234567890",
    "Status": "Account Creation",
    "PaymentDate": "2026-02-22",
    "First Follow Up": "2026-02-25",
    "Human Take Over": "2026-02-27",
    "Business Name": "Acme Corp",
    "Team Size": "11-20",
    "Goal": "...",
    "90 days": "...",
    "Notes": ""
  }
]
```

### Update Lead — Request Payload
```json
{
  "email": "john@example.com",
  "status": "Account Created",
  "notes": "Called Feb 22, helping with setup"
}
```

### Trigger Follow-up — Request Payload
```json
{
  "email": "john@example.com",
  "fullName": "John Doe"
}
```

## Acceptance Criteria

### Public Intake Form (`/`)
- [ ] Form accepts: First Name, Last Name, Email, Phone Number
- [ ] Submits to existing webhook via Next.js API route (URL never exposed client-side)
- [ ] Loading state shown while webhook processes
- [ ] Success state shown after submission
- [ ] Error state shown if webhook fails or times out (30s)
- [ ] Dark, professional design

### Admin Dashboard (`/admin`)
- [ ] Loads all leads from Google Sheets via GET webhook
- [ ] Displays: Full Name, Email, Phone, Status, Payment Date, Business Name
- [ ] Search bar filters leads by name or email in real-time
- [ ] Leads are displayed in a clean table/card layout
- [ ] Team can update a lead's status via dropdown
- [ ] Team can add/edit notes for a lead
- [ ] Team can manually trigger follow-up email (with confirmation modal before sending)
- [ ] Loading, error, and empty states all handled
- [ ] Dark, professional design

### n8n Workflow Fixes
- [ ] Day 3 follow-up filter corrected: uses `$now.format('yyyy-MM-dd')` not `$now.plus({days: 3})`
- [ ] Day 5 escalation filter corrected: uses `$now.format('yyyy-MM-dd')` not `$now.plus({days: 3})`
- [ ] Notes column added to Google Sheets update nodes

## UI Type
**Frontend** — Two-page Next.js app. External users need the intake form; internal team needs the admin dashboard.

## Notes
- Google Sheets spreadsheet ID: `1CVIF0Dwz1iizaOyquOvDpprAHmCT9C6M2K3aDLGy0p4`
- Sheet: `Sheet1` (gid=0)
- Notes column does not currently exist in the sheet — will be added via the update webhook
- No authentication on `/admin` for now (URL-gated only)
- No authentication on intake form — it's public-facing
