# AGENTS.md — Client Demo Hub & 1-Click Document Generator

## Project Overview
A single-codebase, multi-tenant React app hosted on Cloudflare Pages that serves:
1. **`demos.abhiview.in`** — Public dynamic, client-branded website demos across 3 categories (`clinic`, `boutique`, `agency`).
2. **`dashboard.abhiview.in`** (and `localhost` / `127.0.0.1`) — Protected admin dashboard with JSON import, demo management, and a 1-click **Invoice / Service Agreement / Terms & Conditions** generator.

## Tech Stack
- **Frontend:** React (Vite) + React Router DOM + Tailwind CSS + Lucide React
- **Backend / DB:** Supabase (`@supabase/supabase-js`) using `JSONB` for client demo configs & document history
- **Auth:** Supabase Auth (Email & Password) protecting `dashboard.abhiview.in`
- **Hosting:** Cloudflare Pages (`public/_redirects` with `/* /index.html 200` for SPA routing)
- **PDF Export:** Zero-dependency CSS `@media print` with clean A4 styling

## Hostname-Based Routing Rules
- When `window.location.hostname` is `dashboard.abhiview.in`, `localhost`, or `127.0.0.1`:
  - `/` renders `AdminDashboard` (protected by Email/Password login)
  - `/documents` and `/documents/:demoId` render `DocumentGenerator` (protected)
  - `/:category/:slug` still renders `DemoViewer` for quick previews
- On any other host (e.g., `demos.abhiview.in`):
  - Only expose `/:category/:slug` via `DemoViewer`
  - Show a clean "Demo not found or expired" fallback for any other path (hide dashboard and documents completely)
- The "Copy Link" button in `AdminDashboard` must always copy `https://demos.abhiview.in/${demo.category}/${demo.slug}`.

## Exact Supabase Schema (`client_demos` & `documents`)
- `client_demos`: `id` (uuid PK), `slug` (text unique), `category` ('clinic' | 'boutique' | 'agency'), `business_name` (text), `is_active` (boolean default true), `contact` (jsonb), `design` (jsonb), `content` (jsonb), `created_at`, `updated_at`
- `documents`: `id` (uuid PK), `demo_id` (uuid FK nullable), `doc_type` ('invoice' | 'contract' | 'terms'), `doc_number` (text), `client_details` (jsonb), `project_details` (jsonb), `pricing` (jsonb), `created_at`

## Design & Code Rules
- Mobile-first, clean, minimal UI.
- Never hardcode client data inside templates; `ClinicTemplate`, `BoutiqueTemplate`, and `AgencyTemplate` read dynamically from the `demo` prop (`contact`, `design`, `content`).
- Apply `design.primary_color`, `design.accent_color`, `design.font_heading`, `design.hero_layout` (`split` | `full-width` | `centered`), `design.card_style` (`rounded` | `sharp`), and `design.show_sections` dynamically.
- Always include a fallback/mock dataset (`src/data/mockDemos.js`) when Supabase env vars are missing so local preview works immediately.
- Do not add Playwright scrapers or AI API integrations; demos are imported via a JSON textarea.