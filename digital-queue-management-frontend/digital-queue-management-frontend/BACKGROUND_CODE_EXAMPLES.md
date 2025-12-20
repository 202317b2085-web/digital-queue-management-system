# 🎨 Professional Background - Visual Examples & Code

## Page Backgrounds

### 1. Dashboard Pages
```jsx
<div className="dashboard-wrapper">
  <div className="dashboard-content">
    {/* Your page content here */}
    <div className="card-container">
      {/* Cards with glassmorphism */}
    </div>
  </div>
</div>
```

**Visual Effect**:
- Soft gradient background (Blue → Purple)
- Animated floating orbs on sides
- Cards appear to float with blur effect
- Professional banking app look

---

### 2. Authentication Pages
```jsx
<div className="auth-page-container">
  <div className="auth-card">
    <h2>Digital Queue Management</h2>
    {/* Login form */}
  </div>
</div>
```

**Visual Effect**:
- Full-screen gradient (Purple → Pink)
- Large animated orbs
- Card with glassmorphism (semi-transparent, blurred background)
- Premium appearance

---

### 3. Forms
```jsx
<div className="card-container">
  <form className="auth-form">
    <div className="form-group">
      <label className="form-label">Branch <span style={{color: 'red'}}>*</span></label>
      <select className="form-select">
        {/* Options */}
      </select>
    </div>
    <button className="btn btn-primary">Submit</button>
  </form>
</div>
```

**Visual Effect**:
- Soft background gradient visible
- Form inputs have subtle borders
- Gradient buttons with hover effects
- Professional form styling

---

### 4. Lists
```jsx
<div className="list-container">
  <div className="list-item">
    <div className="list-item-title">Item Title</div>
    <div className="list-item-description">Description</div>
  </div>
</div>
```

**Visual Effect**:
- Glassmorphism background
- Hover effect with gradient accent bar
- Professional list styling
- Smooth transitions

---

### 5. Modals
```jsx
<div className="modal-overlay">
  <div className="modal-content">
    <div className="modal-header">
      <h2>Modal Title</h2>
    </div>
    <div className="modal-body">
      {/* Content */}
    </div>
  </div>
</div>
```

**Visual Effect**:
- Dark overlay with blur
- Modal with glassmorphism
- Slide-up entrance animation
- Professional dialog appearance

---

## Color Palettes

### Primary Gradient (Buttons, Tiles)
```
FROM: #667eea (Cornflower Blue)
TO:   #764ba2 (Purple)
ANGLE: 135 degrees
USAGE: Primary buttons, tiles, focus states
```

### Secondary Gradient
```
FROM: #f093fb (Pink)
TO:   #764ba2 (Purple)
ANGLE: 135 degrees
USAGE: Secondary tiles, accents
```

### Background Gradient
```
STOP 1: #f8f9fa (Pale Blue)     0%
STOP 2: #e8eef7 (Light Blue)   50%
STOP 3: #f0e6f6 (Light Purple) 100%
ANGLE: 135 degrees
USAGE: Page backgrounds
```

### Status Colors
```
Success: #10b981 (Emerald Green)
Danger:  #ef4444 (Red)
Warning: #f59e0b (Amber)
Info:    #3b82f6 (Blue)
```

---

## Button Styles

### Primary Button
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
color: white;
padding: 0.75rem 1.5rem;
border-radius: 8px;
box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
cursor: pointer;
transition: all 0.3s ease;

