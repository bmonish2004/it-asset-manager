import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Building2, Plus, Users, Laptop, MapPin, Mail, X, ArrowRight, Pencil, Trash2 } from 'lucide-react';

const initialForm = {
  groupName: 'Seapol Group of Companies',
  companyCode: '',
  name: '',
  headquarters: '',
  location: '',
  contactEmail: '',
  contactPhone: '',
  branches: [],
};

export default function Companies() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('manage_assets', 'manage_users');

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [newBranch, setNewBranch] = useState({ branchCode: '', name: '', city: '', state: '', isHeadquarters: false });
  const [error, setError] = useState('');

  const fetchCompanies = async () => {
    try {
      const { data } = await api.get('/companies');
      setCompanies(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setNewBranch({ branchCode: '', name: '', city: '', state: '', isHeadquarters: false });
    setError('');
    setShowModal(true);
  };

  const openEdit = (company) => {
    setEditingId(company._id);
    setForm({
      groupName: company.groupName || 'Seapol Group of Companies',
      companyCode: company.companyCode || '',
      name: company.name || '',
      headquarters: company.headquarters || '',
      location: company.location || '',
      contactEmail: company.contactEmail || '',
      contactPhone: company.contactPhone || '',
      branches: company.branches || [],
    });
    setNewBranch({ branchCode: '', name: '', city: '', state: '', isHeadquarters: false });
    setError('');
    setShowModal(true);
  };

  const addBranchToForm = () => {
    if (!newBranch.name.trim()) return;
    setForm({ ...form, branches: [...form.branches, { ...newBranch }] });
    setNewBranch({ branchCode: '', name: '', city: '', state: '', isHeadquarters: false });
  };

  const removeBranchFromForm = (idx) => {
    setForm({ ...form, branches: form.branches.filter((_, i) => i !== idx) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/companies/${editingId}`, form);
      } else {
        await api.post('/companies', form);
      }
      setShowModal(false);
      setForm(initialForm);
      fetchCompanies();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save company');
    }
  };

  const handleDelete = async (company) => {
    if (!window.confirm(`Delete "${company.name}"? A full snapshot will be preserved in the Audit Log.`)) return;
    await api.delete(`/companies/${company._id}`);
    fetchCompanies();
  };

  if (loading) return <p className="text-slate-500">Loading companies...</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Seapol Group of Companies</p>
          <h1 className="text-2xl font-bold text-slate-900">Companies & All-India Branches</h1>
          <p className="text-sm text-slate-500">Manage group companies, headquarters, and regional branches</p>
        </div>
        {canManage && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Company
          </button>
        )}
      </div>

      {/* Company Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {companies.map((c) => (
          <div key={c._id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900 text-lg leading-tight">{c.name}</h2>
                    <span className="text-xs font-mono text-slate-500">{c.companyCode}</span>
                  </div>
                </div>
                {canManage && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(c)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                      title="Edit Company & Branches"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(c)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Delete Company"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 mb-3">
                {c.headquarters && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-500" />
                    <span><strong>HQ:</strong> {c.headquarters}</span>
                  </p>
                )}
                {c.contactEmail && (
                  <p className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {c.contactEmail}
                  </p>
                )}
              </div>

              {/* Branches Chips */}
              {c.branches?.length > 0 && (
                <div className="mb-4">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase mb-1.5">
                    Branches ({c.branches.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {c.branches.slice(0, 5).map((b, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px]">
                        {b.name}{b.city ? `, ${b.city}` : ''}
                      </span>
                    ))}
                    {c.branches.length > 5 && (
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[11px] font-medium">
                        +{c.branches.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-center">
                <div>
                  <p className="text-lg font-bold text-slate-900">{c.assetCount || 0}</p>
                  <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                    <Laptop className="w-3 h-3" /> Assets
                  </p>
                </div>
                <div>
                  <p className="text-lg font-bold text-blue-600">{c.assignedCount || 0}</p>
                  <p className="text-[11px] text-slate-500">Assigned</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900">{c.employeeCount || 0}</p>
                  <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                    <Users className="w-3 h-3" /> Staff
                  </p>
                </div>
              </div>
            </div>

            <Link
              to={`/companies/${c._id}`}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 bg-slate-900 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition"
            >
              View Company Details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}

        {companies.length === 0 && (
          <div className="col-span-full bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400">
            No companies added yet. Click <strong>Add Company</strong> to add a Seapol Group company.
          </div>
        )}
      </div>

      {/* Add/Edit Company & Branches Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{editingId ? 'Edit Company & Branches' : 'Add Company (Seapol Group)'}</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Company Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Seapol Logistics Pvt Ltd"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Company Code (auto if blank)</label>
                  <input
                    value={form.companyCode}
                    onChange={(e) => setForm({ ...form, companyCode: e.target.value })}
                    placeholder="e.g., SPL-001"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Headquarters</label>
                  <input
                    value={form.headquarters}
                    onChange={(e) => setForm({ ...form, headquarters: e.target.value })}
                    placeholder="e.g., Chennai, Tamil Nadu"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    placeholder="it@seapol.com"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Branches Builder */}
              <div className="border-t pt-4">
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                  All-India Branches
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-2">
                  <input
                    placeholder="Branch Name *"
                    value={newBranch.name}
                    onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                    className="px-2.5 py-1.5 border rounded-lg text-xs"
                  />
                  <input
                    placeholder="City (e.g., Mumbai)"
                    value={newBranch.city}
                    onChange={(e) => setNewBranch({ ...newBranch, city: e.target.value })}
                    className="px-2.5 py-1.5 border rounded-lg text-xs"
                  />
                  <input
                    placeholder="State (e.g., Maharashtra)"
                    value={newBranch.state}
                    onChange={(e) => setNewBranch({ ...newBranch, state: e.target.value })}
                    className="px-2.5 py-1.5 border rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={addBranchToForm}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-blue-600 text-white rounded-lg text-xs font-medium cursor-pointer"
                  >
                    + Add Branch
                  </button>
                </div>

                {form.branches.length > 0 && (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto mt-2">
                    {form.branches.map((b, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg border text-xs">
                        <span>
                          <strong>{b.name}</strong> {b.city && `• ${b.city}`} {b.state && `, ${b.state}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeBranchFromForm(idx)}
                          className="text-red-600 hover:text-red-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
              >
                {editingId ? 'Save Company & Branches' : 'Create Company'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}