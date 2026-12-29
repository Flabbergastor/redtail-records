# Redtail Records — Design System & Anti-AI-Slop Rules

Every color, typeface, border, and animation in Redtail Records must feel like a handcrafted **Tactile Detective Desk & Financial Forensic Game** — never generic SaaS or AI-generated boilerplate.

## 1. Typography (Ban Default UI Fonts)
- **Display / Headings:** `Fraunces` (`font-display`) — editorial soft serif with tight negative tracking (`-0.025em`) and `1.1` line-height for forensic case titles and certificates.
- **Body / UI:** `Plus Jakarta Sans` (`font-sans`) — crisp geometric grotesque for case briefings, glossary definitions, and form controls.
- **Ledgers / IPs / Math / Timestamps:** `IBM Plex Mono` (`font-mono`) — banking-ledger monospace with `tabular-nums`.
- **Rubber Stamps & Exhibit Headers:** `Special Elite` (`font-stamp`) — vintage typewriter stamp face reserved for `EXHIBIT LOCKED`, exhibit headers, and stamps.
- Never use `Inter`, `Roboto`, or `Arial`. Never write oversized tracked-all-caps eyebrows (`tracking-[0.2em]`).

## 2. Color Roles (Give Every Color a Job)
- **`#F5E8D2` (Warm Cream):** Primary page canvas.
- **`#FFFDF9` / `#FAF0DC` (Archival Ivory / Manila):** Real physical exhibits, bank statements, invoices, and case dossiers.
- **`#282D2C` (Ink Charcoal):** Primary ink, header surface, hairline borders, and the physical Case Room desk mat. Never invent muddy off-black shades (`#0E1110`, `#141817`, `#191D1C`, `#1D2120`, `#222625`).
- **`#CF5F32` (Fox Orange):** Primary call-to-action buttons, active nav bottom rule, and interactive focus only.
- **`#A23A2A` (Rust Red):** Red flags, mistake alerts, and rubber stamps (`EXHIBIT LOCKED`).
- **`#E77F50` (Warm Coral):** Subtle secondary warm highlights on dark surfaces.
- **`#2E6F40` (Forest Green):** Verified clues and cleared case verdicts (`70%+`).

## 3. Hard Anti-AI-Slop Bans
1. **No purple/indigo gradients or neon glow halos** (`shadow-[0_0_...]`, `animate-pulse-glow`, radial blur blobs).
2. **No `<Sparkles />` icons** anywhere in UI components.
3. **No fake pulsing live/recording dots** or decorative `//` sci-fi status pills.
4. **No symmetrical 3-card-in-a-row boilerplate** below the hero; break center alignment with asymmetric editorial hierarchy and real interactive product context.
5. **No card-in-card-in-card nesting**; separate content with clean `1px` hairlines (`border-ink-charcoal/20`), deliberate whitespace, and sharp `2px` paper borders where an artifact represents a physical document.

## 4. Light & Dark Mode
- **Light Mode (Warm Archival Desk):** `#F5E8D2` Warm Cream canvas with `#FFFDF9` / `#FAF0DC` paper surfaces and `#282D2C` charcoal ink.
- **Dark Mode (Noir Midnight Desk):** `#1E2221` canvas with `#282D2C` / `#343A39` desk surfaces, `#F5E8D2` warm cream ink, `#E77F50` accents, and `#6EE7A0` verified states (`html[data-theme="dark"]`, stored in `redtail_theme_v1` with zero PII).
- **`.preserve-paper` Exemption:** Physical exhibits (bank statements, invoices, receipts, texts, emails), Finnick logo badges, and printable certificates always preserve authentic `#FFFDF9` paper surfaces in both modes.