/* Hover State */
box-shadow: 0 6px 25px rgba(102, 126, 234, 0.4);
transform: translateY(-2px);
```

### Success Button
```css
background: linear-gradient(135deg, #10b981 0%, #059669 100%);
color: white;
```

### Danger Button
```css
background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
color: white;
```

---

## Card Styles

### Glassmorphism Card
```css
background: rgba(255, 255, 255, 0.9);
backdrop-filter: blur(10px);
border: 1px solid rgba(200, 200, 220, 0.3);
border-radius: 12px;
padding: 1.5rem;
box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

/* Hover State */
box-shadow: 0 8px 30px rgba(102, 126, 234, 0.15);
transform: translateY(-2px);
background: rgba(255, 255, 255, 0.95);
```

---

## Animation Examples

### Float Animation
```css
@keyframes float {
  0%, 100% {
    transform: translateY(0px) translateX(0px);
    opacity: 1;
  }
  50% {
    transform: translateY(-30px) translateX(20px);
    opacity: 0.8;
  }
}

/* Applied to background orbs */
animation: float 15s ease-in-out infinite;
```

### Slide Up (Entrance)
```css
@keyframes slide-up {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Applied to modals and cards */
animation: slide-up 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
```

### Hover Shine Effect
```css
.btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.btn:hover::before {
  left: 100%;
}
```

---

## Complete Component Examples

### Login Form Page
```jsx
import React, { useState } from 'react';

export const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Handle login logic
  };

  return (
    <div className="auth-page-container">
      {/* Background orbs animate here */}
      <div className="auth-card">
        <h2>Digital Queue Management</h2>
        
        <form onSubmit={handleSubmit} className="auth-form">
          {/* Username Field */}
          <div className="form-group">
            <label className="form-label">
              Username <span style={{color: 'var(--danger-color)'}}>*</span>
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`form-input ${errors.username ? 'error' : ''}`}
              placeholder="Enter your username"
              disabled={loading}
            />
            {errors.username && (
              <p className="form-error">{errors.username}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label className="form-label">
              Password <span style={{color: 'var(--danger-color)'}}>*</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="Enter your password"
              disabled={loading}
            />
            {errors.password && (
              <p className="form-error">{errors.password}</p>
            )}
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={loading} className="btn-submit">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Sign Up Link */}
        <div className="auth-footer">
          Don't have an account? <a href="/signup">Sign up here</a>
        </div>
      </div>
    </div>
  );
};
```

---

### Dashboard Page
```jsx
import React, { useState, useEffect } from 'react';

export const Dashboard = () => {
  const [stats, setStats] = useState({
    totalQueues: 0,
    totalWaiting: 0,
    avgWaitTime: 0,
  });

  return (
    <div className="dashboard-wrapper">
      {/* Background orbs animate here */}
      <div className="dashboard-content">
        
        {/* Page Header */}
        <div className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-description">Queue management overview</p>
        </div>

        {/* Stats Grid */}
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem'}}>
          {/* Stat Card 1 */}
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-label">Total Queues</div>
            <div className="stat-value">{stats.totalQueues}</div>
          </div>

          {/* Stat Card 2 */}
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-label">Waiting</div>
            <div className="stat-value">{stats.totalWaiting}</div>
          </div>

          {/* Stat Card 3 */}
          <div className="stat-card">
            <div className="stat-icon">⚡</div>
            <div className="stat-label">Avg Wait Time</div>
            <div className="stat-value">{stats.avgWaitTime}m</div>
          </div>
        </div>

        {/* Main Card */}
        <div className="card-container">
          <h2 className="card-title">Queue Status</h2>
          <p className="card-description">Real-time queue information</p>
          {/* Content */}
        </div>

      </div>
    </div>
  );
};
```

---

### Token Form
```jsx
import React, { useState } from 'react';

