import React from 'react';

const BranchSelector = ({ branches = [], value, onChange }) => {
  return (
    <select className="border p-2 rounded" value={value || ''} onChange={e => onChange(Number(e.target.value))}>
      <option value="">Select branch</option>
      {branches.map(b => (
        <option key={b.id} value={b.id}>{b.name}</option>
      ))}
    </select>
  );
};

export default BranchSelector;
