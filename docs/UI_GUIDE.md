# UI Guide: InsightIQ Design System

This document outlines the design language, color palettes, and component guidelines for **InsightIQ – AI Operations Consultant**.

---

## Design Principles
1. **Recruiter-Impressive SaaS Aesthetic**: The UI must look like a high-end enterprise SaaS dashboard, not a basic academic project.
2. **Actionable Visual Hierarchy**: Keep the focus on business metrics, health status, and consultant-like recommendations rather than complex decorative clutter.
3. **Structured & Spaced**: Use ample white space, standard padding (`p-6` for page content, `p-4` or `p-5` for cards), rounded corners, and subtle shadows.
4. **Light Theme Preference**: White backgrounds, light-gray canvas surfaces, dark slate typography, and professional blue accents.

---

## Theme & Typography

### Typography
- **Primary Font**: `Inter`, `system-ui`, or standard sans-serif.
- **Font Sizes**:
  - Headings: `text-2xl` / `text-3xl` for page headers, semi-bold or bold.
  - Subheaders/Sections: `text-lg` / `text-xl`, medium weight.
  - Body: `text-sm` / `text-base` for descriptions, table data, and cards.
  - Microcopy/Badges: `text-xs`, bold/uppercase where appropriate.

---

## Color Palette (Tailwind Configurations)

| Token Name | Tailwind Class (Text/Bg) | Color Hex (Approx.) | Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas** | `bg-slate-50` | `#F8FAFC` | Main application background |
| **Surface** | `bg-white` | `#FFFFFF` | Cards, tables, sidebars, main panels |
| **Border** | `border-slate-200` | `#E2E8F0` | Dividers, card frames, input outlines |
| **Primary (Navy)** | `text-slate-900`, `bg-slate-900` | `#0F172A` | Sidebar, primary headers, dark buttons |
| **Accent (Blue)** | `text-blue-600`, `bg-blue-600` | `#2563EB` | Active states, icons, primary CTA, links |
| **Success (Green)** | `text-emerald-600`, `bg-emerald-50` | `#059669` | High Health Score, positive metrics, clean status |
| **Warning (Yellow)** | `text-amber-600`, `bg-amber-50` | `#D97706` | Missing data, mid-tier health, attention required |
| **Danger (Red)** | `text-rose-600`, `bg-rose-50` | `#E11D48` | Low Health Score, severe anomalies, error alerts |

---

## Component Guidelines

### 1. Rounded Cards
All cards should share the same roundness and shadow styles:
- **Classes**: `bg-white rounded-xl border border-slate-200 shadow-sm p-6`
- **Hover Micro-interaction**: `hover:shadow-md transition-all duration-200` (subtle and smooth)

### 2. Side Navigation Panel
- **Sidebar Background**: Dark Navy (`bg-slate-900` or `bg-slate-950`).
- **Sidebar Text**: Gray-blue/light text (`text-slate-400`).
- **Active Navigation State**: Highlight with a light background and bright blue indicator (`bg-slate-800 text-white font-medium`).
- **Layout**: Fixed on left, height `h-screen`, width `w-64`.

### 3. Top Navbar
- **Height**: Fixed height (`h-16`).
- **Placement**: Sticky/fixed at top.
- **Surface**: Translucent blurred effect or clean white `bg-white/80 backdrop-blur-md border-b border-slate-200`.

### 4. Badges (Column Types, Alert Priority)
Badges must use muted backgrounds with contrasting bold text:
- **Info/String**: `bg-blue-50 text-blue-700 border border-blue-200 text-xs px-2 py-0.5 rounded-full font-medium`
- **Integer/Float**: `bg-purple-50 text-purple-700 border border-purple-200 text-xs px-2 py-0.5 rounded-full font-medium`
- **Date**: `bg-teal-50 text-teal-700 border border-teal-200 text-xs px-2 py-0.5 rounded-full font-medium`
- **Critical/High Priority**: `bg-rose-50 text-rose-700 border border-rose-200 text-xs px-2 py-0.5 rounded-full font-medium`
- **Medium Priority**: `bg-amber-50 text-amber-700 border border-amber-200 text-xs px-2 py-0.5 rounded-full font-medium`
- **Low Priority**: `bg-slate-100 text-slate-700 border border-slate-200 text-xs px-2 py-0.5 rounded-full font-medium`

---

## Interactive & State Guidelines
- **Input Fields**: Focus state must have a clear blue ring: `focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all`.
- **Button CTA**: Subtle scaling and opacity changes on hover: `hover:bg-blue-700 active:scale-[0.98] transition-all`.
- **Clean Empty States**: Use simple, friendly graphic icons (via Lucide React) and descriptive helpers when files have not been uploaded.
