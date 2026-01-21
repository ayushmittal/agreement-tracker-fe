import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { agreementAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

const AgreementForm = () => {
  const [formData, setFormData] = useState({
    agreement_name: '',
    counterparty_name: '',
    agreement_type: 'Customer',
    segment: '',
    vendor_type: '',
    other_type: '',
    contract_type: '',
    start_date: '',
    end_date: '',
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const agreementTypes = ['Customer', 'Vendor', 'Other', 'Finance'];
  const segments = ['Velocity', 'Delta', 'Falcon'];
  const vendorTypes = ['Managed', 'Zast Now', 'Other Expenses', 'Fleet Agreements', 'Rental Agreements'];
  const otherTypes = ['Other Expenses', 'Fleet Agreements', 'Rental Agreements'];
  const contractTypes = ['Borrowings', 'Compliance', 'Legal Others'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'agreement_type' && {
        segment: '',
        vendor_type: '',
        other_type: '',
        contract_type: ''
      })
    }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      
      const allowedTypes = ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png'];
      const fileExt = '.' + selectedFile.name.split('.').pop().toLowerCase();
      if (!allowedTypes.includes(fileExt)) {
        setError('File type not allowed. Please upload PDF, DOCX, or image files.');
        return;
      }
      
      setFile(selectedFile);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    if (new Date(formData.end_date) <= new Date(formData.start_date)) {
      setError('End date must be after start date');
      return;
    }

    if (formData.agreement_type === 'Customer' && !formData.segment) {
      setError('Please select a segment for Customer agreements');
      return;
    }
    if (formData.agreement_type === 'Vendor' && !formData.vendor_type) {
      setError('Please select a vendor type for Vendor agreements');
      return;
    }
    if (formData.agreement_type === 'Other' && !formData.other_type) {
      setError('Please select an other type for Other agreements');
      return;
    }
    if (formData.agreement_type === 'Finance' && !formData.contract_type) {
      setError('Please select a contract type for Finance agreements');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          data.append(key, formData[key]);
        }
      });
      data.append('file', file);

      await agreementAPI.create(data);
      navigate('/agreements', { state: { message: 'Agreement uploaded successfully!' } });
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload agreement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
              <button onClick={() => navigate('/agreements')} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">View Agreements</button>
              <button onClick={() => { logout(); navigate('/login'); }} className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Upload New Agreement</h2>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Agreement Name *</label>
              <input type="text" name="agreement_name" required value={formData.agreement_name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="Enter agreement name" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Counterparty Name *</label>
              <input type="text" name="counterparty_name" required value={formData.counterparty_name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="Enter counterparty name" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Agreement Type *</label>
              <div className="grid grid-cols-4 gap-2">
                {agreementTypes.map(type => (
                  <button key={type} type="button" onClick={() => setFormData(prev => ({ ...prev, agreement_type: type, segment: '', vendor_type: '', other_type: '', contract_type: '' }))} className={`px-4 py-2 text-sm font-medium rounded-md ${formData.agreement_type === type ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{type}</button>
                ))}
              </div>
            </div>

            {formData.agreement_type === 'Customer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Segment *</label>
                <select name="segment" required value={formData.segment} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                  <option value="">Select segment</option>
                  {segments.map(seg => (<option key={seg} value={seg}>{seg}</option>))}
                </select>
              </div>
            )}

            {formData.agreement_type === 'Vendor' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Vendor Type *</label>
                <select name="vendor_type" required value={formData.vendor_type} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                  <option value="">Select vendor type</option>
                  {vendorTypes.map(type => (<option key={type} value={type}>{type}</option>))}
                </select>
              </div>
            )}

            {formData.agreement_type === 'Other' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Other Type *</label>
                <select name="other_type" required value={formData.other_type} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                  <option value="">Select other type</option>
                  {otherTypes.map(type => (<option key={type} value={type}>{type}</option>))}
                </select>
              </div>
            )}

            {formData.agreement_type === 'Finance' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Contract Type *</label>
                <select name="contract_type" required value={formData.contract_type} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                  <option value="">Select contract type</option>
                  {contractTypes.map(type => (<option key={type} value={type}>{type}</option>))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date *</label>
                <input type="date" name="start_date" required value={formData.start_date} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date *</label>
                <input type="date" name="end_date" required value={formData.end_date} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Upload File * (PDF, DOCX, or Images - Max 10MB)</label>
              <input type="file" accept=".pdf,.docx,.doc,.jpg,.jpeg,.png" onChange={handleFileChange} required className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
              {file && (<p className="mt-2 text-sm text-gray-600">Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</p>)}
            </div>

            <div className="flex justify-end space-x-3">
              <button type="button" onClick={() => navigate('/agreements')} className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={loading} className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400">{loading ? 'Uploading...' : 'Upload Agreement'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AgreementForm;
