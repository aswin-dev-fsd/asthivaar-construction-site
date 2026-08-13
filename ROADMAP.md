# 🏗️ Cost Calculator — Project Roadmap & Future Plans

> **Last Updated:** 2026-08-11  
> **Engine Location:** Local (`D:\Aswin\Projects\Construction_Site`) — duplicated from `Task_1`
> **Project Workspace:** `D:\Aswin\Projects\Construction_Site`

---

## 📌 Project Vision

A **config-driven, multi-sector cost calculator** — build the engine once, deploy it across many sectors (construction, interior, roofing, kiosks, prebuilt homes, architectural design, and more). The end product is a **polished, client-facing tool** where clients can independently fill in their requirements and receive a professional itemized estimate.

---

## ✅ Phase 0 — Already Done (Task_1 Foundation)

| Area | Status | Notes |
|------|--------|-------|
| Express backend (Node.js) | ✅ Done | Port 3002, `src/app.js` |
| Config-driven engine | ✅ Done | `calculatorEngine.js` — 5-stage pipeline |
| Sector configs (6 total) | ✅ Done | Construction, Interior, Roofing, Kiosk, Prebuilt, Architectural |
| REST API (3 endpoints) | ✅ Done | `/categories`, `/schema/:cat`, `/estimate` |
| Basic test suite | ✅ Done | `tests/calculatorEngine.test.js` |
| Dev/test frontend | ✅ Done | `public/index.html` (single HTML, for testing only) |

### Existing API Endpoints
```
GET  /api/v1/calculator/categories        → list all sectors
GET  /api/v1/calculator/schema/:category  → get field schema for a sector
POST /api/v1/calculator/estimate          → compute itemized estimate
```

---

## 🚧 Phase 1 — Template System ("Build Once, Use Many Times")

**Concept:** A template is a named, reusable calculator configuration. Once created (with sector, default inputs, pricing context), it can be published as a shareable link or embedded form — clients fill in their specifics and get an instant estimate. No re-building the same form every time.

### What Needs to Be Built

#### Backend
- [ ] `POST /api/v1/templates` — create a new template (name, category, default inputs, metadata)
- [ ] `GET /api/v1/templates` — list all templates
- [ ] `GET /api/v1/templates/:id` — fetch a single template
- [ ] `PUT /api/v1/templates/:id` — update template
- [ ] `DELETE /api/v1/templates/:id` — delete template
- [ ] Template storage (start with JSON file, graduate to SQLite/DB)
- [ ] Template schema: `{ id, name, description, category, locked_fields, default_inputs, created_at }`

#### Frontend (Client-Facing UI — not the test HTML)
- [ ] Template selector/landing page
- [ ] Pre-filled form from template defaults (client adjusts only unlocked fields)
- [ ] Shareable URL per template (e.g., `/estimate?template=residential-standard`)

> **Note:** Templates replace hardcoded forms. The engine JSON configs are still the backend "brain" — templates are a UI/UX layer on top.

---

## 🚧 Phase 2 — Client-Facing UI Rebuild

The current `public/index.html` is a developer test page. The actual client-facing app needs to be a separate, polished product.

### Requirements
- [ ] Proper multi-page app (Next.js or Vite recommended — to be decided)
- [ ] Premium design: trust-building UI (clients are filling this out themselves)
- [ ] Mobile-responsive (clients may use phones)
- [ ] Step-by-step form wizard (not all fields on one page)
- [ ] Live estimate preview as client fills in values
- [ ] Company branding support (logo, colors)
- [ ] Clear disclaimers ("This is an estimate, not a final quote")

---

## 🚧 Phase 3 — Quote Output & Delivery

### PDF Export
- [ ] Generate a professional PDF quote from the estimate output
- [ ] PDF should include: company header, client inputs, itemized breakdown, grand total, validity date, terms
- [ ] Library options: `puppeteer` (HTML-to-PDF) or `pdfkit`
- [ ] PDF download button on the results page

