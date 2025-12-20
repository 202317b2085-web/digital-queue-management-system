import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import api from '../api';
import axios from 'axios';

function EmployeeHeldTokens({ counterId, branchId, autoServeAfterResume = true }) {
  const [held, setHeld] = useState([]);
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHeld();
  }, []);

  async function fetchHeld() {
    try {
      setError(null);
      const res = await api.get('/held-tokens');
      setHeld(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Failed to fetch held tokens');
    }
  }

  async function resumeToken(tokenId) {
    try {
      setLoadingId(tokenId);
      setError(null);
      await api.post(`/reinstate-customer/${tokenId}`);
      // refresh lists
      await fetchHeld();

      if (autoServeAfterResume && counterId != null) {
        // try to immediately serve to counter
        await api.post('/next', null, { params: { counterId } });
      }
    } catch (err) {
      console.error('Resume failed', err);
      setError(err?.response?.data?.error || err.message || 'Resume failed');
    } finally {
      setLoadingId(null);
    }
  }

  async function completeHeld(tokenId) {
    try {
      setLoadingId(tokenId);
      setError(null);
      // EmployeeController exposes POST /complete/{tokenId}
      await api.post(`/complete/${tokenId}`);
      await fetchHeld();
    } catch (err) {
      console.error('Complete failed', err);
      setError(err?.response?.data?.error || err.message || 'Complete failed');
    } finally {
      setLoadingId(null);
    }
  }

  async function cancelHeld(token) {
    try {
      const tokenNumber = token.tokenNumber || token.token || token.tokenNumber;
      if (!tokenNumber) throw new Error('Token number not found');
      const ok = window.confirm(`Cancel token ${tokenNumber}? This cannot be undone.`);
      if (!ok) return;
      setLoadingId(token.id || token.tokenId || token.tokenEntryId || tokenNumber);
      setError(null);

      // Cancel endpoint is exposed under /api/customer/cancel/{tokenNumber}
      // Use axios directly and include auth header from localStorage (matches api.js behaviour)
      const tokenHeader = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      await axios.post(`/api/customer/cancel/${encodeURIComponent(tokenNumber)}`, null, {
        headers: tokenHeader ? { Authorization: `Bearer ${tokenHeader}` } : {}
      });

      await fetchHeld();
    } catch (err) {
      console.error('Cancel failed', err);
      setError(err?.response?.data?.error || err.message || 'Cancel failed');
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="held-tokens-widget">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <h3>Held Tokens</h3>
        <div>
          <button onClick={fetchHeld}>🔄 Refresh</button>
        </div>
      </div>
      {error && <div style={{color:'red'}}>{error}</div>}
      <ul>
        {held.length === 0 && <li>No held tokens</li>}
        {held.map(t => {
          const id = t.tokenId ?? t.id ?? t.tokenEntryId;
          return (
            <li key={id} style={{marginBottom: '12px', borderBottom: '1px solid #eee', paddingBottom: '8px'}}>
              <div style={{display:'flex',justifyContent:'space-between'}}>
                <div>
                  <div><strong>{t.tokenNumber || 'T?'}</strong> — {t.serviceCode}</div>
                  <div>Customer ID: {t.customerId ?? t.customer_id ?? '—'}</div>
                  <div>Held at counter: {t.counter ?? '—'}</div>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:'6px',alignItems:'flex-end'}}>
                  <div>
                    <button
                      disabled={loadingId === id}
                      onClick={() => resumeToken(id)}>
                      {loadingId === id ? 'Resuming…' : 'Resume & Serve'}
                    </button>
                  </div>
                  <div>
                    <button
                      disabled={loadingId === id}
                      onClick={() => completeHeld(id)}
                      style={{marginRight: '8px'}}>
                      {loadingId === id ? 'Processing…' : 'Mark Complete'}
                    </button>
                    <button
                      disabled={loadingId === id}
                      onClick={() => cancelHeld(t)}
                      style={{background:'#f44336',color:'#fff'}}>
                      {loadingId === id ? 'Cancelling…' : 'Cancel'}
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

EmployeeHeldTokens.propTypes = {
  counterId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  branchId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  autoServeAfterResume: PropTypes.bool
};

export default EmployeeHeldTokens;
