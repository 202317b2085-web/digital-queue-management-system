import React from 'react';

const ServiceSelector = ({ services = [], value, onChange }) => {
  return (
    <select className="border p-2 rounded" value={value || ''} onChange={e => onChange(Number(e.target.value))}>
      <option value="">Select service</option>
      {services.map(s => (
        <option key={s.id} value={s.id}>{s.name}</option>
      ))}
    </select>
  );
};

export default ServiceSelector;
