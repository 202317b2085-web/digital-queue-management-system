# DQMS CSS - Component Integration Examples

This document shows how to apply the new CSS styles to your existing React components.

---

## 1. TakeToken Component Example

### Before (Basic HTML):
```jsx
export const TakeToken = () => {
  return (
    <div>
      <h1>Take Token</h1>
      <select value={selectedBranch}>
        <option>Select Branch</option>
      </select>
      <select value={selectedService}>
        <option>Select Service</option>
      </select>
      <button>Join Queue</button>
    </div>
  );
};
```

### After (With New CSS):
```jsx
export const TakeToken = () => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <h1>Take Your Token</h1>
          <p className="dashboard-header-subtitle">
            Select a service and get your queue token
          </p>
        </div>
      </div>

      <div className="tiles-grid tiles-grid-2">
        <div className="tile tile-primary fade-in">
          <div className="tile-header">
            <h3 className="tile-header-title">Select Branch</h3>
            <span className="tile-header-icon">🏢</span>
          </div>
          <div className="tile-content">
            <div className="form-group">
              <label className="form-label required">Branch</label>
              <select 
                className="form-select"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
              >
                <option value="">Choose a branch</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              {errors.branch && (
                <div className="form-error">{errors.branch}</div>
              )}
            </div>
          </div>
        </div>

        <div className="tile tile-secondary fade-in" style={{animationDelay: '0.1s'}}>
          <div className="tile-header">
            <h3 className="tile-header-title">Select Service</h3>
            <span className="tile-header-icon">🔧</span>
          </div>
          <div className="tile-content">
            <div className="form-group">
              <label className="form-label required">Service</label>
              <select 
                className="form-select"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
              >
                <option value="">Choose a service</option>
                {services.map(s => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
              {errors.service && (
                <div className="form-error">{errors.service}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {token && (
        <div className="token-display slide-up" style={{marginTop: 'var(--spacing-2xl)'}}>
          <div className="token-display-content">
            <div className="token-service">{selectedService} SERVICE</div>
            <div className="token-number">{token.tokenNumber}</div>
            <div className="token-counter">
              <div className="token-counter-label">Go To Counter</div>
              <div className="token-counter-number">{token.counter}</div>
            </div>
          </div>
        </div>
      )}

      <div className="tiles-grid" style={{marginTop: 'var(--spacing-2xl)'}}>
        <button 
          className="btn btn-primary btn-lg btn-block"
          onClick={handleJoinQueue}
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="spinner spinner-sm"></div>
              Processing...
            </>
          ) : (
            '📍 Join Queue'
          )}
        </button>
      </div>
    </div>
  );
};
```

---

## 2. AdminDashboard Component Example

### Before (Basic Layout):
```jsx
export const AdminDashboard = () => {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <div>Total Queues: {stats.totalQueues}</div>
      <div>Total Waiting: {stats.totalWaiting}</div>
      {queues.map(q => (
        <div key={q.id}>{q.tokenNumber} - {q.status}</div>
      ))}
    </div>
  );
};
```