export const TakeToken = () => {
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [errors, setErrors] = useState({});

  return (
    <div className="dashboard-wrapper">
      <div className="card-container" style={{maxWidth: '42rem', margin: '0 auto'}}>
        
        {/* Header */}
        <div style={{textAlign: 'center', marginBottom: '2rem'}}>
          <h1 className="page-title">Take a Queue Token</h1>
          <p className="page-description">Select a branch and service</p>
        </div>

        {/* Branch Selection */}
        <div className="form-field">
          <label className="form-label">
            Select Branch <span style={{color: 'red'}}>*</span>
          </label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className={`form-select ${errors.branch ? 'error' : ''}`}
          >
            <option value="">-- Choose a branch --</option>
            <option value="1">Main Branch - Downtown</option>
            <option value="2">North Branch - Uptown</option>
            <option value="3">South Branch - Southside</option>
          </select>
          {errors.branch && <p className="form-error">❌ {errors.branch}</p>}
        </div>

        {/* Service Selection */}
        <div className="form-field">
          <label className="form-label">
            Select Service <span style={{color: 'red'}}>*</span>
          </label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className={`form-select ${errors.service ? 'error' : ''}`}
          >
            <option value="">-- Choose a service --</option>
            <option value="DEPOSIT">Deposit - Deposit funds</option>
            <option value="WITHDRAWAL">Withdrawal - Withdraw funds</option>
            <option value="BALANCE">Balance - Check balance</option>
          </select>
          {errors.service && <p className="form-error">❌ {errors.service}</p>}
        </div>

        {/* Buttons */}
        <div style={{display: 'flex', gap: '1rem', marginTop: '2rem'}}>
          <button className="btn btn-primary flex-1">
            🎫 Get Queue Token
          </button>
          <button className="btn btn-secondary flex-1">
            📋 My Tokens
          </button>
        </div>

      </div>
    </div>
  );
};
```

---

## Responsive Adjustments

### Mobile Styles
```css
@media (max-width: 640px) {
  /* Smaller animated orbs */
  .dashboard-wrapper::before,
  .dashboard-wrapper::after {
    width: 300px;
    height: 300px;
  }

  /* Compact cards */
  .card-container {
    padding: 1rem;
  }

  /* Stack buttons */
  .button-group {
    flex-direction: column;
  }

  /* Smaller text */
  .page-title {
    font-size: 1.5rem;
  }
}
```

### Tablet Styles
```css
@media (max-width: 1024px) {
  /* Medium-sized orbs */
  .dashboard-wrapper::before,
  .dashboard-wrapper::after {
    width: 400px;
    height: 400px;
  }

  /* Balanced spacing */
  .dashboard-wrapper {
    padding: 1.5rem;
  }
}
```

---

## Dark Mode Support

```css
@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  }

  body {
    background: var(--bg-primary);
    color: #e2e8f0;
  }

  .card-container {
    background: rgba(30, 41, 59, 0.9);
    border-color: rgba(100, 116, 139, 0.3);
  }

  .form-input {
    background: rgba(15, 23, 42, 0.8);
    color: #e2e8f0;
  }
}
```

---

## Browser Compatibility

### Full Support (All features)
✅ Chrome 90+  
✅ Firefox 88+  
✅ Safari 15+  
✅ Edge 90+  

### Partial Support (No blur)
⚠️ Chrome 60-89  
⚠️ Firefox 50-87  

### Fallback
❌ Internet Explorer (Not supported)

---

## Performance Tips

1. **Keep Animations at 60fps**
   - Use `transform` and `opacity` only
   - Avoid animating width/height/position

2. **Optimize Blur Effect**
   - Limit to 2-3 elements with blur
   - Use lower blur values on mobile

3. **Monitor CPU Usage**
   - Check DevTools Performance tab
   - Look for red flags in frame rate

4. **Mobile Optimization**
   - Reduce number of animated elements
   - Use simpler animations
   - Test on actual devices

---

## Common Customizations

### Change Button Color
```css
.btn-primary {
  background: linear-gradient(135deg, #YOUR-COLOR-1, #YOUR-COLOR-2);
}
```

### Speed Up Animation
```css
animation: float 10s ease-in-out infinite; /* From 15s to 10s */
```

### Increase Blur
```css
backdrop-filter: blur(20px); /* From 10px to 20px */
```

### Change Card Opacity
```css
background: rgba(255, 255, 255, 0.95); /* From 0.9 to 0.95 */
```

---

## Testing Checklist

- [ ] Background gradient visible
- [ ] Animated orbs floating smoothly
- [ ] Cards have glassmorphism effect
- [ ] Buttons show gradient
- [ ] Hover effects work
- [ ] Forms look professional
- [ ] Mobile is responsive
- [ ] Dark mode works
- [ ] Animations are 60fps
- [ ] No layout shifts

---

**Last Updated**: December 10, 2025  
**Version**: 1.0  
**Status**: Production Ready
