# DQMS CSS - Quick Implementation Guide

## 🚀 Quick Start

### Import in Your App
```javascript
// App.js
import './App.css';  // This imports all styles including theme.css
```

---

## 📦 Common Component Patterns

### 1. Dashboard Header
```jsx
<div className="dashboard-container">
  <div className="dashboard-header">
    <div className="dashboard-header-content">
      <h1>Admin Dashboard</h1>
      <p className="dashboard-header-subtitle">System Overview</p>
    </div>
    <div className="dashboard-actions">
      <button className="btn btn-primary">Refresh</button>
      <button className="btn btn-outline">Settings</button>
    </div>
  </div>
</div>
```

### 2. Stats Cards
```jsx
<div className="stats-section">
  <div className="stat-card">
    <div className="stat-icon">👥</div>
    <div className="stat-label">Total Tokens Today</div>
    <div className="stat-value">485</div>
    <div className="stat-change positive">↑ 15% increase</div>
  </div>
  
  <div className="stat-card">
    <div className="stat-icon">⏱️</div>
    <div className="stat-label">Average Wait Time</div>
    <div className="stat-value">12 mins</div>
    <div className="stat-change negative">↓ 8% decrease</div>
  </div>
</div>
```

### 3. Queue Item
```jsx
<div className="queue-container">
  <div className="queue-header">
    <h2 className="queue-title">Queue Status</h2>
    <div className="queue-count">45 Waiting</div>
  </div>
  
  <div className="queue-item active">
    <div className="queue-item-number">001</div>
    <div className="queue-item-info">
      <div className="queue-item-service">DEPOSIT</div>
      <div className="queue-item-time">Serving at Counter 1</div>
    </div>
    <span className="badge badge-success">Active</span>
  </div>
</div>
```

### 4. Token Display (Large)
```jsx
<div className="token-display">
  <div className="token-display-content">
    <div className="token-service">DEPOSIT SERVICE</div>
    <div className="token-number">045</div>
    <div className="token-counter">
      <div className="token-counter-label">Please Go To</div>
      <div className="token-counter-number">3</div>
    </div>
  </div>
</div>
```

### 5. Form
```jsx
<form className="dqms-form">
  <div className="form-group">
    <label className="form-label required">Select Service</label>
    <select className="form-select">
      <option value="">Choose a service</option>
      <option value="DEPOSIT">Deposit</option>
      <option value="WITHDRAWAL">Withdrawal</option>
    </select>
  </div>
  
  <div className="form-group">
    <label className="form-label">Branch</label>
    <select className="form-select">
      <option value="">Select branch</option>
      <option value="1">Main Branch</option>
      <option value="2">North Branch</option>
    </select>
  </div>
  
  <button type="submit" className="btn btn-primary btn-block">
    Take Token
  </button>
</form>
```

### 6. Data Table
```jsx
<div className="table-container">
  <table>
    <thead>
      <tr>
        <th>Token#</th>
        <th>Service</th>
        <th>Status</th>
        <th>Wait Time</th>
        <th>Counter</th>
      </tr>
    </thead>
    <tbody>
      <tr className="table-row-active">
        <td>001</td>
        <td>DEPOSIT</td>
        <td><span className="badge badge-success">Active</span></td>
        <td>5 mins</td>
        <td>Counter 1</td>
      </tr>
      <tr>
        <td>002</td>
        <td>WITHDRAWAL</td>
        <td><span className="badge badge-primary">Waiting</span></td>
        <td>8 mins</td>
        <td>-</td>
      </tr>
    </tbody>
  </table>
</div>
```

### 7. Navigation Bar
```jsx
<nav className="navbar">
  <div className="navbar-container">
    <div className="navbar-brand">
      <div className="navbar-logo">DQ</div>
      Digital Queue Management
    </div>
    
    <div className="navbar-menu">
      <div className="navbar-item active">Dashboard</div>
      <div className="navbar-item">Queue</div>
      <div className="navbar-item">Reports</div>
    </div>
    
    <div className="navbar-actions">
      <button className="navbar-action-btn">
        🔔
        <span className="navbar-notification-badge">3</span>
      </button>
      
      <div className="navbar-user">
        <div className="navbar-user-avatar">JD</div>
        <div className="navbar-user-info">
          <div className="navbar-user-name">John Doe</div>
          <div className="navbar-user-role">Admin</div>
        </div>
      </div>
    </div>
  </div>
</nav>
```