### WhatsApp Integration
- [ ] Send estimate summary via WhatsApp (WhatsApp Business API or Twilio)
- [ ] Message format: short summary + PDF attachment or link
- [ ] Requires: client phone number field at end of estimate flow

### Email Integration
- [ ] Send full PDF quote to client's email
- [ ] Requires: client email field
- [ ] Library: `nodemailer` with SMTP config

---

## 🔮 Phase 4 — Admin Panel

For internal staff to manage the system without touching JSON files or code.

- [ ] Admin login (simple JWT or session auth)
- [ ] Sector config editor (edit rate tables, fields, formulas via UI)
- [ ] Template manager (create/edit/delete/publish templates)
- [ ] View all generated estimates (estimate history log)
- [ ] Basic analytics (which sectors are most used, average estimate values)

---

## 🔮 Phase 5 — Sector Expansion

> **⚠️ Requirements pending from manager.** Current 6 sectors use placeholder rates — actual pricing data to be provided.

### Confirmed Sectors (placeholder data)
| Sector Slug | Title | Data Status |
|-------------|-------|-------------|
| `construction` | Turnkey Residential Construction | ⏳ Awaiting real rates |
| `interior` | Full House Interior Design & Fitouts | ⏳ Awaiting real rates |
| `roofing` | Industrial & Residential Roofing | ⏳ Awaiting real rates |
| `kiosk` | Commercial Kiosk & Retail Booth | ⏳ Awaiting real rates |
| `prebuilt` | Modular Pre-Built / Container Home | ⏳ Awaiting real rates |
| `architectural` | Architectural Design & Blueprints | ⏳ Awaiting real rates |

### Potential New Sectors (TBD)
- [ ] Landscaping & external works
- [ ] MEP (Mechanical, Electrical, Plumbing) standalone
- [ ] Solar panel installation
- [ ] Commercial office fitout
- [ ] Renovation / remodeling (existing structure)

> Adding a new sector = adding one JSON file. No code changes required in the engine.

---

## 🔮 Phase 6 — Infrastructure & Scale

- [ ] Move from JSON file storage to a proper database (PostgreSQL or SQLite)
- [ ] Config hot-reload without server restart
- [ ] Rate limiting on API endpoints
- [ ] Config caching (avoid disk reads on every request)
- [ ] Formula validation at server startup (catch bad JSON configs early)
- [ ] Environment-based config (dev / staging / prod)
- [ ] Docker containerization
- [ ] CI/CD pipeline

---

## 🧱 Architecture Principles (Don't Break These)

1. **Config-driven first** — adding a new sector must never require engine code changes. Only a new JSON config.
2. **Separation of concerns** — backend engine, frontend UI, and templates are separate layers.
3. **The test HTML is disposable** — `public/index.html` is not the real product.
4. **Self-contained Workspace** — The engine and codebase live directly inside `Construction_Site`.
5. **Rates are external data** — formulas in configs are correct; the numbers will be updated when manager provides actual pricing.

---

## ❓ Open Decisions (Blocked on Input)

| Decision | Status | Waiting On |
|----------|--------|-----------|
| Actual pricing rates for all 6 sectors | 🔴 Blocked | Manager |
| Frontend framework (Next.js vs Vite vs other) | 🟡 Open | Depends on hosting/deployment preference |
| Database choice for template/estimate storage | 🟡 Open | Scale expectations |
| WhatsApp Business API account | 🔴 Blocked | Business setup |
| Company branding assets (logo, colors) | 🔴 Blocked | Client/stakeholder |
| Domain / hosting environment | 🔴 Blocked | Infrastructure decision |

---

## 📋 Immediate Next Steps (Can Start Now)

1. **Template system backend** — design and implement the template data model and API (Phase 1 backend). No external dependencies needed.
2. **Finalize frontend framework** — decide between Next.js and Vite for the client-facing app.
3. **PDF export POC** — prototype a basic PDF output from an existing estimate.
4. **Collect real pricing data** — follow up with manager for sector rates.

---

*This document is the living reference for the project. Update it as requirements clarify and phases complete.*
