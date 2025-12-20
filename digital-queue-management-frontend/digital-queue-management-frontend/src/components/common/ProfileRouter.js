import React from 'react';
import EmployeeProfile from '../employee/EmployeeProfile';
import CustomerProfile from '../customer/CustomerProfile';
import AdminProfile from '../admin/AdminProfile';
import { useAuth } from '../../hooks/useAuth';

const ProfileRouter = () => {
  const { user } = useAuth();

  if (!user) return <div>Unauthorized</div>;

  switch (user.role) {
    case 'employee':
      return <EmployeeProfile />;
    case 'customer':
      return <CustomerProfile />;
    case 'admin':
      return <AdminProfile />;
    default:
      return <div>Unknown role</div>;
  }
};

export default ProfileRouter;