### 8. Alert Messages
```jsx
<div className="alert alert-success">
  <div className="alert-icon">✓</div>
  <div className="alert-content">
    <div className="alert-title">Success!</div>
    <div className="alert-message">Token created successfully</div>
  </div>
</div>

<div className="alert alert-danger">
  <div className="alert-icon">✕</div>
  <div className="alert-content">
    <div className="alert-title">Error</div>
    <div className="alert-message">Failed to process request</div>
  </div>
</div>
```

### 9. Tiles with Icons
```jsx
<div className="tiles-grid">
  <div className="tile tile-primary">
    <div className="tile-header">
      <h3 className="tile-header-title">Total Queues</h3>
      <span className="tile-header-icon">📊</span>
    </div>
    <div className="tile-content">
      <p>15 active queues across all branches</p>
      <p style={{fontSize: '2rem', fontWeight: '700', color: 'var(--primary-color)'}}>
        15
      </p>
    </div>
    <div className="tile-footer">
      <small>Updated 2 mins ago</small>
      <button className="btn btn-sm btn-ghost">View Details</button>
    </div>
  </div>
  
  <div className="tile tile-success">
    <div className="tile-header">
      <h3 className="tile-header-title">Tokens Today</h3>
      <span className="tile-header-icon">✓</span>
    </div>
    <div className="tile-content">
      <p>Completed tokens today</p>
      <p style={{fontSize: '2rem', fontWeight: '700', color: 'var(--success-color)'}}>
        485
      </p>
    </div>
  </div>
</div>
```

### 10. Loading States
```jsx
// Loading skeleton
<div className="skeleton-tile shimmer-loading"></div>

// Loading spinner
<div className="spinner-container">
  <div className="spinner spinner-md"></div>
  <p>Loading data...</p>
</div>

// Pulsing element
<div className="stat-value pulse">156</div>

// Bouncing animation
<div style={{fontSize: '3rem'}} className="bounce">⏳</div>
```

### 11. Empty State
```jsx
<div className="empty-state">
  <div className="empty-state-icon">📭</div>
  <h3 className="empty-state-title">No Tokens Available</h3>
  <p className="empty-state-message">
    There are no tokens in the queue right now. 
    Come back later or select a different service.
  </p>
  <button className="btn btn-primary">Go Back</button>
</div>
```

### 12. Modal/Dialog
```jsx
<div className="modal-overlay">
  <div className="modal">
    <div className="modal-header">
      <h2 className="modal-title">Confirm Action</h2>
    </div>
    <div className="modal-body">
      <p>Are you sure you want to proceed?</p>
    </div>
    <div className="modal-footer">
      <button className="btn btn-outline">Cancel</button>
      <button className="btn btn-danger">Confirm</button>
    </div>
  </div>
</div>
```

---

## 🎨 Color Usage Guide

### For Status Indicators
```jsx
// Success - Completed/Active tokens
<span className="badge badge-success">Active</span>
<div className="tile tile-success">✓ Completed</div>

// Warning - Pending/Waiting
<span className="badge badge-warning">Waiting</span>

// Danger - Error/Cancelled
<span className="badge badge-danger">Cancelled</span>

// Primary - Information
<span className="badge badge-primary">Info</span>

// Secondary - Secondary information
<span className="badge badge-secondary">Secondary</span>
```

