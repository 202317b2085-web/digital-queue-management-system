import React from 'react';

const LoadingSpinner = ({ size = 6 }) => (
  <div className="flex items-center justify-center p-4">
    <div className={`animate-spin rounded-full h-${size} w-${size} border-b-2 border-gray-900`} />
  </div>
);

export default LoadingSpinner;
