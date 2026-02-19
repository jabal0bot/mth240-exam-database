# Design System: Arkived

## Brand Foundation

### Brand Personality
- **Tone:** Authoritative, Academic, Precise, "Secretive but Accessible"
- **Values:** Knowledge, Rigor, Advantage, Authenticity
- **Target Audience:** Engineering/STEM University Students
- **Visual Metaphor:** The "Permanent Record" / The Archive / The Perfect Notebook

## Color Palette

### Primary Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `--color-primary` | #1a1a1a | Ink Black - Primary text, borders, strong interaction elements |
| `--color-primary-hover` | #000000 | Deepest Black - Hover states |
| `--color-primary-light` | #333333 | Secondary text elements |

### Secondary Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `--color-secondary` | #2b5c8a | Blueprint Blue - Links, active states, focus rings |
| `--color-accent` | #d63031 | Stamp Red - "Actual Exam", errors, critical notices, strike-throughs |
| `--color-highlight` | #f1c40f | Highlighter Yellow - Text highlights, important badges |

### Neutral Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `--color-background` | #f0f0f0 | "Aged Paper" - Main page background |
| `--color-surface` | #ffffff | Cards, panels (crisp white paper) |
| `--color-surface-alt` | #e8e8e8 | Grid backgrounds, secondary panels |
| `--color-border` | #d1d1d1 | Dividers, grid lines, panel borders |

## Typography

### Font Families
```css
/* Authoritative Serif for Headlines */
--font-serif: 'Merriweather', 'Georgia', serif;

/* Technical Sans for UI */
--font-sans: 'Inter', system-ui, sans-serif;

/* Data/Code Monospace */
--font-mono: 'JetBrains Mono', 'Courier New', monospace;
```

### Type Scale
| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| H1 | 48px | 900 (Black) | 1.1 | Main Page Titles (Serif) |
| H2 | 32px | 700 (Bold) | 1.2 | Section Headers (Serif) |
| H3 | 24px | 600 (SemiBold)| 1.3 | Card Titles (Serif or Sans) |
| Body | 16px | 400 (Regular)| 1.6 | Main Reading Text (Sans) |
| Mono | 14px | 500 (Medium) | 1.5 | Metadata, Tags, Code |
| Small | 12px | 400 (Regular)| 1.4 | Captions, Footers |

## Spacing Scale
Based on an 4px/8px grid.

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 24px;
--space-6: 32px;
--space-8: 48px;
--space-12: 64px;
```

## Effects

### Shadows
Shadows should be sharp and directional, mimicking a light source on physical paper, not soft diffusions.
```css
--shadow-card: 2px 2px 0px 0px rgba(0,0,0,0.1); /* Hard shadow */
--shadow-hover: 4px 4px 0px 0px rgba(0,0,0,0.15); /* Lifted hard shadow */
```

### Borders
Borders are essential.
```css
--border-thin: 1px solid var(--color-border);
--border-thick: 2px solid var(--color-primary);
--radius-sm: 2px; /* Very slight rounding */
--radius-md: 4px;
```

## Component Patterns

### Button
- **Style:** Rectangular, often with a "stamped" look.
- **Primary:** Solid Black background, White text, Monospace font. Sharp corners or very slight radius (2px).
- **Secondary:** Transparent background, Thick Black border (2px), Black text. Hover: Grey fill.
- **Ghost:** Text only, underline on hover.

### Card (The "File")
- **Background:** White (`--color-surface`).
- **Border:** 1px solid `--color-border`.
- **Top Bar:** Often features a "tab" or a thick colored line (Blue or Red) at the top.
- **Texture:** subtle noise or grid pattern optional.

### Input
- **Background:** White.
- **Border:** 1px solid `--color-primary` (Dark).
- **Focus:** 2px solid `--color-secondary` (Blue).
- **Font:** Monospace input text implies data entry.

### The "Stamp"
- A visual element used for status ("COMPLETED", "VERIFIED", "NEW").
- Rotated slightly (-5deg to 5deg).
- Color: Stamp Red or Blueprint Blue.
- Font: Stencil or Grunge effect optional.
