import React from 'react';
import LoginForm from '../components/auth/LoginForm';

const LoginPage = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-full max-w-md bg-white p-6 rounded shadow">
      <LoginForm />
    </div>
  </div>
);

export default LoginPage;
