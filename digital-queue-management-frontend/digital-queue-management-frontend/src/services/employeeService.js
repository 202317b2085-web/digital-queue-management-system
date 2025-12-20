import api from './api';
import { validateCounterId, validateTokenId } from '../utils/validators';

export const employeeService = {
  callNext: async (branchId, counter) => {
    if (!branchId || branchId <= 0) {
      throw new Error('Invalid branch ID');
    }

    const counterValidation = validateCounterId(counter);
    if (!counterValidation.valid) throw new Error(counterValidation.error);

    try {
      return api.post('/employee/callNext', { branchId, counter });
    } catch (error) {
      // Build a more informative error message to aid debugging
      const status = error.response?.status;
      const respData = error.response?.data;
      const serverMsg = respData?.message || respData?.error || (typeof respData === 'string' ? respData : null);
      const errorMessage = serverMsg || (status ? `Server responded with status ${status}` : error.message || 'Failed to call next token');
      const err = new Error(errorMessage);
      // include original axios response on the thrown error for callers that want to inspect
      err.response = error.response;
      throw err;
    }
  },

  getPendingTokens: async (employeeId) => {
    try {
      // If employeeId is provided, pass it as a query parameter for counter-based filtering
      if (employeeId) {
        return api.get('/employee/tokens', { params: { employeeId } });
      }
      // Backward compatibility: if no employeeId, fetch all tokens
      return api.get('/employee/tokens');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch pending tokens';
      throw new Error(errorMessage);
    }
  },

  completeToken: async (tokenId) => {
    const tokenValidation = validateTokenId(tokenId);
    if (!tokenValidation.valid) throw new Error(tokenValidation.error);

    try {
      return api.post('/employee/complete', { tokenId });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to complete token';
      throw new Error(errorMessage);
    }
  },

  holdToken: async (tokenId) => {
    // Accept numeric or string tokenId; coerce to number for consistency
    const id = Number(tokenId);
    const tokenValidation = validateTokenId(id);
    if (!tokenValidation.valid) throw new Error(tokenValidation.error);

    try {
      const response = await api.post(`/employee/hold/${id}`);
      return response;
    } catch (error) {
      const serverMsg = error.response?.data?.message || error.response?.data?.error;
      const status = error.response?.status;
      const errorMessage = serverMsg || (status ? `Server responded with status ${status}` : 'Failed to hold token');
      // attach original response for callers that want to inspect
      const err = new Error(errorMessage);
      err.response = error.response;
      throw err;
    }
  },

  serveNextCustomer: async (counterId) => {
    const counterValidation = validateCounterId(counterId);
    if (!counterValidation.valid) throw new Error(counterValidation.error);

    try {
      return api.post('/employee/next', null, { params: { counterId } });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to serve next customer';
      throw new Error(errorMessage);
    }
  },

  completeTokenById: async (tokenId) => {
    const tokenValidation = validateTokenId(tokenId);
    if (!tokenValidation.valid) throw new Error(tokenValidation.error);

    try {
      return api.post(`/employee/complete/${tokenId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to complete token';
      throw new Error(errorMessage);
    }
  },
  
  transferToken: async (tokenId, targetCounter) => {
    if (!tokenId) throw new Error('Invalid token ID');
    if (!targetCounter || isNaN(targetCounter) || targetCounter <= 0) throw new Error('Invalid target counter');
    try {
      return api.post('/employee/transfer', { tokenId, targetCounter });
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to transfer token';
      throw new Error(errorMessage);
    }
  },

  /**
   * Trigger no-show timeout check across all counters
   * Checks if any customers haven't arrived and marks them as HOLD
   */
  checkNoShows: async () => {
    try {
      return api.post('/employee/check-no-shows');
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to check no-shows';
      throw new Error(errorMessage);
    }
  },

  /**
   * Reinstate a customer who was on hold but has now arrived
   * Request body: {"tokenId": <id>, "counterIndex": <counter_number>}
   */
  customerArrived: async (tokenId, counterIndex) => {
    const tokenValidation = validateTokenId(tokenId);
    if (!tokenValidation.valid) throw new Error(tokenValidation.error);
    const counterValidation = validateCounterId(counterIndex);
    if (!counterValidation.valid) throw new Error(counterValidation.error);

    try {
      return api.post('/employee/customer-arrived', { tokenId, counterIndex });
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to reinstate customer';
      throw new Error(errorMessage);
    }
  },

  /**
   * Manually reinstate a no-show customer (simpler, only requires token ID)
   */
  reinstateCustomer: async (tokenId) => {
    const tokenValidation = validateTokenId(tokenId);
    if (!tokenValidation.valid) throw new Error(tokenValidation.error);

    try {
      return api.post(`/employee/reinstate-customer/${tokenId}`);
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to reinstate customer';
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

  getHeldTokens: async (employeeId) => {
    try {
      // If employeeId is provided, pass it as a query parameter for counter-based filtering
      if (employeeId) {
        return api.get('/employee/held-tokens', { params: { employeeId } });
      }
      // Backward compatibility: if no employeeId, fetch all held tokens
      return api.get('/employee/held-tokens');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch held tokens';
      throw new Error(errorMessage);
    }
  },

  getCompletedTokens: async (employeeId) => {
    try {
      // If employeeId is provided, pass it as a query parameter for counter-based filtering
      if (employeeId) {
        return api.get('/employee/completed-tokens', { params: { employeeId } });
      }
      // Backward compatibility: if no employeeId, fetch all completed tokens
      return api.get('/employee/completed-tokens');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch completed tokens';
      throw new Error(errorMessage);
    }
  },

  getCancelledTokens: async (employeeId) => {
    try {
      // If employeeId is provided, pass it as a query parameter for counter-based filtering
      if (employeeId) {
        return api.get('/employee/cancelled-tokens', { params: { employeeId } });
      }
      // Backward compatibility: if no employeeId, fetch all cancelled tokens
      return api.get('/employee/cancelled-tokens');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch cancelled tokens';
      throw new Error(errorMessage);
    }
  },
};