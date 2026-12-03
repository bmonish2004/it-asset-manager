import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, Pencil, Trash2, X, FileText, Settings, Check } from 'lucide-react';

const STATUSES = ['Available', 'Assigned', 'In Repair', 'Retired'];

const initialForm = {
  assetTag: '',
  name: '',
  category: 'Laptop',
  company: '',
  branch: '',
  brand: '',
  model: '',
  serialNumber: '',
  productNumber: '',
  purchaseDate: '',
  purchaseCost: '',
  warrantyExpiry: '',
  specs: '',
  notes: '',
};

export default function Inventory() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('manage_assets');

  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState(['Laptop', 'Desktop', 'Monitor', 'Server', 'Networking', 'Peripheral', 'Mobile']);
  const [companies, setCompanies] = useState([]);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [customCategory, setCustomCategory] = useState('');
  const [customCompany, setCustomCompany] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [error, setError] = useState('');

  // Manage Category Options Modal
  const [manageCategories, setManageCategories] = useState(false);
  const [newOptionText, setNewOptionText] = useState('');
  const [editIdx, setEditIdx] = useState(null);
  const [editOptionText, setEditOptionText] = useState('');

  const fetchMeta = async () => {
    try {
      const [optRes, compRes] = await Promise.all([
        api.get('/options'),
        api.get('/companies'),
      ]);
      if (optRes.data?.categories) setCategories(optRes.data.categories);
      setCompanies(compRes.data || []);
    } catch (err) {
      console.error('Failed to load options/companies', err);
    }
  };

  const fetchAssets = async () => {
    const params = {};
    if (search) params.search = search;
    if (categoryFilter) params.category = categoryFilter;
    if (companyFilter) params.company = companyFilter;
    if (statusFilter) params.status = statusFilter;
    const { data } = await api.get('/assets', { params });
    setAssets(data);
  };

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [search, categoryFilter, companyFilter, statusFilter]);

  const selectedCompanyObj = companies.find((c) => c._id === form.company);
  const availableBranches = selectedCompanyObj?.branches || [];

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...initialForm,
      category: categories[0] || 'Other',
      company: companies[0]?._id || '',
      branch: '',
    });
    setCustomCategory('');
    setCustomCompany('');
    setReceiptFile(null);
    setError('');
    setShowModal(true);
  };

  const openEdit = (asset) => {
    setEditingId(asset._id);
    const isKnownCategory = categories.includes(asset.category);

    setForm({
      assetTag: asset.assetTag || '',
      name: asset.name || '',
      category: isKnownCategory ? asset.category : 'Other',
      company: asset.company?._id || '',
      branch: asset.branch || '',
      brand: asset.brand || '',
      model: asset.model || '',
      serialNumber: asset.serialNumber || '',
      productNumber: asset.productNumber || '',
      purchaseDate: asset.purchaseDate ? asset.purchaseDate.slice(0, 10) : '',
      purchaseCost: asset.purchaseCost || '',
      warrantyExpiry: asset.warrantyExpiry ? asset.warrantyExpiry.slice(0, 10) : '',
      specs: asset.specs || '',
      notes: asset.notes || '',
    });
    setCustomCategory(isKnownCategory ? '' : asset.category);
    setCustomCompany('');
    setReceiptFile(null);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const finalCategory = form.category === 'Other' ? customCategory.trim() : form.category;
    if (!finalCategory) {
      setError('Please specify the other product category.');
      return;
    }

    try {
      let finalCompanyId = form.company;

      if (form.company === 'Other') {
        const trimmedName = customCompany.trim();
        if (!trimmedName) {
          setError('Please enter the new company name.');
          return;
        }
        const { data: createdComp } = await api.post('/companies', { name: trimmedName });
        finalCompanyId = createdComp._id;
        await fetchMeta();
      }

      const formData = new FormData();
      const payload = { ...form, category: finalCategory, company: finalCompanyId };
      Object.entries(payload).forEach(([key, value]) => {
        formData.append(key, value);
      });
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      }

      if (editingId) {
        await api.put(`/assets/${editingId}`, formData);
      } else {
        await api.post('/assets', formData);
      }
      setShowModal(false);
      setReceiptFile(null);
      fetchAssets();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save asset');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this hardware asset? A full snapshot will be preserved in the Audit Log.')) return;
    await api.delete(`/assets/${id}`);
    fetchAssets();
  };

  // --- Category Options Manager ---
  const saveCategories = async (updatedList) => {
    const { data } = await api.put('/options', { categories: updatedList });
    setCategories(data.categories);
  };

  const handleAddOption = async () => {
    const trimmed = newOptionText.trim();
    if (!trimmed || categories.includes(trimmed)) return;
    await saveCategories([...categories, trimmed]);
    setNewOptionText('');
  };

  const handleSaveEditOption = async (idx) => {
    const trimmed = editOptionText.trim();
    if (!trimmed) return;
    const updated = [...categories];
    updated[idx] = trimmed;
    await saveCategories(updated);
    setEditIdx(null);
    setEditOptionText('');
  };

  const handleDeleteOption = async (idx) => {
    await saveCategories(categories.filter((_, i) => i !== idx));
  };

  const statusBadge = (status) => {
    const map = {
      Available: 'bg-emerald-100 text-emerald-700',
      Assigned: 'bg-blue-100 text-blue-700',
      'In Repair': 'bg-amber-100 text-amber-700',
      Retired: 'bg-slate-200 text-slate-600',
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Asset Inventory</h1>
        {canManage && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Hardware
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search tag, name, brand, serial, product no, or branch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5">Tag</th>
              <th className="p-3.5">Hardware</th>
              <th className="p-3.5">Company / Branch</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Serial / Product No.</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Assigned To</th>
              <th className="p-3.5">Warranty</th>
              <th className="p-3.5">Receipt</th>
              {canManage && <th className="p-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assets.map((a) => (
              <tr key={a._id} className="hover:bg-slate-50">
                <td className="p-3.5 font-semibold">
                  <Link to={`/assets/${a._id}`} className="text-blue-600 hover:underline">
                    {a.assetTag}
                  </Link>
                </td>
                <td className="p-3.5">
                  <Link to={`/assets/${a._id}`} className="font-medium text-slate-900 hover:text-blue-600">
                    {a.name}
                  </Link>
                  <div className="text-xs text-slate-500">{a.brand} {a.model}</div>
                </td>
                <td className="p-3.5">
                  {a.company ? (
                    <Link to={`/companies/${a.company._id}`} className="text-blue-600 hover:underline font-medium">
                      {a.company.name}
                    </Link>
                  ) : (
                    <span className="text-slate-400">{a.companyName || '—'}</span>
                  )}
                  {a.branch && <div className="text-xs text-slate-500">{a.branch}</div>}
                </td>
                <td className="p-3.5">{a.category}</td>
                <td className="p-3.5 font-mono text-xs">
                  <div>{a.serialNumber}</div>
                  {a.productNumber && <div className="text-slate-400">PN: {a.productNumber}</div>}
                </td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge(a.status)}`}>
                    {a.status}
                  </span>
                </td>
                <td className="p-3.5">
                  {a.assignedTo ? (
                    <Link to={`/users/${a.assignedTo._id}`} className="text-blue-600 hover:underline">
                      {a.assignedTo.name}
                    </Link>
                  ) : '—'}
                </td>
                <td className="p-3.5">{new Date(a.warrantyExpiry).toLocaleDateString()}</td>
                <td className="p-3.5">
                  {a.receiptUrl ? (
                    <a
                      href={`http://localhost:5000${a.receiptUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium"
                    >
                      <FileText className="w-3.5 h-3.5" /> View
                    </a>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </td>
                {canManage && (
                  <td className="p-3.5 text-right space-x-2">
                    <button onClick={() => openEdit(a)} className="text-blue-600 hover:text-blue-800 cursor-pointer" title="Edit">
                      <Pencil className="w-4 h-4 inline" />
                    </button>
                    <button onClick={() => handleDelete(a._id)} className="text-red-600 hover:text-red-800 cursor-pointer" title="Delete">
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {assets.length === 0 && (
              <tr>
                <td colSpan={10} className="p-8 text-center text-slate-400">No assets found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Hardware Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">{editingId ? 'Edit Hardware' : 'Add New Hardware'}</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Asset Tag *</label>
                <input
                  required
                  value={form.assetTag}
                  onChange={(e) => setForm({ ...form, assetTag: e.target.value })}
                  placeholder="IT-LPT-001"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Device Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Dell Latitude 5540"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>

              {/* Category Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium">Category *</label>
                  <button
                    type="button"
                    onClick={() => { setManageCategories(true); setEditIdx(null); setNewOptionText(''); }}
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline cursor-pointer"
                  >
                    <Settings className="w-3 h-3" /> Edit Options
                  </button>
                </div>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {form.category === 'Other' && (
                  <input
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Specify other product category..."
                    className="w-full mt-2 px-3 py-2 border border-blue-300 bg-blue-50/40 rounded-lg text-sm"
                  />
                )}
              </div>

              {/* Company Dropdown */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium">Company</label>
                  <Link
                    to="/companies"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                  >
                    <Settings className="w-3 h-3" /> Manage Companies
                  </Link>
                </div>
                <select
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value, branch: '' })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="">Select Company</option>
                  {companies.map((comp) => (
                    <option key={comp._id} value={comp._id}>
                      {comp.name} ({comp.companyCode})
                    </option>
                  ))}
                  <option value="Other">+ Other (Add New Company)</option>
                </select>
                {form.company === 'Other' && (
                  <input
                    required
                    value={customCompany}
                    onChange={(e) => setCustomCompany(e.target.value)}
                    placeholder="Enter new company name..."
                    className="w-full mt-2 px-3 py-2 border border-blue-300 bg-blue-50/40 rounded-lg text-sm"
                  />
                )}
              </div>

              {/* Branch Selector / Input */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium mb-1">Branch / Location</label>
                {availableBranches.length > 0 ? (
                  <select
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="">Select Branch (or Headquarters)</option>
                    {selectedCompanyObj?.headquarters && (
                      <option value={`HQ - ${selectedCompanyObj.headquarters}`}>
                        HQ — {selectedCompanyObj.headquarters}
                      </option>
                    )}
                    {availableBranches.map((b, i) => {
                      const label = `${b.name}${b.city ? `, ${b.city}` : ''}`;
                      return (
                        <option key={i} value={label}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    placeholder="e.g., Chennai HQ, Mumbai Branch, Visakhapatnam..."
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Brand *</label>
                <input
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="Dell / HP / Apple"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Model</label>
                <input
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Serial Number *</label>
                <input
                  required
                  value={form.serialNumber}
                  onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Product Number</label>
                <input
                  value={form.productNumber}
                  onChange={(e) => setForm({ ...form, productNumber: e.target.value })}
                  placeholder="e.g., PRD-99281"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Purchase Date *</label>
                <input
                  type="date"
                  required
                  value={form.purchaseDate}
                  onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Warranty Expiry *</label>
                <input
                  type="date"
                  required
                  value={form.warrantyExpiry}
                  onChange={(e) => setForm({ ...form, warrantyExpiry: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Purchase Cost</label>
                <input
                  type="number"
                  value={form.purchaseCost}
                  onChange={(e) => setForm({ ...form, purchaseCost: e.target.value })}
                  placeholder="0"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Specs</label>
                <input
                  value={form.specs}
                  onChange={(e) => setForm({ ...form, specs: e.target.value })}
                  placeholder="16GB RAM, 512GB SSD"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium mb-1">Product Receipt (PDF / Image)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setReceiptFile(e.target.files[0])}
                  className="w-full px-3 py-1.5 border rounded-lg text-sm file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-medium file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Category Options Modal */}
      {manageCategories && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-base font-bold">Manage Category Options</h2>
              <button onClick={() => setManageCategories(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2 mb-4">
              <input
                value={newOptionText}
                onChange={(e) => setNewOptionText(e.target.value)}
                placeholder="Add new category..."
                className="flex-1 px-3 py-2 border rounded-lg text-sm"
              />
              <button
                type="button"
                onClick={handleAddOption}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {categories.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200">
                  {editIdx === idx ? (
                    <>
                      <input
                        value={editOptionText}
                        onChange={(e) => setEditOptionText(e.target.value)}
                        className="flex-1 px-2 py-1 border rounded text-sm bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEditOption(idx)}
                        className="text-emerald-600 hover:text-emerald-800 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-sm text-slate-800">{item}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => { setEditIdx(idx); setEditOptionText(item); }}
                          className="text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOption(idx)}
                          className="text-red-600 hover:text-red-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}