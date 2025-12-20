import React from 'react';

const Sidebar = ({ children }) => {
  return (
    <aside className="w-64 bg-white border-r p-4"> 
      {children}
    </aside>
  );
};

export default Sidebar;
