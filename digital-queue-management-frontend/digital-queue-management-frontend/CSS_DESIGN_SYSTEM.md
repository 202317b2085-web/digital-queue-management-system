# DQMS Frontend CSS Design System

## Overview

This document describes the comprehensive CSS styling system implemented for the **Digital Queue Management System (DQMS)** frontend. The design system features a modern **light theme** with **dual/triple color tones**, smooth **animations**, and excellent **contrast** for accessibility.

---

## 📁 File Structure

```
src/
├── styles/
│   ├── index.css           # Master stylesheet imports
│   ├── theme.css           # Core design tokens & theme variables
│   ├── dashboard.css       # Dashboard & queue-related styles
│   └── navbar-auth.css     # Navigation & authentication styles
├── App.css                 # App wrapper styles
└── index.css               # Global root styles
```

---

## 🎨 Color Palette

### Primary Colors (Blue)
- **Primary**: `#2563eb` - Main brand color
- **Primary Light**: `#3b82f6` - Hover states
- **Primary Dark**: `#1e40af` - Pressed/active states

### Secondary Colors (Purple)
- **Secondary**: `#7c3aed` - Accent & highlights
- **Secondary Light**: `#a78bfa`
- **Secondary Dark**: `#5b21b6`

### Tertiary Colors (Pink/Magenta)
- **Accent**: `#ec4899` - Calls to action
- **Accent Light**: `#f472b6`
- **Accent Dark**: `#be185d`

### Semantic Colors
- **Success**: `#10b981` - Positive actions
- **Warning**: `#f59e0b` - Caution states
- **Danger**: `#ef4444` - Error states

### Neutral Colors
- **Dark**: `#0f172a` - Text
- **Gray Spectrum**: `#1e293b` → `#f8fafc` - Backgrounds & borders
- **Light**: `#ffffff` - Primary backgrounds

---

## 🎯 Design Tokens

### Spacing Scale
```css
--spacing-xs: 0.25rem    /* 4px */
--spacing-sm: 0.5rem     /* 8px */
--spacing-md: 1rem       /* 16px */
--spacing-lg: 1.5rem     /* 24px */
--spacing-xl: 2rem       /* 32px */
--spacing-2xl: 2.5rem    /* 40px */
--spacing-3xl: 3rem      /* 48px */
```

### Border Radius
```css
--radius-xs: 0.25rem     /* 4px */
--radius-sm: 0.375rem    /* 6px */
--radius-md: 0.5rem      /* 8px */
--radius-lg: 0.75rem     /* 12px */
--radius-xl: 1rem        /* 16px */
--radius-2xl: 1.5rem     /* 24px */
--radius-full: 9999px    /* Circular */
```

### Shadows
```css
--shadow-sm: 0 1px 3px rgba(0,0,0,0.1)
--shadow-md: 0 4px 6px rgba(0,0,0,0.1)
--shadow-lg: 0 10px 15px rgba(0,0,0,0.1)
--shadow-xl: 0 20px 25px rgba(0,0,0,0.1)
--shadow-2xl: 0 25px 50px rgba(0,0,0,0.15)
```

### Transitions
```css
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-base: 300ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-slow: 500ms cubic-bezier(0.4, 0, 0.2, 1)
```

---

## 🧩 Component Classes

### Tiles & Cards

#### Basic Tile
```html
<div class="tile">
  Content here
</div>
```

#### Colored Tile Variants
```html
<!-- Primary Tile -->
<div class="tile tile-primary">Primary Content</div>

<!-- Secondary Tile -->
<div class="tile tile-secondary">Secondary Content</div>

<!-- Success Tile -->
<div class="tile tile-success">Success Content</div>

<!-- Warning Tile -->
<div class="tile tile-warning">Warning Content</div>

<!-- Danger Tile -->
<div class="tile tile-danger">Error Content</div>
```

#### Tile Structure
```html
<div class="tile tile-primary">
  <div class="tile-header">
    <h3 class="tile-header-title">Header Title</h3>
    <span class="tile-header-icon">📊</span>
  </div>
  
  <div class="tile-content">
    Main content goes here
  </div>
  
  <div class="tile-footer">
    <span>Footer info</span>
    <button class="btn btn-primary">Action</button>
  </div>
</div>
```

### Stat Cards

```html
<div class="stat-card">
  <div class="stat-icon">📈</div>
  <div class="stat-label">Total Customers</div>
  <div class="stat-value">1,245</div>
  <div class="stat-change positive">↑ 12% from last month</div>
</div>
```

### Badges

```html
<!-- Color variants -->
<span class="badge badge-primary">Primary</span>
<span class="badge badge-secondary">Secondary</span>
<span class="badge badge-success">Success</span>
<span class="badge badge-warning">Warning</span>
<span class="badge badge-danger">Danger</span>
<span class="badge badge-accent">Accent</span>
```

### Buttons

