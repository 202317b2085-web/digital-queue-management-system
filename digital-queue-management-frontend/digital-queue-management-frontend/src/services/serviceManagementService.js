import api from './api';

export const serviceManagementService = {
  // GET all services
  getAllServices: async () => {
    try {
      const response = await api.get('/services');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch services';
      throw new Error(errorMessage);
    }
  },

  // GET service by ID (numeric)
  getServiceById: async (id) => {
    try {
      const response = await api.get(`/services/${id}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || `Failed to fetch service with ID ${id}`;
      throw new Error(errorMessage);
    }
  },

  // GET service by code (string)
  getServiceByCode: async (code) => {
    try {
      const response = await api.get(`/services/code/${code}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || `Failed to fetch service with code ${code}`;
      throw new Error(errorMessage);
    }
  },

  // CREATE new service
  createService: async (serviceData) => {
    try {
      const response = await api.post('/services', serviceData);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create service';
      throw new Error(errorMessage);
    }
  },

  // UPDATE service by ID
  updateService: async (id, serviceData) => {
    try {
      const response = await api.put(`/services/${id}`, serviceData);
      return response.data;
    } catch (error) {
      const status = error.response?.status;
      if (status === 409) {
        throw new Error('Service code must be unique. This code already exists.');
      }
      const errorMessage = error.response?.data?.message || 'Failed to update service';
      throw new Error(errorMessage);
    }
  },

  // DELETE service by ID
  deleteService: async (id) => {
    try {
      const response = await api.delete(`/services/${id}`);
      return response.data;
    } catch (error) {
      const status = error.response?.status;
      if (status === 409) {
        throw new Error('Cannot delete this service. It has associated tokens.');
      }
      const errorMessage = error.response?.data?.message || 'Failed to delete service';
      throw new Error(errorMessage);
    }
  },
};