### After (With New CSS):
```jsx
export const AdminDashboard = () => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <h1>Admin Dashboard</h1>
          <p className="dashboard-header-subtitle">
            System Overview & Queue Management
          </p>
        </div>
        <div className="dashboard-actions">
          <button className="btn btn-primary">📊 Refresh</button>
          <button className="btn btn-outline">⚙️ Settings</button>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <div className="stat-card fade-in">
          <div className="stat-icon">📦</div>
          <div className="stat-label">Total Queues</div>
          <div className="stat-value">{stats.totalQueues}</div>
          <div className="stat-change neutral">↔️ Stable</div>
        </div>

        <div className="stat-card fade-in" style={{animationDelay: '0.1s'}}>
          <div className="stat-icon">⏳</div>
          <div className="stat-label">Currently Waiting</div>
          <div className="stat-value">{stats.totalWaiting}</div>
          <div className="stat-change negative">↑ {stats.totalWaiting} tokens</div>
        </div>

        <div className="stat-card fade-in" style={{animationDelay: '0.2s'}}>
          <div className="stat-icon">⚡</div>
          <div className="stat-label">Efficiency</div>
          <div className="stat-value">{stats.efficiency}%</div>
          <div className="stat-change positive">↑ 8%</div>
        </div>

        <div className="stat-card fade-in" style={{animationDelay: '0.3s'}}>
          <div className="stat-icon">⏱️</div>
          <div className="stat-label">Avg Wait Time</div>
          <div className="stat-value">{stats.avgWaitTime}m</div>
          <div className="stat-change positive">↓ Better</div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="dashboard-main">
        <div>
          <div className="queue-container">
            <div className="queue-header">
              <h2 className="queue-title">Queue Status</h2>
              <div className="queue-count">{queues.length} Total</div>
            </div>

            {queues.length === 0 ? (
              <div className="queue-empty">
                <div className="queue-empty-icon">📭</div>
                <p>No queues available</p>
              </div>
            ) : (
              queues.map((q, idx) => (
                <div 
                  key={q.id} 
                  className={`queue-item fade-in ${q.status?.toUpperCase() === 'ACTIVE' ? 'active' : ''}`}
                  style={{animationDelay: `${idx * 0.05}s`}}
                >
                  <div className="queue-item-number">{q.tokenNumber}</div>
                  <div className="queue-item-info">
                    <div className="queue-item-service">{q.service}</div>
                    <div className="queue-item-time">
                      {q.status?.toUpperCase() === 'ACTIVE' 
                        ? `At Counter ${q.counter}` 
                        : `Queue Position: ${q.position || 'N/A'}`
                      }
                    </div>
                  </div>
                  <span className={`badge badge-${getStatusColor(q.status)}`}>
                    {q.status?.toUpperCase()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="tiles-grid tiles-grid-1">
            <div className="tile tile-success">
              <div className="tile-header">
                <h3 className="tile-header-title">Busiest Counter</h3>
                <span className="tile-header-icon">🏪</span>
              </div>
              <div className="tile-content">
                <p style={{fontSize: '1.5rem', fontWeight: '700', color: 'var(--success-color)'}}>
                  Counter {stats.busiest}
                </p>
                <p className="text-muted">Highest traffic today</p>
              </div>
            </div>

            <div className="tile tile-warning">
              <div className="tile-header">
                <h3 className="tile-header-title">Least Busy</h3>
                <span className="tile-header-icon">🌤️</span>
              </div>
              <div className="tile-content">
                <p style={{fontSize: '1.5rem', fontWeight: '700', color: 'var(--warning-color)'}}>
                  Counter {stats.least}
                </p>
                <p className="text-muted">Available capacity</p>
              </div>
            </div>

            <div className="tile tile-primary">
              <div className="tile-header">
                <h3 className="tile-header-title">Completed Today</h3>
                <span className="tile-header-icon">✓</span>
              </div>
              <div className="tile-content">
                <p style={{fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary-color)'}}>
                  {stats.completedToday}
                </p>
                <p className="text-muted">Total tokens served</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const getStatusColor = (status) => {
  const s = status?.toUpperCase();
  if (s === 'ACTIVE') return 'success';
  if (s === 'WAITING') return 'primary';
  if (s === 'COMPLETED') return 'secondary';
  if (s === 'CANCELLED') return 'danger';
  return 'primary';
};
```

---

## 3. EmployeeDashboard Component Example

