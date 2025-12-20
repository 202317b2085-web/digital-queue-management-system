import React, { useState } from 'react';
import { employeeService } from '../../services/employeeService';

const NoShowManagement = ({ onActionComplete }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('check'); // 'check', 'reinstate', 'arrived'
  const [reinstateTokenId, setReinstateTokenId] = useState('');
  const [arrivedTokenId, setArrivedTokenId] = useState('');
  const [arrivedCounterIndex, setArrivedCounterIndex] = useState('');

  const handleCheckNoShows = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await employeeService.checkNoShows();
      setMessage(response.data.message || 'No-show check completed successfully');
      if (onActionComplete) onActionComplete();
    } catch (err) {
      setError(err.message || 'Failed to check no-shows');
    } finally {
      setLoading(false);
    }
  };

  const handleReinstateCustomer = async () => {
    if (!reinstateTokenId.trim()) {
      setError('Please enter a token ID');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');
    try {
      const tokenId = parseInt(reinstateTokenId, 10);
      const response = await employeeService.reinstateCustomer(tokenId);
      setMessage(response.data.message || 'Customer reinstated successfully');
      setReinstateTokenId('');
      if (onActionComplete) onActionComplete();
    } catch (err) {
      setError(err.message || 'Failed to reinstate customer');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerArrived = async () => {
    if (!arrivedTokenId.trim()) {
      setError('Please enter a token ID');
      return;
    }
    if (!arrivedCounterIndex.trim()) {
      setError('Please enter a counter number');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');
    try {
      const tokenId = parseInt(arrivedTokenId, 10);
      const counterIndex = parseInt(arrivedCounterIndex, 10);
      const response = await employeeService.customerArrived(tokenId, counterIndex);
      setMessage(response.data.message || 'Customer reinserted into queue successfully');
      setArrivedTokenId('');
      setArrivedCounterIndex('');
      if (onActionComplete) onActionComplete();
    } catch (err) {
      setError(err.message || 'Failed to reinstate customer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-show-management border rounded-lg shadow-md p-6 bg-white">
      <h3 className="text-xl font-bold mb-4 text-gray-800">No-Show Management</h3>

      {/* Tabs */}
      <div className="tabs flex border-b mb-6">
        <button
          className={`tab px-4 py-2 font-semibold transition ${
            activeTab === 'check'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
          onClick={() => {
            setActiveTab('check');
            setError('');
            setMessage('');
          }}
        >
          Check No-Shows
        </button>
        <button
          className={`tab px-4 py-2 font-semibold transition ${
            activeTab === 'reinstate'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
          onClick={() => {
            setActiveTab('reinstate');
            setError('');
            setMessage('');
          }}
        >
          Reinstate Customer
        </button>
        <button
          className={`tab px-4 py-2 font-semibold transition ${
            activeTab === 'arrived'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
          onClick={() => {
            setActiveTab('arrived');
            setError('');
            setMessage('');
          }}
        >
          Customer Arrived
        </button>
      </div>

      {/* Check No-Shows Tab */}
      {activeTab === 'check' && (
        <div className="tab-content">
          <p className="text-gray-600 mb-4">
            Check all counters for customers who haven't arrived within the timeout period. Those customers will be marked as HOLD.
          </p>
          <button
            onClick={handleCheckNoShows}
            disabled={loading}
            className={`w-full py-3 px-4 rounded font-semibold text-white transition ${
              loading
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            }`}
          >
            {loading ? 'Checking...' : 'Check No-Shows'}
          </button>
        </div>
      )}

      {/* Reinstate Customer Tab */}
      {activeTab === 'reinstate' && (
        <div className="tab-content">
          <p className="text-gray-600 mb-4">
            Manually reinstate a customer who was on hold. Enter the token ID to reinstate them into the queue.
          </p>
          <div className="form-group mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Token ID
            </label>
            <input
              type="number"
              value={reinstateTokenId}
              onChange={(e) => setReinstateTokenId(e.target.value)}
              placeholder="Enter token ID (e.g., 37)"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>
          <button
            onClick={handleReinstateCustomer}
            disabled={loading}
            className={`w-full py-3 px-4 rounded font-semibold text-white transition ${
              loading
                ? 'bg-green-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 active:bg-green-800'
            }`}
          >
            {loading ? 'Reinstating...' : 'Reinstate Customer'}
          </button>
        </div>
      )}

      {/* Customer Arrived Tab */}
      {activeTab === 'arrived' && (
        <div className="tab-content">
          <p className="text-gray-600 mb-4">
            Confirm that a customer who was on hold has now arrived. They will be reinserted at position 7 (or end of queue if fewer than 7 customers).
          </p>
          <div className="form-group mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Token ID
            </label>
            <input
              type="number"
              value={arrivedTokenId}
              onChange={(e) => setArrivedTokenId(e.target.value)}
              placeholder="Enter token ID"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>
          <div className="form-group mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Counter Number
            </label>
            <input
              type="number"
              value={arrivedCounterIndex}
              onChange={(e) => setArrivedCounterIndex(e.target.value)}
              placeholder="Enter counter number (e.g., 1)"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>
          <button
            onClick={handleCustomerArrived}
            disabled={loading}
            className={`w-full py-3 px-4 rounded font-semibold text-white transition ${
              loading
                ? 'bg-purple-400 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700 active:bg-purple-800'
            }`}
          >
            {loading ? 'Reinserting...' : 'Confirm Customer Arrived'}
          </button>
        </div>
      )}

      {/* Messages */}
      {message && (
        <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
          ✓ {message}
        </div>
      )}
      {error && (
        <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          ✗ {error}
        </div>
      )}
    </div>
  );
};

export default NoShowManagement;
