# Branding Guidelines

**Project:** ADCMS
**Brand:** Alejandrino Dental Clinic — *Healthy Smile & Cosmetic Excellence*
**Status:** Baseline (Stage 0)
**Related:** `UI-DESIGN-SOURCE-OF-TRUTH.md`, `UI-DESIGN-SYSTEM.md`, `../requirements/PROJECT-OVERVIEW.md`

---

## 1. Official logo

- **Path:** `assets/branding/clinic-logo.png` (PNG, 1730 × 831, RGB).
- A secondary source `assets/branding/clinic-logo.jpg` also exists.
- **The logo is a preserved project asset.** Do not regenerate, recolor, crop,
  stretch, or replace it. Do not commit derived files that alter the mark.
- If the file is ever missing, report it; do not fabricate a replacement.

### Usage

| Context | Rule |
| --- | --- |
| App header / login | Use the horizontal logo at a fixed height (e.g., 32–40 px), preserve aspect ratio |
| Favicon / small marks | Use an approved derivative only if provided by the clinic; otherwise omit |
| Documents / print | Place on a white background with clear space ≥ 0.5× logo height |
| Dark surfaces | Use only if the logo has sufficient contrast; otherwise place on white |
| Minimum clear space | ≥ 0.5× the logo height on all sides |

Do not place the logo on busy photography, distort it, add shadows/outlines, or
combine it with other marks.

---

## 2. Color palette

| Token | Hex | Intended use | Contrast notes |
| --- | --- | --- | --- |
| `brand-navy` | `#0B1085` | Primary text/brand, sidebar, headings | Excellent on white; use white text on navy |
| `brand-turquoise` | `#62E9D8` | Accents, highlights, selected states | Low contrast with white — never for body text on white |
| `brand-green` | `#19CB0D` | Success/positive (with semantic token) | Use darker semantic green for text |
| `brand-magenta` | `#FF0090` | Emphasis/accents only | Not for large text blocks; verify contrast |
| `neutral-50` | `#F5F7FA` | App background, cards | — |
| `white` | `#FFFFFF` | Surfaces | — |

### Semantic tokens (accessibility over brand purity)

Brand colors are not all contrast-safe for text. Use **semantic tokens** that may
differ from raw brand colors to meet WCAG 2.1 AA (4.5:1 normal text, 3:1 large text
and UI components):

| Semantic | Suggested value | Use |
| --- | --- | --- |
| `text-primary` | `#0B1085` / near-black | Body and headings |
| `text-muted` | `#4A5568` | Secondary text |
| `text-on-brand` | `#FFFFFF` | Text on navy |
| `action-primary` | `#0B1085` | Primary buttons/links |
| `action-primary-hover` | `#080C6B` | Hover |
| `focus-ring` | `#0B1085` (2px) + offset | Keyboard focus |
| `success` | `#0F7A08` (text) / `#19CB0D` (accent) | Success states |
| `warning` | `#8A5A00` / amber accent | Warnings |
| `danger` | `#B00020` | Errors, destructive |
| `info` | `#0B5FA5` | Informational |
| `appointment-pending` | amber | Pending payment/confirmation |
| `appointment-confirmed` | green | Confirmed |
| `appointment-in-progress` | turquoise/navy | In progress |
| `appointment-completed` | navy/muted | Completed |
| `appointment-cancelled` | gray | Cancelled/rejected/expired |
| `appointment-no-show` | magenta/danger | No-show |

> **Rule:** Never encode status by color alone. Pair with text labels and icons so
> color-blind users and grayscale print remain usable.

---

## 2.1 Approved UI baseline palette (v1.0)

The approved dashboard mock-up establishes the application UI palette, which supersedes
the earlier *proposed* palette for application screens while preserving the official logo
asset:

| Role | Baseline token | Value |
| --- | --- | --- |
| Sidebar | `sidebar.background` | `#0E2336` |
| Primary accent | `accent.teal` | `#078F8F` |
| Chart accent | `accent.chart` | `#329E98` |
| Workspace | `page.background` | `#FAFBFD` |
| Header | `page.headerBackground` | `#F0F5F9` |
| Primary text | `page.text` | `#0B1F33` |
| Muted text | `page.textMuted` | `#64748B` |

See `UI-DESIGN-SYSTEM.md` for the complete token set. The Stage 0 palette values remain
historic branding inputs, but application UI colors must come from the approved baseline.
The official logo asset is unchanged.

## 3. Typography

| Token | Choice | Use |
| --- | --- | --- |
| Font family | System UI stack / Inter (pending Stage 1 pinning) | UI text |
| `text-xs` | 0.75 rem / 1rem | Captions, helper |
| `text-sm` | 0.875 rem / 1.25rem | Tables, secondary |
| `text-base` | 1rem / 1.5rem | Body |
| `text-lg` | 1.125 rem / 1.75rem | Section headings |
| `text-2xl` | 1.5 rem / 2rem | Page titles |
| Weights | 400, 500, 600, 700 | Avoid relying on weight alone for meaning |

- Minimum body size 16 px; never below 12 px for essential data.
- Numeric/financial tables use tabular figures where available.
- Line length 60–80 characters for prose.

---

## 4. Spacing, shape, elevation

- Spacing scale: 4, 8, 12, 16, 24, 32, 48 px.
- Radius: 6–8 px for inputs/buttons; 12 px for cards.
- Elevation: subtle shadows only; avoid heavy drop shadows.
- Use whitespace and alignment over decorative cards (brief: no generic/excessive
  dashboard cards).

---

## 5. Iconography

- Use a single consistent icon set (e.g., Lucide via shadcn/ui).
- Icons supplement labels; do not replace essential text with icon-only controls
  unless an accessible name and tooltip exist.
- Status icons must match the semantic tokens above.

---

## 6. Component branding

| Component | Branding rule |
| --- | --- |
| Sidebar | Navy background, white/light text, turquoise active indicator |
| Primary button | Navy background, white text; hover darker |
| Secondary button | White/navy border; navy text |
| Destructive button | Danger color; requires confirmation |
| Links | Navy; underline on hover/focus |
| Tables | White surface, neutral-50 header, zebra optional and subtle |
| Status chips | Semantic colors + label + icon |
| Focus | Visible 2 px focus ring, never removed |

---

## 7. Voice and tone

- Professional, calm, healthcare-appropriate.
- Clear, plain language; avoid jargon in patient-facing text.
- Financial messages state amounts, currency (PHP) and consequences explicitly.
- Error messages say what happened and what to do next, without blame.

---

## 8. Accessibility commitments

- WCAG 2.1 AA target for the staff application.
- Contrast verified for all semantic tokens (not assumed from brand colors).
- Keyboard operable; visible focus; logical tab order.
- Forms have labels, descriptions and announced errors.
- Status not conveyed by color alone.
- Respect reduced-motion preferences.
- Zoom to 200% without loss of function.

---

## 9. Do / Don't

| Do | Don't |
| --- | --- |
| Preserve logo aspect ratio | Stretch or recolor the logo |
| Use semantic tokens for status | Use turquoise text on white for meaning |
| Pair color with text/icon | Rely on color alone |
| Keep dashboards functional | Add decorative card grids with no purpose |
| Use sky/navy for primary actions | Use magenta for large buttons/text |
| Test contrast | Assume brand hex values are accessible |
