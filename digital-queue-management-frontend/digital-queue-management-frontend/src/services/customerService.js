import api from './api';
import { validateBranchId } from '../utils/validators';

export const customerService = {
  joinQueue: async (userId, branchId, serviceCode) => {
    // Validate inputs
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }

    const branchValidation = validateBranchId(branchId);
    if (!branchValidation.valid) throw new Error(branchValidation.error);

    if (!serviceCode || serviceCode.trim() === '') {
      throw new Error('Service code is required');
    }

    try {
      return api.post('/customer/join', { userId, branchId, serviceCode });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to join queue';
      throw new Error(errorMessage);
    }
  },

  getMyTokens: async (userId) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }

    try {
      return api.get(`/customer/mytokens/${userId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch your tokens';
      throw new Error(errorMessage);
    }
  },

  getTokenStatus: async (tokenNumber) => {
    if (!tokenNumber || tokenNumber.trim().length === 0) {
      throw new Error('Token number is required');
    }

    try {
      return api.get(`/customer/status/${tokenNumber}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch token status';
      throw new Error(errorMessage);
    }
  },

  cancelToken: async (tokenNumber) => {
    if (!tokenNumber || tokenNumber.trim().length === 0) {
      throw new Error('Token number is required');
    }

    try {
      return api.post(`/customer/cancel/${tokenNumber}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to cancel token';
      throw new Error(errorMessage);
    }
  },

  getAllBranches: async () => {
    try {
      return api.get('/branches');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch branches';
      throw new Error(errorMessage);
    }
  },

  getAllServices: async () => {
    try {
      return api.get('/services');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch services';
      throw new Error(errorMessage);
    }
  },

  // Get branch details
  getBranchDetails: async (branchId) => {
    const branchValidation = validateBranchId(branchId);
    if (!branchValidation.valid) throw new Error(branchValidation.error);

    try {
      return api.get(`/branches/${branchId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch branch details';
      throw new Error(errorMessage);
    }
  },

  // Get service details
  getServiceDetails: async (serviceCode) => {
    if (!serviceCode || serviceCode.trim() === '') {
      throw new Error('Service code is required');
    }

    try {
      return api.get(`/services/${serviceCode}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch service details';
      throw new Error(errorMessage);
    }
  },

  // Profile endpoints
  getUserProfile: async () => {
    try {
      return api.get('/user/profile');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch profile';
      throw new Error(errorMessage);
    }
  },

  getUserProfileById: async (userId) => {
    if (!userId || userId <= 0) {
      throw new Error('Invalid user ID');
    }

    try {
      return api.get(`/user/${userId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch user profile';
      throw new Error(errorMessage);
    }
  },

  updateUserProfile: async (data) => {
    if (!data) {
      throw new Error('Profile data is required');
    }

    try {
      return api.put('/user/profile', data);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      throw new Error(errorMessage);
    }
  },

  checkUserExists: async (username) => {
    if (!username || username.trim() === '') {
      throw new Error('Username is required');
    }

    try {
      return api.get(`/user/exists/${username}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Username check failed';
      throw new Error(errorMessage);
    }
  },

  // Queue management endpoints
  getQueueByBranch: async (branchId) => {
    if (!branchId || branchId <= 0) {
      throw new Error('Invalid branch ID');
    }

    try {
      return api.get(`/queue/branch/${branchId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch queue';
      throw new Error(errorMessage);
    }
  },

  getQueueByCounter: async (counterId) => {
    if (!counterId || counterId <= 0) {
      throw new Error('Invalid counter ID');
    }

    try {
      return api.get(`/queue/counter/${counterId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch counter queue';
      throw new Error(errorMessage);
    }
  },

  getBranchQueueStatus: async (branchId) => {
    if (!branchId || branchId <= 0) {
      throw new Error('Invalid branch ID');
    }

    try {
      return api.get(`/queue/branch/${branchId}/status`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch queue status';
      throw new Error(errorMessage);
    }
  },

  getCounterQueueStatus: async (counterId) => {
    if (!counterId || counterId <= 0) {
      throw new Error('Invalid counter ID');
    }

    try {
      return api.get(`/queue/counter/${counterId}/status`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch counter status';
      throw new Error(errorMessage);
    }
  },

  // Service details endpoints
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

  // Branch details endpoints
  getBranchById: async (branchId) => {
    if (!branchId || branchId <= 0) {
      throw new Error('Invalid branch ID');
    }

    try {
      return api.get(`/branches/${branchId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch branch';
      throw new Error(errorMessage);
    }
  },
};