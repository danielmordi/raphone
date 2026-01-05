# Raphone – TwiML‑Free Architecture Instructions

## High-level rule
The application MUST NOT use TwiML, TwiML Bins, or XML-based call instructions under any circumstance.

All voice and messaging functionality must be implemented using:
- REST APIs
- WebRTC / Client SDKs
- Status & event webhooks only

---

## 1. Telephony Architecture Rules

### Forbidden
- No TwiML XML generation
- No TwiML URLs
- No `<Response>`, `<Dial>`, `<Say>`, `<Connect>`
- No provider asking the backend what to do next

### Required
- Outbound calls via Client SDK (WebRTC) or REST
- Incoming calls handled by Client SDK
- Call lifecycle tracked via webhooks
- Business logic handled internally (Laravel services & events)

---

## 2. Voice Calls (No‑TwiML)

### Outbound
- Initiated from frontend using SDK
- Backend only issues short‑lived tokens, logs, billing

### Incoming
- Rings client directly
- Frontend accepts/rejects
- Backend records events

---

## 3. Messaging (SMS)
- REST API for sending
- Webhooks for receiving
- No XML or scripted logic

---

## 4. Backend Responsibilities (Laravel)
- Auth (Laravel default)
- Token issuance
- Call/SMS logs
- Virtual number management
- Webhook handling
- Billing triggers

Backend MUST NOT control live call flow.

---

## 5. Frontend Responsibilities
- Acts as the phone
- Handles call UI and actions
- Displays real‑time status

---

## 6. Provider Abstraction
- Single provider interface
- Swappable providers
- No provider‑specific logic leakage

---

## 7. Webhooks
Allowed only for:
- Call status
- SMS received
- Delivery receipts

Must never return TwiML.

---

## 8. Billing
- Event‑driven
- Provider‑agnostic
- Based on usage events

---

## 9. Design Philosophy
Provider = network  
Frontend = phone  
Backend = control & billing  

No XML. No call scripts.

---

## 10. Validation Checklist
- No TwiML exists
- No XML routes
- SDK‑based calling
- REST‑based SMS
- Event‑based billing
- Providers swappable
