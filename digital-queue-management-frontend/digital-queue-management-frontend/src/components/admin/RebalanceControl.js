import React from 'react';

const RebalanceControl = ({ onRebalance }) => {
  return (
    <div className="p-4">
      <button className="px-4 py-2 bg-red-500 text-white rounded" onClick={onRebalance}>Trigger Rebalance</button>
    </div>
  );
};

export default RebalanceControl;