### After (With New CSS):
```jsx
const EmployeeDashboard = () => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <h1>Counter Operations</h1>
          <p className="dashboard-header-subtitle">
            Current Token: {currentToken?.tokenNumber || 'None'}
          </p>
        </div>
        <div className="dashboard-actions">
          <button className="btn btn-success btn-lg">
            📞 Call Next Token
          </button>
        </div>
      </div>

      {/* Current Token Display */}
      {currentToken ? (
        <div className="token-display slide-up">
          <div className="token-display-content">
            <div className="token-service">{currentToken.service}</div>
            <div className="token-number">{currentToken.tokenNumber}</div>
            <div className="token-counter">
              <div className="token-counter-label">Service Time</div>
              <div className="token-counter-number">{serviceTime}s</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">🎟️</div>
          <h3 className="empty-state-title">No Active Token</h3>
          <p className="empty-state-message">
            Call the next token to begin serving
          </p>
          <button className="btn btn-primary">Call Next Token</button>
        </div>
      )}

      {/* Stats Section */}
      <div className="stats-section" style={{marginTop: 'var(--spacing-2xl)'}}>
        <div className="stat-card">
          <div className="stat-icon">✓</div>
          <div className="stat-label">Tokens Served</div>
          <div className="stat-value">{stats.served}</div>
          <div className="stat-change positive">↑ Today</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-label">Pending Queue</div>
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-change neutral">Waiting</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-label">Avg Service Time</div>
          <div className="stat-value">{stats.avgTime}m</div>
          <div className="stat-change positive">On time</div>
        </div>
      </div>

      {/* Queue Preview */}
      <div className="queue-container" style={{marginTop: 'var(--spacing-2xl)'}}>
        <div className="queue-header">
          <h2 className="queue-title">Queue Preview</h2>
          <div className="queue-count">{queuePreview.length} Next</div>
        </div>

        {queuePreview.length === 0 ? (
          <div className="queue-empty">
            <div className="queue-empty-icon">✨</div>
            <p>Queue is clear!</p>
          </div>
        ) : (
          queuePreview.map((token, idx) => (
            <div 
              key={idx}
              className="queue-item fade-in"
              style={{animationDelay: `${idx * 0.05}s`}}
            >
              <div className="queue-item-number">{idx + 1}</div>
              <div className="queue-item-info">
                <div className="queue-item-service">Token {token.tokenNumber}</div>
                <div className="queue-item-time">{token.service}</div>
              </div>
              <span className="badge badge-primary">Next</span>
            </div>
          ))
        )}
      </div>

      {/* Action Buttons */}
      <div className="tiles-grid" style={{marginTop: 'var(--spacing-2xl)', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'}}>
        <button className="btn btn-outline btn-lg">
          🔄 Hold Token
        </button>
        <button className="btn btn-success btn-lg">
          ✓ Complete
        </button>
        <button className="btn btn-warning btn-lg">
          ✕ No-Show
        </button>
      </div>
    </div>
  );
};
```

---

## 4. LoginForm Component Example

### After (With New CSS):
```jsx
export const LoginForm = () => {
  return (
    <div className="auth-container">
      <div className="auth-background"></div>
      
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">DQ</div>
          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">
            Sign in to your queue management account
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label required">Email Address</label>
            <input
              type="email"
              className="auth-form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && (
              <div className="form-error">{errors.email}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label required">Password</label>
            <input
              type="password"
              className="auth-form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.password && (
              <div className="form-error">{errors.password}</div>
            )}
          </div>

          <div className="auth-links">
            <label>
              <input type="checkbox" /> Remember me
            </label>
            <a href="/forgot-password">Forgot password?</a>
          </div>

          <div className="auth-actions">
            <button 
              type="submit" 
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>

        <div className="auth-divider">Or continue with</div>

        <div className="auth-social">
          <button className="auth-social-btn">🔵</button>
          <button className="auth-social-btn">🟦</button>
        </div>

        <div className="auth-footer">
          Don't have an account?{' '}
          <a href="/signup" className="auth-footer-link">
            Create one now
          </a>
        </div>
      </div>
    </div>
  );
};
```

---

## 5. UserManagement Component Example

### After (With New CSS):
```jsx
const UserManagement = () => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <h1>User Management</h1>
          <p className="dashboard-header-subtitle">Manage system users and roles</p>
        </div>
        <div className="dashboard-actions">
          <button className="btn btn-primary">➕ Add User</button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <input 
          type="text" 
          className="filter-input" 
          placeholder="Search users..."
        />
        <select className="filter-input">
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="EMPLOYEE">Employee</option>
          <option value="CUSTOMER">Customer</option>
        </select>
        <button className="filter-btn">🔍 Search</button>
        <button className="filter-reset">Reset</button>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className={user.active ? 'table-row-active' : ''}>
                <td>
                  <div className="flex-between">
                    <div className="avatar avatar-sm" style={{marginRight: 'var(--spacing-md)'}}>
                      {user.name.charAt(0)}
                    </div>
                    {user.name}
                  </div>
                </td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <span className={`badge badge-${user.active ? 'success' : 'danger'}`}>
                    {user.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-ghost">Edit</button>
                  <button className="btn btn-sm btn-outline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
```

