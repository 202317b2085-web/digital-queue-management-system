import api from './api';
import { validateBranchId, validateCounterId } from '../utils/validators';

/**
 * Queue Management Service
 * Handles all queue-related API calls for viewing tokens by branch or counter
 */
export const queueService = {
  /**
   * Get all tokens in queue for a specific branch
   * GET /api/queue/branch/{branchId}
   */
  getQueueByBranch: async (branchId) => {
    const branchValidation = validateBranchId(branchId);
    if (!branchValidation.valid) throw new Error(branchValidation.error);

    try {
      const response = await api.get(`/queue/branch/${branchId}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch queue for branch';
      throw new Error(errorMessage);
    }
  },

  /**
   * Get all tokens assigned to a specific counter
   * GET /api/queue/counter/{counterId}
   */
  getQueueByCounter: async (counterId) => {
    const counterValidation = validateCounterId(counterId);
    if (!counterValidation.valid) throw new Error(counterValidation.error);

    try {
      const response = await api.get(`/queue/counter/${counterId}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch queue for counter';
      throw new Error(errorMessage);
    }
  },

  /**
   * Get queue status summary for a branch
   * GET /api/queue/branch/{branchId}/status
   */
  getBranchQueueStatus: async (branchId) => {
    const branchValidation = validateBranchId(branchId);
    if (!branchValidation.valid) throw new Error(branchValidation.error);

    try {
      const response = await api.get(`/queue/branch/${branchId}/status`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch branch queue status';
      throw new Error(errorMessage);
    }
  },

  /**
   * Get queue status summary for a counter
   * GET /api/queue/counter/{counterId}/status
   */
  getCounterQueueStatus: async (counterId) => {
    const counterValidation = validateCounterId(counterId);
    if (!counterValidation.valid) throw new Error(counterValidation.error);

    try {
      const response = await api.get(`/queue/counter/${counterId}/status`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch counter queue status';
      throw new Error(errorMessage);
    }
  },

  /**
   * Format timestamp for display (handles null values)
   */
  formatTimestamp: (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = new Date(timestamp);
      return date.toLocaleString();
    } catch {
      return 'Invalid date';
    }
  },

  /**
   * Format token status for display with styling hints
   */
  formatTokenStatus: (status) => {
    const statusMap = {
      WAITING: { label: 'Waiting', color: 'blue' },
      ACTIVE: { label: 'Active', color: 'green' },
      COMPLETED: { label: 'Completed', color: 'gray' },
      NO_SHOW: { label: 'No Show', color: 'red' },
      HOLD: { label: 'On Hold', color: 'orange' },
      CANCELLED: { label: 'Cancelled', color: 'darkred' },
    };
    return statusMap[status] || { label: status, color: 'black' };
  },
};
