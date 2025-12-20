import api from './api';

export const userManagementService = {
  // GET all users
  getAllUsers: async () => {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to fetch users';
      throw new Error(errorMessage);
    }
  },

  // GET user by ID
  getUserById: async (userId) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }
    try {
      const response = await api.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || `Failed to fetch user with ID ${userId}`;
      throw new Error(errorMessage);
    }
  },

  // UPDATE user by ID
  updateUser: async (userId, userData) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }
    if (!userData || typeof userData !== 'object') {
      throw new Error('User data is required');
    }
    try {
      const response = await api.put(`/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to update user';
      throw new Error(errorMessage);
    }
  },

  // DELETE user by ID
  deleteUser: async (userId) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }
    try {
      const response = await api.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to delete user';
      throw new Error(errorMessage);
    }
  },

  /**
   * Format user data for display with proper date/time handling
   */
  formatUserData: (user) => {
    if (!user) return null;

    return {
      id: user.id,
      username: user.username,
      fullname: user.fullname || 'N/A',
      email: user.email || 'N/A',
      role: user.role || 'CUSTOMER',
      branchId: user.branchId || 'N/A',
      createdAt: user.createdAt ? new Date(user.createdAt).toLocaleString() : 'N/A',
      lastLogin: user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never logged in',
    };
  },

  /**
   * Get role styling for display
   */
  getRoleStyle: (role) => {
    const roleMap = {
      ADMIN: { label: 'Admin', color: '#ff4444', bgColor: '#ffe0e0' },
      EMPLOYEE: { label: 'Employee', color: '#0066cc', bgColor: '#e0e6ff' },
      CUSTOMER: { label: 'Customer', color: '#00aa00', bgColor: '#e0ffe0' },
    };
    return roleMap[role] || { label: role, color: '#000000', bgColor: '#f0f0f0' };
  },
};