### Button Usage
```jsx
// Primary action (main CTA)
<button className="btn btn-primary">Submit</button>

// Secondary action
<button className="btn btn-secondary">Secondary</button>

// Confirm positive action
<button className="btn btn-success">Approve</button>

// Confirm destructive action
<button className="btn btn-danger">Delete</button>

// Warning action
<button className="btn btn-warning">Caution</button>

// Simple text button
<button className="btn btn-ghost">Learn More</button>

// Outlined style
<button className="btn btn-outline">Secondary</button>

// Disabled
<button className="btn btn-primary" disabled>Disabled</button>
```

---

## 🔧 Customization

### Change Primary Brand Color
```css
/* In your component's CSS or in theme.css */
:root {
  --primary-color: #your-color;
  --primary-light: #lighter-variant;
  --primary-dark: #darker-variant;
}
```

### Create Custom Tile Variant
```css
.tile-custom {
  border-left: 4px solid var(--your-color);
  background: linear-gradient(135deg, var(--bg-primary) 0%, rgba(your-color, 0.02) 100%);
}

.tile-custom:hover {
  border-left-color: var(--your-color-dark);
  box-shadow: var(--shadow-lg), 0 0 20px rgba(your-color, 0.15);
}
```

---

## 📱 Responsive Classes

The grid system automatically responds to screen size:

```jsx
// Automatically becomes 1 column on mobile, 2 on tablet, 3 on desktop
<div className="tiles-grid">
  <div className="tile">1</div>
  <div className="tile">2</div>
  <div className="tile">3</div>
</div>

// For specific layouts
<div className="dashboard-main">
  {/* 2fr 1fr grid on desktop, 1fr on mobile */}
  <div>Main content</div>
  <div>Sidebar</div>
</div>
```

---

## ✨ Animation Usage

```jsx
// Fade in on render
<div className="fade-in">Content</div>

// Slide up animation
<div className="slide-up">Content</div>

// Pulsing element
<div className="pulse">156</div>

// Bouncing animation
<div className="bounce">⏳</div>

// Rotating spinner
<div className="rotate">⏳</div>

// Glowing effect
<div className="glow">Important</div>

// Shimmering skeleton loader
<div className="shimmer-loading" style={{height: '100px'}}></div>
```

---

## 🔗 File Organization

```
Component Files:
├── AdminDashboard.js       → Use .dashboard-container, .stat-card, .tiles-grid
├── EmployeeDashboard.js    → Use .dashboard-container, .queue-container
├── TakeToken.js            → Use .dqms-form, .tiles-grid
├── TokenStatusDetail.js    → Use .tile, .tiles-grid, .badge
├── Navbar.js               → Use .navbar, .navbar-container
├── LoginForm.js            → Use .auth-card, .auth-form
└── UserProfile.js          → Use .profile-container, .profile-section
```

---

## 💡 Best Practices

1. **Always use semantic color classes** for status messages
2. **Keep animations subtle** - animations are 300ms or less
3. **Use grid layouts** instead of manual positioning
4. **Maintain spacing** using CSS variables
5. **Test on mobile** - all components are responsive
6. **Use badges** for status indicators
7. **Keep forms grouped** with `.form-group`
8. **Use proper heading hierarchy** (h1 → h6)
9. **Always provide focus states** for interactive elements
10. **Test with colorblind simulators** before deploying

---

## 🐛 Troubleshooting

### Styles not applying?
```javascript
// Make sure to import in the correct order
import './App.css';  // This must import theme.css
```

### Colors look different?
- Check CSS variable overrides
- Inspect element to see which rule is winning
- Use browser DevTools to verify color values

### Animations not working?
- Check if `prefers-reduced-motion` is affecting them
- Ensure animations are not disabled in browser settings
- Verify animation names match CSS definitions

### Layout issues on mobile?
- Check media query breakpoints (640px, 768px, 1024px)
- Use browser DevTools to simulate mobile
- Test on actual devices

---

## 📚 Additional Resources

- Full Design System: `CSS_DESIGN_SYSTEM.md`
- Color Palette Reference: `src/styles/theme.css` (lines 1-50)
- Component Documentation: `src/styles/theme.css` (lines 200+)

---

**Version**: 1.0  
**Last Updated**: December 10, 2025  
**Status**: Production Ready ✅
