import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-gray-100 p-3 flex space-x-4">
      <Link to="/" className="text-gray-800">Home</Link>
      <Link to="/customer" className="text-gray-800">Customer</Link>
      <Link to="/employee" className="text-gray-800">Employee</Link>
      <Link to="/admin" className="text-gray-800">Admin</Link>
      <div className="ml-auto" />
    </nav>
  );
};

export default Navbar;
