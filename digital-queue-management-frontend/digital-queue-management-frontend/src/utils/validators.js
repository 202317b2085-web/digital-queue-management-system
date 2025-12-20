/**
 * Input Validation Utilities
 * Provides comprehensive validation functions for form inputs and data
 */

// Basic validation rules
export const required = (v) => (v == null || v === '' ? 'Required' : null);

export const isNumber = (v) => (isNaN(Number(v)) ? 'Must be a number' : null);

export const isPositive = (v) => (Number(v) <= 0 ? 'Must be positive' : null);

// Username validation
export const validateUsername = (username) => {
  if (!username || username.trim().length === 0) {
    return { valid: false, error: 'Username is required' };
  }
  if (username.length < 3) {
    return { valid: false, error: 'Username must be at least 3 characters' };
  }
  if (username.length > 20) {
    return { valid: false, error: 'Username cannot exceed 20 characters' };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    return { valid: false, error: 'Username can only contain letters, numbers, underscores, and hyphens' };
  }
  return { valid: true };
};

// Email validation
export const validateEmail = (email) => {
  if (!email || email.trim().length === 0) {
    return { valid: false, error: 'Email is required' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Please enter a valid email address' };
  }
  return { valid: true };
};

// Password validation
export const validatePassword = (password) => {
  if (!password || password.length === 0) {
    return { valid: false, error: 'Password is required' };
  }
  if (password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters' };
  }
  if (password.length > 50) {
    return { valid: false, error: 'Password cannot exceed 50 characters' };
  }
  return { valid: true };
};

// Full name validation
export const validateFullname = (fullname) => {
  if (!fullname || fullname.trim().length === 0) {
    return { valid: false, error: 'Full name is required' };
  }
  if (fullname.length < 3) {
    return { valid: false, error: 'Full name must be at least 3 characters' };
  }
  if (fullname.length > 50) {
    return { valid: false, error: 'Full name cannot exceed 50 characters' };
  }
  if (!/^[a-zA-Z\s'-]+$/.test(fullname)) {
    return { valid: false, error: 'Full name can only contain letters, spaces, hyphens, and apostrophes' };
  }
  return { valid: true };
};

// Role validation
export const validateRole = (role) => {
  const validRoles = ['customer', 'employee', 'admin'];
  if (!role || role.trim().length === 0) {
    return { valid: false, error: 'Role is required' };
  }
  if (!validRoles.includes(role.toLowerCase())) {
    return { valid: false, error: 'Invalid role selected' };
  }
  return { valid: true };
};

// Branch ID validation
export const validateBranchId = (branchId) => {
  if (!branchId || branchId === '') {
    return { valid: false, error: 'Branch is required' };
  }
  const id = parseInt(branchId);
  if (isNaN(id) || id <= 0) {
    return { valid: false, error: 'Please select a valid branch' };
  }
  return { valid: true };
};

// Service ID validation
export const validateServiceId = (serviceId) => {
  if (!serviceId || serviceId === '') {
    return { valid: false, error: 'Service is required' };
  }
  const id = parseInt(serviceId);
  if (isNaN(id) || id <= 0) {
    return { valid: false, error: 'Please select a valid service' };
  }
  return { valid: true };
};

// Counter ID validation
export const validateCounterId = (counterId) => {
  if (!counterId || counterId === '') {
    return { valid: false, error: 'Counter ID is required' };
  }
  const id = parseInt(counterId);
  if (isNaN(id) || id <= 0) {
    return { valid: false, error: 'Counter ID must be a positive number' };
  }
  return { valid: true };
};

// Token ID validation
export const validateTokenId = (tokenId) => {
  if (!tokenId || tokenId === '') {
    return { valid: false, error: 'Token ID is required' };
  }
  const id = parseInt(tokenId);
  if (isNaN(id) || id <= 0) {
    return { valid: false, error: 'Token ID must be a positive number' };
  }
  return { valid: true };
};

// Branch name validation
export const validateBranchName = (name) => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Branch name is required' };
  }
  if (name.length < 2) {
    return { valid: false, error: 'Branch name must be at least 2 characters' };
  }
  if (name.length > 100) {
    return { valid: false, error: 'Branch name cannot exceed 100 characters' };
  }
  return { valid: true };
};

// Address validation
export const validateAddress = (address) => {
  if (!address || address.trim().length === 0) {
    return { valid: false, error: 'Address is required' };
  }
  if (address.length < 5) {
    return { valid: false, error: 'Address must be at least 5 characters' };
  }
  if (address.length > 200) {
    return { valid: false, error: 'Address cannot exceed 200 characters' };
  }
  return { valid: true };
};

// Capacity validation
export const validateCapacity = (capacity) => {
  if (!capacity || capacity === '') {
    return { valid: false, error: 'Capacity is required' };
  }
  const cap = parseInt(capacity);
  if (isNaN(cap) || cap < 1) {
    return { valid: false, error: 'Capacity must be a positive number' };
  }
  if (cap > 10000) {
    return { valid: false, error: 'Capacity cannot exceed 10,000' };
  }
  return { valid: true };
};

// Service code validation
export const validateServiceCode = (code) => {
  if (!code || code.trim().length === 0) {
    return { valid: false, error: 'Service code is required' };
  }
  if (code.length < 2) {
    return { valid: false, error: 'Service code must be at least 2 characters' };
  }
  if (code.length > 20) {
    return { valid: false, error: 'Service code cannot exceed 20 characters' };
  }
  if (!/^[A-Z0-9_-]+$/.test(code)) {
    return { valid: false, error: 'Service code can only contain uppercase letters, numbers, underscores, and hyphens' };
  }
  return { valid: true };
};

// Service name validation
export const validateServiceName = (name) => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Service name is required' };
  }
  if (name.length < 2) {
    return { valid: false, error: 'Service name must be at least 2 characters' };
  }
  if (name.length > 100) {
    return { valid: false, error: 'Service name cannot exceed 100 characters' };
  }
  return { valid: true };
};

// Description validation
export const validateDescription = (description) => {
  if (!description || description.trim().length === 0) {
    return { valid: false, error: 'Description is required' };
  }
  if (description.length < 5) {
    return { valid: false, error: 'Description must be at least 5 characters' };
  }
  if (description.length > 500) {
    return { valid: false, error: 'Description cannot exceed 500 characters' };
  }
  return { valid: true };
};

// Validate signup form
export const validateSignupForm = (formData) => {
  const errors = {};

  const usernameValidation = validateUsername(formData.username);
  if (!usernameValidation.valid) errors.username = usernameValidation.error;

  const emailValidation = validateEmail(formData.email);
  if (!emailValidation.valid) errors.email = emailValidation.error;

  const passwordValidation = validatePassword(formData.password);
  if (!passwordValidation.valid) errors.password = passwordValidation.error;

  const fullnameValidation = validateFullname(formData.fullname);
  if (!fullnameValidation.valid) errors.fullname = fullnameValidation.error;

  const roleValidation = validateRole(formData.role);
  if (!roleValidation.valid) errors.role = roleValidation.error;

  if (formData.role !== 'customer') {
    const branchValidation = validateBranchId(formData.branchId);
    if (!branchValidation.valid) errors.branchId = branchValidation.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Validate login form
export const validateLoginForm = (username, password) => {
  const errors = {};

  if (!username || username.trim().length === 0) {
    errors.username = 'Username is required';
  }

  if (!password || password.length === 0) {
    errors.password = 'Password is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};