---

## 6. CustomerProfile Component Example

### After (With New CSS):
```jsx
const CustomerProfile = () => {
  return (
    <div className="profile-container">
      <div className="customer-profile-hero">
        <div className="customer-profile-avatar">
          {user?.name?.charAt(0) || 'C'}
        </div>
        <div className="customer-profile-info">
          <div className="customer-profile-name">{user?.name}</div>
          <div className="customer-profile-email">{user?.email}</div>
          <div className="customer-profile-status">
            <div className="customer-profile-status-dot"></div>
            Member Since 2024
          </div>
        </div>
      </div>

      <div className="tiles-grid tiles-grid-2" style={{marginTop: 'var(--spacing-2xl)'}}>
        <div className="profile-section">
          <h3 className="profile-section-title">Personal Information</h3>
          <div className="profile-field">
            <div className="profile-field-label">Full Name</div>
            <div className="profile-field-value">{user?.name}</div>
          </div>
          <div className="profile-field">
            <div className="profile-field-label">Email Address</div>
            <div className="profile-field-value">{user?.email}</div>
          </div>
          <div className="profile-field">
            <div className="profile-field-label">Phone</div>
            <div className="profile-field-value">{user?.phone || 'Not provided'}</div>
          </div>
        </div>

        <div className="profile-section">
          <h3 className="profile-section-title">Account Statistics</h3>
          <div className="profile-field">
            <div className="profile-field-label">Tokens Created</div>
            <div className="profile-field-value">245</div>
          </div>
          <div className="profile-field">
            <div className="profile-field-label">Average Wait Time</div>
            <div className="profile-field-value">12 minutes</div>
          </div>
          <div className="profile-field">
            <div className="profile-field-label">Member Since</div>
            <div className="profile-field-value">January 2024</div>
          </div>
        </div>
      </div>

      <div className="customer-token-history" style={{marginTop: 'var(--spacing-2xl)'}}>
        <div className="customer-token-history-header">Recent Tokens</div>
        {recentTokens.map(token => (
          <div key={token.id} className="customer-token-item">
            <div className="customer-token-number">{token.tokenNumber}</div>
            <div className="customer-token-details">
              <div className="customer-token-service">{token.service}</div>
              <div className="customer-token-time">{formatDate(token.date)}</div>
            </div>
            <span className={`badge badge-${token.status === 'COMPLETED' ? 'success' : 'primary'}`}>
              {token.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## Key Integration Points

### 1. Always Wrap with Container
```jsx
<div className="dashboard-container">
  {/* Content */}
</div>
```

### 2. Use Grid for Multiple Items
```jsx
<div className="tiles-grid">
  <div className="tile">Item 1</div>
  <div className="tile">Item 2</div>
</div>
```

### 3. Apply Color Variants Based on Status
```jsx
<span className={`badge badge-${getColorByStatus(status)}`}>
  {status}
</span>
```

### 4. Add Animations with Stagger
```jsx
<div className="fade-in" style={{animationDelay: `${index * 0.1}s`}}>
  {/* Content */}
</div>
```

### 5. Use Forms with Proper Markup
```jsx
<form className="dqms-form">
  <div className="form-group">
    <label className="form-label required">Field</label>
    <input className="form-input" />
  </div>
</form>
```

---

## Testing the Styles

1. **Visual Check**: Open each component and verify colors, spacing, and animations
2. **Responsive Test**: Resize browser to test mobile, tablet, desktop layouts
3. **Accessibility**: Use keyboard navigation and check focus indicators
4. **Performance**: Open DevTools and verify smooth animations

---

**Ready to integrate! Start applying these patterns to your components.** 🚀
