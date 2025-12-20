import React from 'react';
import './common.css';

export default function Badge({ type = '', children }) {
  const t = (type || '').toLowerCase();
  const cls = `badge ${t ? 'badge-' + t : ''}`.trim();
  return <span className={cls}>{children}</span>;
}
