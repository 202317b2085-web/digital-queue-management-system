import React, { useEffect, useState } from 'react';
import api from '../api';
import axios from 'axios';

// Sample page to list all held tokens and process them (resume, complete, cancel)
export default function EmployeeHeldTokensPage({ counterId = null }) {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [processingIds, setProcessingIds] = useState(new Set());

  useEffect(() => { fetchHeld(); }, []);

  async function fetchHeld() {
    try {
      setError(null);
      setLoading(true);
      const res = await api.get('/held-tokens');
      setTokens(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Failed to fetch held tokens');
    } finally { setLoading(false); }
  }

  function toggleSelect(id) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  }

  function selectAll() {
    setSelected(new Set(tokens.map(t => t.id ?? t.tokenId ?? t.tokenEntryId)));
  }

  function clearSelection() { setSelected(new Set()); }

  async function performBulk(action) {
    if (selected.size === 0) return alert('No tokens selected');
    const ids = Array.from(selected);
    for (const id of ids) {
      try {
        setProcessingIds(prev => new Set(prev).add(id));
        const token = tokens.find(t => (t.id ?? t.tokenId ?? t.tokenEntryId) === id);
        if (!token) continue;

        if (action === 'resume') {
          await api.post(`/reinstate-customer/${id}`);
          if (counterId != null) await api.post('/next', null, { params: { counterId } });
        } else if (action === 'complete') {
          await api.post(`/complete/${id}`);
        } else if (action === 'cancel') {
          const tokenNumber = token.tokenNumber || token.token || token.token_number;
          if (!tokenNumber) throw new Error('Missing token number');
          const tokenHeader = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
          await axios.post(`/api/customer/cancel/${encodeURIComponent(tokenNumber)}`, null, {
            headers: tokenHeader ? { Authorization: `Bearer ${tokenHeader}` } : {}
          });
        }
      } catch (ex) {
        console.error('Bulk action failed for', id, ex);
        setError(ex?.response?.data?.error || ex.message || 'Bulk action failed');
      } finally {
        setProcessingIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    }

    // refresh after bulk op
    await fetchHeld();
    clearSelection();
  }

  async function handleSingleAction(action, token) {
    const id = token.id ?? token.tokenId ?? token.tokenEntryId;
    try {
      setProcessingIds(prev => new Set(prev).add(id));
      if (action === 'resume') {
        await api.post(`/reinstate-customer/${id}`);
        if (counterId != null) await api.post('/next', null, { params: { counterId } });
      } else if (action === 'complete') {
        await api.post(`/complete/${id}`);
      } else if (action === 'cancel') {
        const tokenNumber = token.tokenNumber || token.token || token.token_number;
        if (!tokenNumber) throw new Error('Missing token number');
        const tokenHeader = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
        await axios.post(`/api/customer/cancel/${encodeURIComponent(tokenNumber)}`, null, {
          headers: tokenHeader ? { Authorization: `Bearer ${tokenHeader}` } : {}
        });
      }
      await fetchHeld();
    } catch (ex) {
      console.error('Action failed', ex);
      setError(ex?.response?.data?.error || ex.message || 'Action failed');
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  return (
    <div style={{padding:20}}>
      <h2>Employee — Held Tokens</h2>
      <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:12}}>
        <button onClick={fetchHeld} disabled={loading}>🔄 Refresh</button>
        <button onClick={selectAll}>Select All</button>
        <button onClick={clearSelection}>Clear Selection</button>
        <div style={{marginLeft:'auto'}}>
          <button onClick={() => performBulk('resume')}>Resume & Serve Selected</button>
          <button onClick={() => performBulk('complete')} style={{marginLeft:8}}>Mark Complete Selected</button>
          <button onClick={() => performBulk('cancel')} style={{marginLeft:8,background:'#f44336',color:'#fff'}}>Cancel Selected</button>
        </div>
      </div>

      {error && <div style={{color:'red',marginBottom:8}}>{error}</div>}

      {loading ? (
        <div>Loading…</div>
      ) : (
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead>
            <tr style={{textAlign:'left',borderBottom:'2px solid #eee'}}>
              <th style={{padding:8}}>Sel</th>
              <th style={{padding:8}}>Token</th>
              <th style={{padding:8}}>Service</th>
              <th style={{padding:8}}>Customer</th>
              <th style={{padding:8}}>Counter</th>
              <th style={{padding:8}}>Status</th>
              <th style={{padding:8}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tokens.length === 0 && (
              <tr><td colSpan={7} style={{padding:12}}>No held tokens</td></tr>
            )}
            {tokens.map(t => {
              const id = t.id ?? t.tokenId ?? t.tokenEntryId;
              const isSel = selected.has(id);
              const isProcessing = processingIds.has(id);
              return (
                <tr key={id} style={{borderBottom:'1px solid #f3f3f3'}}>
                  <td style={{padding:8}}>
                    <input type="checkbox" checked={isSel} onChange={() => toggleSelect(id)} />
                  </td>
                  <td style={{padding:8}}>{t.tokenNumber || 'T?'}</td>
                  <td style={{padding:8}}>{t.serviceCode || t.serviceType || '—'}</td>
                  <td style={{padding:8}}>{t.customerId ?? t.userId ?? '—'}</td>
                  <td style={{padding:8}}>{t.counter ?? '—'}</td>
                  <td style={{padding:8}}>{t.status ?? 'HOLD'}</td>
                  <td style={{padding:8}}>
                    <button disabled={isProcessing} onClick={() => handleSingleAction('resume', t)} style={{marginRight:6}}>{isProcessing ? '…' : 'Resume'}</button>
                    <button disabled={isProcessing} onClick={() => handleSingleAction('complete', t)} style={{marginRight:6}}>{isProcessing ? '…' : 'Complete'}</button>
                    <button disabled={isProcessing} onClick={() => handleSingleAction('cancel', t)} style={{background:'#f44336',color:'#fff'}}>{isProcessing ? '…' : 'Cancel'}</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
