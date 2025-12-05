# Amazon Product Listing Optimizer - Design Guidelines

## Design Approach

**System Selected**: Linear + Material Design hybrid
**Rationale**: This is a utility-focused productivity tool requiring clarity, efficiency, and data density. Linear's clean aesthetics combined with Material Design's structured components create an optimal environment for comparison-heavy workflows.

## Core Design Principles

1. **Data Clarity First**: Every design decision prioritizes readability and scanability of product data
2. **Focused Workflow**: Minimize distractions to support the optimization task flow
3. **Professional Polish**: Clean, modern interface that conveys reliability and expertise

---

## Typography

**Primary Font**: Inter (via Google Fonts CDN)
- Headings (h1): text-3xl font-semibold
- Headings (h2): text-2xl font-semibold
- Headings (h3): text-xl font-medium
- Body text: text-base font-normal
- Labels: text-sm font-medium
- Metadata/timestamps: text-xs text-gray-600

**Secondary Font**: JetBrains Mono (for ASINs and technical data)

---

## Layout System

**Spacing Units**: Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-6 or p-8
- Section spacing: mb-8 or mb-12
- Form element gaps: gap-4
- Card spacing: space-y-6

**Container Widths**:
- Main application: max-w-7xl mx-auto
- Comparison cards: Equal 50% split with gap-6
- History table: Full width within container

---

## Component Library

### Navigation
Top navigation bar with:
- Logo/app name (left)
- Primary navigation links (center): "Optimize" | "History"
- User menu/settings (right)
- Height: h-16, fixed position with border-b

### Input Section
Prominent ASIN input card:
- Centered card with max-w-2xl
- Large search input with icon (Heroicons: MagnifyingGlassIcon)
- Primary action button: "Optimize Listing"
- Helper text below input: "Enter Amazon ASIN (e.g., B07H65KP63)"
- Loading state with spinner during processing

### Comparison View (Side-by-Side)
Grid layout: grid-cols-2 gap-6
**Left Card - Original**:
- Header: "Original Listing" with Amazon icon
- Sections: Title, Bullet Points (list), Description
- Neutral background: bg-gray-50

**Right Card - Optimized**:
- Header: "AI-Optimized Listing" with sparkle icon
- Same sections as original
- Highlight background: bg-blue-50
- New keywords section with pill badges
- "Copy" buttons for each section

**Visual Differentiation**:
- Use subtle borders and rounded corners (rounded-lg)
- Section headers with text-sm uppercase tracking-wide
- Content areas with adequate whitespace (p-6)

### History Page
**Layout**:
- Page header with title and total count
- Filter/search bar (search by ASIN)
- Data table with columns:
  - ASIN (monospace font)
  - Original Title (truncated)
  - Optimized Title (truncated) 
  - Keywords Generated
  - Date/Time
  - Actions (View Details button)

**Table Styling**:
- Striped rows (odd:bg-gray-50)
- Hover state (hover:bg-gray-100)
- Sticky header
- Pagination at bottom

### Cards & Data Displays
All content cards follow:
- White background (bg-white)
- Border: border border-gray-200
- Shadow: shadow-sm hover:shadow-md transition
- Rounded corners: rounded-lg
- Internal padding: p-6

### Forms
- Input fields: Full width, h-12, rounded-md borders
- Focus state: ring-2 ring-blue-500
- Labels: Above inputs with mb-2
- Error messages: text-red-600 text-sm below inputs

### Buttons
**Primary**: bg-blue-600 text-white px-6 py-3 rounded-md font-medium
**Secondary**: bg-white border-2 border-gray-300 px-6 py-3 rounded-md
**Icon buttons**: Square 40x40 with centered icon

### Status Indicators
- Success: Green badge with checkmark icon
- Error: Red badge with X icon  
- Processing: Blue badge with animated spinner
- Info: Gray badge with info icon

### Empty States
When no data exists:
- Centered illustration placeholder
- Helpful message: "No optimizations yet"
- CTA button to start first optimization

---

## Page Layouts

### Main Optimization Page
1. Top navigation
2. Hero input section (centered, max-w-2xl, mt-16)
3. Results section (appears after optimization):
   - Two-column comparison grid
   - Action buttons below (Save, Download, Reset)

### History Page
1. Top navigation
2. Page header with search/filter (max-w-7xl, mt-8)
3. Data table (full width)
4. Pagination footer

---

## Icons
**Library**: Heroicons (via CDN)
**Key Icons**:
- MagnifyingGlassIcon (search)
- SparklesIcon (AI optimization)
- ClockIcon (history)
- DocumentDuplicateIcon (copy)
- CheckCircleIcon (success)
- ExclamationCircleIcon (error)

---

## Animations
**Minimal Use Only**:
- Loading spinner during API calls
- Smooth transitions on card hover (transition-shadow duration-200)
- Fade-in for comparison results (animate-fade-in)
- No scroll-based or decorative animations

---

## Error Handling UI
Toast notifications (top-right):
- Error toast: Red background with icon and message
- Success toast: Green background 
- Auto-dismiss after 5 seconds
- Stacking for multiple notifications

Inline error states:
- Invalid ASIN: Red border on input + error message below
- Scraping failure: Alert banner above results area
- AI failure: Warning card with retry button

---

## Responsive Behavior
- Desktop (lg): Two-column comparison
- Tablet (md): Two-column comparison (narrower)
- Mobile (base): Single column stacked layout
- Navigation: Hamburger menu on mobile
- Table: Horizontal scroll on mobile

---

## Accessibility
- High contrast text (WCAG AA minimum)
- Focus indicators on all interactive elements
- Semantic HTML structure
- ARIA labels for icon-only buttons
- Keyboard navigation support throughout