```html
<!-- Primary Button -->
<button class="btn btn-primary">Primary</button>

<!-- Secondary Button -->
<button class="btn btn-secondary">Secondary</button>

<!-- Outline Button -->
<button class="btn btn-outline">Outline</button>

<!-- Ghost Button -->
<button class="btn btn-ghost">Ghost</button>

<!-- Success Button -->
<button class="btn btn-success">Success</button>

<!-- Danger Button -->
<button class="btn btn-danger">Danger</button>

<!-- Button Sizes -->
<button class="btn btn-primary btn-sm">Small</button>
<button class="btn btn-primary">Normal</button>
<button class="btn btn-primary btn-lg">Large</button>

<!-- Full Width -->
<button class="btn btn-primary btn-block">Full Width</button>

<!-- Disabled -->
<button class="btn btn-primary" disabled>Disabled</button>
```

### Forms

```html
<form class="dqms-form">
  <div class="form-group">
    <label class="form-label required">Service Type</label>
    <select class="form-select">
      <option>Select a service</option>
      <option>Deposit</option>
      <option>Withdrawal</option>
    </select>
  </div>
  
  <div class="form-group">
    <label class="form-label">Message</label>
    <textarea class="form-textarea" rows="4"></textarea>
    <small class="form-help">Enter additional details</small>
  </div>
  
  <div class="form-group">
    <input type="text" class="form-input" placeholder="Search...">
  </div>
  
  <div class="form-error" style="display:none;">Error message here</div>
</form>
```

### Lists

```html
<div class="list-item">
  <div class="list-item-icon">👤</div>
  <div class="list-item-content">
    <div class="list-item-title">Item Title</div>
    <div class="list-item-subtitle">Subtitle info</div>
  </div>
</div>
```

### Alerts & Toasts

```html
<!-- Alert -->
<div class="alert alert-primary">
  <div class="alert-icon">ℹ️</div>
  <div class="alert-content">
    <div class="alert-title">Info Title</div>
    <div class="alert-message">Alert message content</div>
  </div>
</div>

<!-- Toast -->
<div class="toast toast-success">
  <div class="toast-icon">✓</div>
  <div class="toast-content">
    <div class="toast-title">Success!</div>
    <div class="toast-message">Operation completed</div>
  </div>
</div>
```

### Progress Bars

```html
<div class="progress">
  <div class="progress-bar" style="width: 45%"></div>
</div>

<!-- With color variant -->
<div class="progress">
  <div class="progress-bar progress-bar-success" style="width: 75%"></div>
</div>
```

### Tables

```html
<div class="table-container">
  <table>
    <thead>
      <tr>
        <th>Token#</th>
        <th>Service</th>
        <th>Status</th>
        <th>Wait Time</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>001</td>
        <td>Deposit</td>
        <td><span class="badge badge-success">Active</span></td>
        <td>5 mins</td>
      </tr>
    </tbody>
  </table>
</div>
```

---

## ✨ Animations

### Built-in Animations

```css
/* Fade In */
.fade-in { animation: fadeIn 300ms ease-out; }

/* Slide Up */
.slide-up { animation: slideUp 300ms ease-out; }

/* Pulse */
.pulse { animation: pulse 2s ease-in-out infinite; }

/* Bounce */
.bounce { animation: bounce 1s ease-in-out infinite; }

/* Scale Pulse */
.scale-pulse { animation: scalePulse 2s ease-in-out infinite; }

/* Glow */
.glow { animation: glow 2s ease-in-out infinite; }

/* Rotate (Spinner) */
.rotate { animation: rotate 1s linear infinite; }

/* Shimmer (Loading) */
.shimmer-loading { animation: shimmer 2s infinite; }
```

### Using Animations

```html
<!-- Fade in on load -->
<div class="tile fade-in">
  Queue Information
</div>

<!-- Pulsing stat -->
<div class="stat-value pulse">156</div>

<!-- Loading skeleton -->
<div class="skeleton-tile shimmer-loading"></div>

<!-- Spinning icon -->
<div class="rotate" style="font-size: 2rem;">⏳</div>
```

---

## 🎭 Dashboard Layout Examples

### Stats Section
```html
<div class="stats-section">
  <div class="stat-card">
    <div class="stat-icon">👥</div>
    <div class="stat-label">Total Customers</div>
    <div class="stat-value">1,245</div>
    <div class="stat-change positive">↑ 12%</div>
  </div>
  
  <div class="stat-card">
    <div class="stat-icon">⏳</div>
    <div class="stat-label">Avg Wait Time</div>
    <div class="stat-value">8 mins</div>
    <div class="stat-change negative">↓ 3%</div>
  </div>
</div>
```

### Queue Display
```html
<div class="queue-container">
  <div class="queue-header">
    <h2 class="queue-title">Current Queue</h2>
    <div class="queue-status">
      <span class="queue-count">12 Waiting</span>
    </div>
  </div>
  
  <div class="queue-item active">
    <div class="queue-item-number">001</div>
    <div class="queue-item-info">
      <div class="queue-item-service">Deposit</div>
      <div class="queue-item-time">At Counter 2</div>
    </div>
    <span class="badge badge-primary">Active</span>
  </div>
</div>
```

