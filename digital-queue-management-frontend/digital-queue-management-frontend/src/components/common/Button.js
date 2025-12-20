import React from 'react';
import './common.css';

export default function Button({ variant = 'primary', className = '', children, ...props }) {
  const base = variant === 'ghost' ? 'btn btn-ghost' : 'btn btn-primary';
  const cls = `${base} ${className}`.trim();
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}
