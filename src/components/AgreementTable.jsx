import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { agreementAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { calculateStatus, getStatusColor, getStatusEmoji, getDaysRemaining } from '../utils/statusCalculator';

const AgreementTable = () => {
  const [agreements, setAgreements] = useState([]);
  const [filteredAgreements, setFilteredAgreements] = useState([]);
  const [activeTab, setActiveTab] = useState('Customer');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      setTimeout(() => setSuccessMessage(''), 5000);
    }
    if (location.state?.filterStatus) {
      setStatusFilter(location.state.filterStatus);
    }
    fetchAgreements();
  }, []);

  useEffect(() => {
    filterAgreements();
  }, [agreements, activeTab, searchTerm, statusFilter]);

  // Auto-switch to first tab with matching agreements when status filter is applied
  useEffect(() => {
    if (statusFilter && agreements.length > 0) {
      const tabs = ['Customer', 'Vendor', 'Other', 'Finance'];
      const firstNonEmptyTab = tabs.find(tab =>
        agreements.some(a =>
          a.agreement_type === tab && calculateStatus(a.end_date) === statusFilter
        )
      );
      if (firstNonEmptyTab && firstNonEmptyTab !== activeTab) {
        setActiveTab(firstNonEmptyTab);
      }
    }
  }, [statusFilter, agreements]);

  const fetchAgreements = async () => {
    try {
      const response = await agreementAPI.getAll();
      setAgreements(response.data);
    } catch (err) {
      setError('Failed to load agreements');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterAgreements = () => {
    let filtered = agreements.filter(a => a.agreement_type === activeTab);

    if (statusFilter) {
      filtered = filtered.filter(a => calculateStatus(a.end_date) === statusFilter);
    }

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(a =>
        a.agreement_name.toLowerCase().includes(search) ||
        a.counterparty_name.toLowerCase().includes(search) ||
        calculateStatus(a.end_date).includes(search)
      );
    }

    setFilteredAgreements(filtered);
    setCurrentPage(1);
  };

  const handleDownload = async (agreement) => {
    try {
      const response = await agreementAPI.download(agreement.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${agreement.agreement_name}.${agreement.file_path.split('.').pop()}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download file');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this agreement?')) {
      return;
    }

    try {
      await agreementAPI.delete(id);
      setAgreements(prev => prev.filter(a => a.id !== id));
      setSuccessMessage('Agreement deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      alert('Failed to delete agreement');
      console.error(err);
    }
  };

  const canDelete = (agreement) => {
    return isAdmin || agreement.user_id === user?.id;
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAgreements.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAgreements.length / itemsPerPage);

  const getTypeSpecificField = (agreement) => {
    switch (agreement.agreement_type) {
      case 'Customer': return agreement.segment;
      case 'Vendor': return agreement.vendor_type;
      case 'Other': return agreement.other_type;
      case 'Finance': return agreement.contract_type;
      default: return '-';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading agreements...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <img src="/onmove.png" alt="OnMove" className="h-8 w-auto mr-3" />
              <h1 className="text-xl font-bold text-gray-900">Agreement Tracker</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={() => navigate('/dashboard')} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">Dashboard</button>
              <button onClick={() => navigate('/upload')} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700">Upload Agreement</button>
              <button onClick={() => { logout(); navigate('/login'); }} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">All Agreements</h2>
        </div>

        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-800">{successMessage}</p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="border-b border-gray-200 mb-4">
            <div className="flex space-x-4">
              {['Customer', 'Vendor', 'Other', 'Finance'].map(tab => {
                const count = agreements.filter(a =>
                  a.agreement_type === tab &&
                  (!statusFilter || calculateStatus(a.end_date) === statusFilter)
                ).length;
                return (
                  <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 text-sm font-medium border-b-2 ${activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    {tab} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-4">
            <input type="text" placeholder="Search by name, counterparty, or status..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          {statusFilter && (
            <div className="mb-4 flex items-center">
              <span className="text-sm text-gray-600 mr-2">Filtering by status:</span>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                statusFilter === 'red' ? 'bg-red-100 text-red-800' :
                statusFilter === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                statusFilter === 'green' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {statusFilter === 'red' ? 'Critical' :
                 statusFilter === 'yellow' ? 'Urgent' :
                 statusFilter === 'green' ? 'Early Warning' : 'Safe'}
              </span>
              <button
                onClick={() => setStatusFilter(null)}
                className="ml-2 text-sm text-indigo-600 hover:text-indigo-800"
              >
                Clear filter
              </button>
            </div>
          )}

          {currentItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No agreements found for this category.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Counterparty</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {activeTab === 'Customer' ? 'Segment' : activeTab === 'Vendor' ? 'Vendor Type' : activeTab === 'Other' ? 'Other Type' : 'Contract Type'}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">End Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.map((agreement) => {
                      const status = calculateStatus(agreement.end_date);
                      const daysRemaining = getDaysRemaining(agreement.end_date);
                      return (
                        <tr key={agreement.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{agreement.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{agreement.agreement_name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{agreement.counterparty_name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getTypeSpecificField(agreement)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(agreement.start_date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(agreement.end_date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(status)}`}>
                              {getStatusEmoji(status)} {daysRemaining} days
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button onClick={() => handleDownload(agreement)} className="text-indigo-600 hover:text-indigo-900 mr-3">Download</button>
                            {canDelete(agreement) && (
                              <button onClick={() => handleDelete(agreement.id)} className="text-red-600 hover:text-red-900">Delete</button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-gray-700">Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredAgreements.length)} of {filteredAgreements.length} results</div>
                  <div className="flex space-x-2">
                    <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50">Previous</button>
                    <span className="px-3 py-1 text-sm">Page {currentPage} of {totalPages}</span>
                    <button onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50">Next</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgreementTable;
