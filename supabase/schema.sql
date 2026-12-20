-- Client Demo Hub & 1-Click Document Generator
-- Run this script in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- =============================================================================
-- 1. Tables
-- =============================================================================

create table if not exists public.client_demos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('clinic', 'boutique', 'agency')),
  business_name text not null,
  is_active boolean not null default true,
  contact jsonb not null default '{}'::jsonb,
  design jsonb not null default '{}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  demo_id uuid references public.client_demos(id) on delete set null,
  doc_type text not null check (doc_type in ('invoice', 'contract', 'terms')),
  doc_number text not null,
  client_details jsonb not null default '{}'::jsonb,
  project_details jsonb not null default '{}'::jsonb,
  pricing jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_client_demos_slug on public.client_demos(slug);
create index if not exists idx_client_demos_category on public.client_demos(category);
create index if not exists idx_documents_demo_id on public.documents(demo_id);
create index if not exists idx_documents_created_at on public.documents(created_at desc);

-- Auto-update updated_at on client_demos
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_client_demos_updated_at on public.client_demos;
create trigger trg_client_demos_updated_at
  before update on public.client_demos
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- 2. Grants & Row Level Security (RLS)
-- =============================================================================

grant usage on schema public to anon, authenticated;
grant select on table public.client_demos to anon;
grant select, insert, update, delete on table public.client_demos to authenticated;
grant select, insert, update, delete on table public.documents to authenticated;

alter table public.client_demos enable row level security;
alter table public.documents enable row level security;

-- Public read access ONLY for active demos
drop policy if exists "Public can read active client_demos" on public.client_demos;
create policy "Public can read active client_demos"
  on public.client_demos
  for select
  to anon, authenticated
  using (is_active = true);

-- Authenticated admin full CRUD on client_demos
drop policy if exists "Authenticated full access on client_demos" on public.client_demos;
create policy "Authenticated full access on client_demos"
  on public.client_demos
  for all
  to authenticated
  using (true)
  with check (true);

-- Authenticated admin full CRUD on documents
drop policy if exists "Authenticated full access on documents" on public.documents;
create policy "Authenticated full access on documents"
  on public.documents
  for all
  to authenticated
  using (true)
  with check (true);

-- =============================================================================
-- 3. Seed Data (3 Realistic Demos)
-- =============================================================================

