import React from 'react';

export const StatusBadge = ({ status }) => {
  const statusConfig = {
    WAITING: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '⏳ Waiting', border: 'border-yellow-300' },
    ACTIVE: { bg: 'bg-green-100', text: 'text-green-800', label: '✓ Active', border: 'border-green-300', animated: true },
    HOLD: { bg: 'bg-orange-100', text: 'text-orange-800', label: '⏸ Hold', border: 'border-orange-300' },
    COMPLETED: { bg: 'bg-blue-100', text: 'text-blue-800', label: '✅ Completed', border: 'border-blue-300' },
    CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', label: '✗ Cancelled', border: 'border-red-300' },
  };

  const config = statusConfig[status] || statusConfig.WAITING;

  return (
    <span
      className={`px-4 py-2 rounded-full font-bold text-lg border-2 ${config.bg} ${config.text} ${config.border} ${
        config.animated ? 'animate-pulse' : ''
      }`}
    >
      {config.label}
    </span>
  );
};