import api from './api';
import {
  validateBranchName,
  validateAddress,
  validateCapacity,
  validateServiceCode,
  validateServiceName,
  validateDescription,
} from '../utils/validators';

export const adminService = {
  getAllQueues: async () => {
    try {
      return api.get('/admin/queues');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch queues';
      throw new Error(errorMessage);
    }
  },

  triggerRebalance: async () => {
    try {
      return api.post('/admin/rebalance');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to trigger rebalance';
      throw new Error(errorMessage);
    }
  },

  getAllTokens: async () => {
    try {
      return api.get('/admin/tokens');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch tokens';
      throw new Error(errorMessage);
    }
  },

  getUsers: async () => {
    try {
      return api.get('/admin/users');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch users';
      throw new Error(errorMessage);
    }
  },

  getBranches: async () => {
    try {
      return api.get('/branches');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch branches';
      throw new Error(errorMessage);
    }
  },

  getBranchById: async (branchId) => {
    if (!branchId || branchId <= 0) {
      throw new Error('Invalid branch ID');
    }
    try {
      return api.get(`/branches/${branchId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch branch';
      throw new Error(errorMessage);
    }
  },

  getServices: async () => {
    try {
      return api.get('/services');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch services';
      throw new Error(errorMessage);
    }
  },

  // Create a new branch
  createBranch: async (branchData) => {
    // Validate branch data
    const nameValidation = validateBranchName(branchData.name);
    if (!nameValidation.valid) throw new Error(nameValidation.error);

    const addressValidation = validateAddress(branchData.address);
    if (!addressValidation.valid) throw new Error(addressValidation.error);

    const capacityValidation = validateCapacity(branchData.capacity);
    if (!capacityValidation.valid) throw new Error(capacityValidation.error);

    try {
      return api.post('/branches', branchData);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create branch';
      throw new Error(errorMessage);
    }
  },

  // Update a branch
  updateBranch: async (branchId, branchData) => {
    if (!branchId || branchId <= 0) {
      throw new Error('Invalid branch ID');
    }

    try {
      return api.put(`/branches/${branchId}`, branchData);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update branch';
      throw new Error(errorMessage);
    }
  },

  // Delete a branch
  deleteBranch: async (branchId) => {
    if (!branchId || branchId <= 0) {
      throw new Error('Invalid branch ID');
    }

    try {
      return api.delete(`/branches/${branchId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete branch';
      throw new Error(errorMessage);
    }
  },

  // Create a new service
  createService: async (serviceData) => {
    // Validate service data
    const codeValidation = validateServiceCode(serviceData.code);
    if (!codeValidation.valid) throw new Error(codeValidation.error);

    const nameValidation = validateServiceName(serviceData.name);
    if (!nameValidation.valid) throw new Error(nameValidation.error);

    const descriptionValidation = validateDescription(serviceData.description);
    if (!descriptionValidation.valid) throw new Error(descriptionValidation.error);

    try {
      return api.post('/services', serviceData);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create service';
      throw new Error(errorMessage);
    }
  },

  // Update a service
  updateService: async (serviceId, serviceData) => {
    if (!serviceId || serviceId <= 0) {
      throw new Error('Invalid service ID');
    }

    try {
      return api.put(`/services/${serviceId}`, serviceData);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update service';
      throw new Error(errorMessage);
    }
  },

  // Delete a service
  deleteService: async (serviceId) => {
    if (!serviceId || serviceId <= 0) {
      throw new Error('Invalid service ID');
    }

    try {
      return api.delete(`/services/${serviceId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete service';
      throw new Error(errorMessage);
    }
  },

  // Get queue statistics
  getQueueStats: async () => {
    try {
      return api.get('/admin/stats');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch queue statistics';
      throw new Error(errorMessage);
    }
  },

  // Get token history
  getTokenHistory: async (filters = {}) => {
    try {
      return api.get('/admin/token-history', { params: filters });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch token history';
      throw new Error(errorMessage);
    }
  },

  // User Management endpoints
  getAllUsers: async () => {
    try {
      return api.get('/users');
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch all users';
      throw new Error(errorMessage);
    }
  },

  getUserById: async (userId) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }

    try {
      return api.get(`/users/${userId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch user';
      throw new Error(errorMessage);
    }
  },

  updateUser: async (userId, userData) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }

    if (!userData) {
      throw new Error('User data is required');
    }

    try {
      return api.put(`/users/${userId}`, userData);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update user';
      throw new Error(errorMessage);
    }
  },

  deleteUser: async (userId) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }

    try {
      return api.delete(`/users/${userId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to delete user';
      throw new Error(errorMessage);
    }
  },

  // Service endpoints for admin
  getServiceById: async (serviceId) => {
    if (!serviceId || serviceId <= 0) {
      throw new Error('Invalid service ID');
    }

    try {
      return api.get(`/services/${serviceId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch service';
      throw new Error(errorMessage);
    }
  },

  getServiceByCode: async (serviceCode) => {
    if (!serviceCode || serviceCode.trim() === '') {
      throw new Error('Service code is required');
    }

    try {
      return api.get(`/services/code/${serviceCode}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch service';
      throw new Error(errorMessage);
    }
  },

  getUserProfile: async () => {
    try {
      return api.get('/user/profile');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch profile';
      throw new Error(errorMessage);
    }
  },

  updateUserProfile: async (profileData) => {
    try {
      return api.put('/user/profile', profileData);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      throw new Error(errorMessage);
    }
  },

  getRebalancingStatus: async () => {
    try {
      return api.get('/admin/rebalancing/status');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch rebalancing status';
      throw new Error(errorMessage);
    }
  },

  getRebalancingHistory: async () => {
    try {
      return api.get('/admin/rebalancing/history');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch rebalancing history';
      throw new Error(errorMessage);
    }
  },

  setAutoRebalance: async (enabled) => {
    try {
      return api.post(`/admin/rebalancing/auto-rebalance?enabled=${enabled}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message || 'Failed to update auto rebalance setting';
      throw new Error(errorMessage);
    }
  },

  setRebalanceFrequency: async (intervalSeconds) => {
    try {
      return api.post(`/admin/rebalancing/frequency?intervalSeconds=${intervalSeconds}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update rebalance frequency';
      throw new Error(errorMessage);
    }
  },

  createManualRebalance: async (rebalanceRequest) => {
    try {
      return api.post('/admin/rebalancing', rebalanceRequest);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create manual rebalance';
      throw new Error(errorMessage);
    }
  },

  triggerManualRebalance: async () => {
    try {
      return api.post('/admin/rebalancing/trigger');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to trigger manual rebalance';
      throw new Error(errorMessage);
    }
  },

  getRebalancingById: async (rebalancingId) => {
    if (!rebalancingId || rebalancingId <= 0) {
      throw new Error('Invalid rebalancing ID');
    }
    try {
      return api.get(`/admin/rebalancing/${rebalancingId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch rebalancing record';
      throw new Error(errorMessage);
    }
  },

  deleteRebalancing: async (rebalancingId) => {
    if (!rebalancingId || rebalancingId <= 0) {
      throw new Error('Invalid rebalancing ID');
    }
    try {
      return api.delete(`/admin/rebalancing/${rebalancingId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete rebalancing record';
      throw new Error(errorMessage);
    }
  },
};