insert into public.client_demos (slug, category, business_name, is_active, contact, design, content)
values
(
  'maruthi-homoeo-clinic',
  'clinic',
  'Maruthi Homoeo Care',
  true,
  '{
    "phone": "+91 98450 11223",
    "whatsapp": "919845011223",
    "email": "care@maruthihomoeo.example",
    "address": "42, 11th Main, Jayanagar 4th Block, Bengaluru 560011",
    "hours": "Mon–Sat: 9:30 AM – 1:30 PM & 5:00 PM – 8:30 PM",
    "maps_embed_url": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.613!2d77.5838!3d12.9279!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae15!2sJayanagar%204th%20Block%2C%20Bengaluru!5e0!3m2!1sen!2sin!4v1700000000000",
    "gstin": ""
  }'::jsonb,
  '{
    "primary_color": "#0f5c52",
    "accent_color": "#d97706",
    "font_heading": "Lora",
    "hero_layout": "split",
    "card_style": "rounded",
    "pages": ["home", "about", "services", "faq", "contact"],
    "show_sections": {
      "stats": true,
      "services": true,
      "about": true,
      "testimonials": true,
      "gallery": false,
      "map": true,
      "cta": true,
      "faq": true
    }
  }'::jsonb,
  '{
    "tagline": "Classical Homoeopathy & Holistic Family Care",
    "hero_headline": "Gentle, Root-Cause Healing for Every Generation",
    "hero_subheadline": "Personalized constitutional homoeopathy in Jayanagar for chronic allergies, skin conditions, thyroid balance, and pediatric immunity.",
    "hero_cta": "Book Consultation",
    "secondary_cta": "View Treatments",
    "hero_image": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80",
    "doctor_name": "Dr. Raghavendra Rao, BHMS, MD (Hom)",
    "stats": [
      { "label": "Years of Practice", "value": "16+" },
      { "label": "Families Treated", "value": "8,400+" },
      { "label": "Patient Rating", "value": "4.9/5" }
    ],
    "about_title": "Unrushed consultations focused on lasting recovery",
    "about_text": "At Maruthi Homoeo Care, every first visit lasts 45 minutes so we can understand your complete health history, sleep patterns, stress triggers, and family constitution before prescribing a single remedy.",
    "services_title": "Specialized Care Areas",
    "services": [
      { "name": "Allergy & Sinus Care", "description": "Long-term relief for allergic rhinitis, asthma, and seasonal congestion without drowsiness.", "duration": "45 min consult" },
      { "name": "Skin & Hair Disorders", "description": "Natural recovery protocols for eczema, psoriasis, chronic urticaria, and hair fall.", "duration": "40 min consult" },
      { "name": "Women''s Wellness & Thyroid", "description": "Gentle hormonal balance support for PCOS, thyroid concerns, and migraine relief.", "duration": "45 min consult" },
      { "name": "Pediatric Immunity", "description": "Safe, sweet-globule remedies for recurrent tonsils, ear infections, and low immunity.", "duration": "30 min consult" },
      { "name": "Joint & Lifestyle Care", "description": "Supportive management for arthritis stiffness, digestive acidity, and sleep issues.", "duration": "40 min consult" },
      { "name": "Online Video Follow-ups", "description": "Convenient follow-up consultations with couriered medicine kits across India.", "duration": "20 min call" }
    ],
    "testimonials": [
      { "name": "Meera Kulkarni", "role": "Parent, JP Nagar", "quote": "My daughter used to fall sick every single month. Within four months of treatment her immunity improved remarkably." },
      { "name": "Arun Prakash", "role": "Software Architect", "quote": "Dr. Rao listens with rare patience. My chronic sinusitis headaches have completely stopped after years of daily tablets." }
    ],
    "cta_title": "Ready to start your healing journey?",
    "cta_text": "Message us on WhatsApp to reserve an in-clinic or video consultation slot today."
  }'::jsonb
),
(
  'nishkama-jewelry',
  'boutique',
  'Nishkama Fine Jewelry',
  true,
  '{
    "phone": "+91 99001 44556",
    "whatsapp": "919900144556",
    "email": "concierge@nishkamajewels.example",
    "address": "18, Lavelle Road, Shanthala Nagar, Bengaluru 560001",
    "hours": "Tue–Sun: 11:00 AM – 7:30 PM (Private viewings by appointment)",
    "maps_embed_url": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.98!2d77.5993!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae16!2sLavelle%20Road%2C%20Bengaluru!5e0!3m2!1sen!2sin!4v1700000000001",
    "gstin": "29AABCN1234F1Z5"
  }'::jsonb,
  '{
    "primary_color": "#29201c",
    "accent_color": "#b48a4a",
    "font_heading": "Playfair Display",
    "hero_layout": "full-width",
    "card_style": "sharp",
    "pages": ["home", "catalog", "about", "contact"],
    "show_sections": {
      "stats": true,
      "services": true,
      "about": true,
      "testimonials": true,
      "gallery": true,
      "map": true,
      "cta": true
    }
  }'::jsonb,
  '{
    "tagline": "Heirloom Craftsmanship · Modern Silhouettes",
    "hero_headline": "Sculpted Gold & Uncut Diamonds for Quiet Luxury",
    "hero_subheadline": "Small-batch bridal trousseaus and everyday fine pieces handcrafted by third-generation karigars in South India.",
    "hero_cta": "Book Private Viewing",
    "secondary_cta": "Explore Collection",
    "hero_image": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=80",
    "stats": [
      { "label": "Artisan Families", "value": "24" },
      { "label": "Hallmark Purity", "value": "BIS 916" },
      { "label": "Custom Commissions", "value": "600+" }
    ],
    "about_title": "Crafted without haste, worn for decades",
    "about_text": "Each Nishkama piece begins as a hand-drawn gouache sketch and passes through master setters using ethically sourced gemstones and recycled 22K gold.",
    "services_title": "Signature Collections",
    "services": [
      { "name": "Kasu Temple Chokers", "description": "Antique matte 22K gold necklaces reimagined for lighter drape and contemporary styling.", "price": "From ₹1,45,000" },
      { "name": "Uncut Polki Studs", "description": "Rose-cut diamond earpieces framed in hand-engraved floral bezels.", "price": "From ₹68,000" },
      { "name": "Bridal Heirloom Sets", "description": "One-of-one wedding trousseaus designed collaboratively with your sari weave.", "price": "By Commission" },
      { "name": "Everyday Gold Stacks", "description": "Minimalist 18K cuffs, signet rings, and fine chains for effortless daily wear.", "price": "From ₹28,000" }
    ],
    "gallery": [
      { "title": "Deccan Gold Necklace", "image": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80" },
      { "title": "Solitaire Halo Ring", "image": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80" },
      { "title": "Pearl Drop Earrings", "image": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80" },
      { "title": "Artisan Bangles", "image": "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80" }
    ],
    "testimonials": [
      { "name": "Divya Menon", "role": "Bride, Indiranagar", "quote": "My wedding choker felt impossibly light yet looked like a museum heirloom. Everyone asked where it was crafted." },
      { "name": "Ananya Deshmukh", "role": "Architect, Sadashivanagar", "quote": "Their private studio appointment is calm, transparent on making charges, and refreshingly free of hard-selling." }
    ],
    "cta_title": "Experience the collection in person",
    "cta_text": "Reserve a quiet 60-minute viewing at our Lavelle Road atelier or request a curated video walkthrough."
  }'::jsonb
),
(
  'kinetik-digital-agency',
  'agency',
  'Kinetik Studio',
  true,
  '{
    "phone": "+91 97400 88990",
    "whatsapp": "919740088990",
    "email": "hello@kinetikstudio.example",
    "address": "3rd Floor, 100 Feet Road, Indiranagar, Bengaluru 560038",
    "hours": "Mon–Fri: 9:30 AM – 6:30 PM IST",
    "maps_embed_url": "",
    "gstin": "29AAFCK5678M1Z2"
  }'::jsonb,
  '{
    "primary_color": "#0f172a",
    "accent_color": "#4f46e5",
    "font_heading": "Plus Jakarta Sans",
    "hero_layout": "centered",
    "card_style": "rounded",
    "pages": ["home", "services", "work", "pricing", "contact"],
    "show_sections": {
      "stats": true,
      "services": true,
      "about": true,
      "testimonials": true,
      "gallery": true,
      "map": false,
      "cta": true
    }
  }'::jsonb,
  '{
    "tagline": "Product Design & Performance Web Studio",
    "hero_headline": "We turn ambitious startups into unmistakable digital brands.",
    "hero_subheadline": "Strategy, conversion-focused websites, and fast React engineering delivered in crisp 3-week sprints.",
    "hero_cta": "Start a Project",
    "secondary_cta": "See Our Work",
    "hero_image": "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=80",
    "stats": [
      { "label": "Products Shipped", "value": "52" },
      { "label": "Avg. Conversion Lift", "value": "+38%" },
      { "label": "Client Retention", "value": "91%" }
    ],
    "about_title": "Senior craft without agency bloat",
    "about_text": "You work directly with our principal designer and lead engineer from kickoff to deployment—zero handoff friction, clean Figma systems, and Lighthouse-fast codebases.",
    "services_title": "Capabilities",
    "services": [
      { "name": "Brand Identity & Systems", "description": "Distinctive logos, typographic hierarchy, and scalable design guidelines built for growth.", "tag": "Branding" },
      { "name": "High-Converting Websites", "description": "Editorial marketing sites built in React/Next.js with crisp motion and SEO foundations.", "tag": "Web" },
      { "name": "SaaS Product UI/UX", "description": "Clean dashboards, onboarding flows, and component libraries that reduce churn.", "tag": "Product" },
      { "name": "Performance & Analytics", "description": "Core Web Vitals tuning, funnel instrumentation, and iterative landing page experiments.", "tag": "Growth" }
    ],
    "gallery": [
      { "title": "FinTrack B2B SaaS Redesign", "image": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80" },
      { "title": "VoltEV Launch Experience", "image": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80" },
      { "title": "Northstar Commerce App", "image": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80" }
    ],
    "testimonials": [
      { "name": "Karthik Nair", "role": "Co-founder, FinTrack", "quote": "Kinetik shipped our new marketing site in 18 days and our demo bookings doubled the very next month." },
      { "name": "Elena Morris", "role": "VP Product, VoltEV", "quote": "Rare blend of sharp visual taste and disciplined engineering. Easily the smoothest studio sprint we have run." }
    ],
    "cta_title": "Have a launch on the calendar?",
    "cta_text": "Drop us a note on WhatsApp or email with your timeline and we will reply within one business day."
  }'::jsonb
)
on conflict (slug) do nothing;
