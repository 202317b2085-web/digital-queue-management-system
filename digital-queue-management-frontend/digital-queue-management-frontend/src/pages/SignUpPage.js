import React from 'react';
import SignUpForm from '../components/auth/SignUpForm';

const SignUpPage = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-full max-w-md bg-white p-6 rounded shadow">
      <SignUpForm />
    </div>
  </div>
);

export default SignUpPage;