### Token Display
```html
<div class="token-display">
  <div class="token-display-content">
    <div class="token-service">DEPOSIT SERVICE</div>
    <div class="token-number">001</div>
    <div class="token-counter">
      <div class="token-counter-label">Go to Counter</div>
      <div class="token-counter-number">2</div>
    </div>
  </div>
</div>
```

---

## 📐 Grid Layouts

### Grid Classes

```html
<!-- Auto-fit grid (responsive) -->
<div class="tiles-grid">
  <div class="tile">Tile 1</div>
  <div class="tile">Tile 2</div>
  <div class="tile">Tile 3</div>
</div>

<!-- 2-column grid -->
<div class="tiles-grid-2">
  <div class="tile">Left</div>
  <div class="tile">Right</div>
</div>

<!-- 3-column grid -->
<div class="tiles-grid-3">
  <div class="tile">1</div>
  <div class="tile">2</div>
  <div class="tile">3</div>
</div>

<!-- Dashboard main layout -->
<div class="dashboard-main">
  <div>Main Content (2fr)</div>
  <div>Sidebar (1fr)</div>
</div>
```

---

## 🔧 Utility Classes

### Text Utilities
```html
<div class="text-center">Centered</div>
<div class="text-primary">Primary color text</div>
<div class="text-success">Success text</div>
<div class="font-bold">Bold text</div>
<div class="truncate">Long text that will be truncated...</div>
```

### Spacing Utilities
```html
<div class="mt-md">Margin top</div>
<div class="mb-lg">Margin bottom</div>
<div class="p-xl">Padding</div>
<div class="gap-lg">Gap (for flex)</div>
```

### Flexbox Utilities
```html
<div class="flex">Display flex</div>
<div class="flex-col">Flex column</div>
<div class="flex-center">Center items</div>
<div class="flex-between">Space between</div>
<div class="inline-flex">Inline flex</div>
```

### Other Utilities
```html
<div class="w-full">Full width</div>
<div class="rounded-lg">Rounded corners</div>
<div class="shadow-lg">Shadow</div>
<div class="cursor-pointer">Pointer cursor</div>
<div class="opacity-50">50% opacity</div>
</div>
```

---

## 📱 Responsive Breakpoints

### Mobile First Approach
```css
/* Mobile (0px - 640px) - Default */
.tiles-grid { grid-template-columns: 1fr; }

/* Tablet (641px - 1024px) */
@media (min-width: 641px) {
  .tiles-grid { grid-template-columns: repeat(2, 1fr); }
}

/* Desktop (1025px+) */
@media (min-width: 1025px) {
  .tiles-grid { grid-template-columns: repeat(3, 1fr); }
}
```

---

## ♿ Accessibility Features

### Focus Styles
All interactive elements have clear focus indicators:
```css
*:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}
```

### High Contrast Mode Support
```css
@media (prefers-contrast: more) {
  .tile { border-width: 2px; }
}
```

### Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; }
}
```

---

## 🎯 Implementation Guide

### 1. Import Styles in Your Component
```javascript
import './styles/theme.css';
import './styles/dashboard.css';
```

Or use the master import:
```javascript
import './App.css';  // Already imports all styles
```

### 2. Apply Classes to JSX Elements
```jsx
export const Dashboard = () => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
      </div>
      
      <div className="stats-section">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-label">Metric</div>
          <div className="stat-value">123</div>
        </div>
      </div>
      
      <div className="tiles-grid">
        <div className="tile tile-primary">
          <h3>Section 1</h3>
        </div>
        <div className="tile tile-secondary">
          <h3>Section 2</h3>
        </div>
      </div>
    </div>
  );
};
```

### 3. Customize Colors with CSS Variables
```css
:root {
  --primary-color: #2563eb;  /* Change brand color */
}
```

---

## 📊 Color Combinations

### Light Theme Combinations
- **Primary + Secondary**: Blue + Purple (Modern, Professional)
- **Primary + Accent**: Blue + Pink (Energetic, Modern)
- **Secondary + Accent**: Purple + Pink (Creative, Contemporary)

### Best Practices
✅ Use primary color for main actions  
✅ Use secondary for highlights  
✅ Use semantic colors (success, warning, danger) for status  
✅ Maintain contrast ratio of at least 4.5:1 for text  
✅ Test with colorblind simulation tools  

---

## 🚀 Performance Tips

1. **CSS Variables**: All values use CSS custom properties for easy theming
2. **Transitions**: Use `transition-fast` for responsive UI
3. **Animations**: Animations are subtle and respect `prefers-reduced-motion`
4. **Shadows**: Use layered shadows for depth without excessive blur
5. **Grid**: Use CSS Grid for responsive layouts without media queries

---

## 🔗 References

- CSS Variables: `theme.css`
- Animations: `theme.css` (lines 250-400)
- Components: `dashboard.css`, `navbar-auth.css`
- Responsive: Media queries in all CSS files

---

## 📝 Notes

- All colors meet WCAG AA accessibility standards
- Light theme with excellent contrast for readability
- Smooth animations without compromising performance
- Mobile-first responsive design
- BEM-inspired class naming for clarity

---

**Last Updated**: December 10, 2025  
**Version**: 1.0  
**Design System**: DQMS Modern Light Theme
