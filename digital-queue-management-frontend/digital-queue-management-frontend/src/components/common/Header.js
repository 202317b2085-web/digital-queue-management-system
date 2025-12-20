import React from 'react';

const Header = ({ title = 'Digital Queue Management' }) => {
  return (
    <header className="bg-blue-600 text-white p-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold">{title}</h1>
      <div className="text-sm">v1.0</div>
    </header>
  );
};

export default Header;
