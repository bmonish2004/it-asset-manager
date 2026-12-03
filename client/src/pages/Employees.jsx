import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, UserPlus, Building2, X, Pencil, Trash2 } from 'lucide-react';

const initialForm = {
  name: '',
  email: '',
  password: '',
  employeeId: '',
  company: '',
  branch: '',
  department: 'General',
  role: 'employee',
  isActive: true,
};

export default function Employees() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('manage_users');

  const [employees, setEmployees] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/companies').then((res) => setCompanies(res.data || []));
  }, []);

  const fetchEmployees = async () => {
    const params = {};
    if (search) params.search = search;
    if (companyFilter) params.company = companyFilter;
    if (roleFilter) params.role = roleFilter;
    if (statusFilter) params.isActive = statusFilter;

    const { data } = await api.get('/users', { params });
    setEmployees(data);
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, companyFilter, roleFilter, statusFilter]);

  const selectedCompanyObj = companies.find((c) => c._id === form.company);
  const availableBranches = selectedCompanyObj?.branches || [];

  const openAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setError('');
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp._id);
    setForm({
      name: emp.name || '',
      email: emp.email || '',
      password: '',
      employeeId: emp.employeeId || '',
      company: emp.company?._id || '',
      branch: emp.branch || '',
      department: emp.department || 'General',
      role: emp.role || 'employee',
      isActive: emp.isActive ?? true,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, {
          name: form.name,
          employeeId: form.employeeId,
          company: form.company,
          branch: form.branch,
          department: form.department,
          role: form.role,
          isActive: form.isActive,
        });
      } else {
        await api.post('/users', {
          ...form,
          permissions:
            form.role === 'hr'
              ? ['view_assets', 'view_tickets', 'create_tickets', 'export_reports']
              : ['view_tickets', 'create_tickets'],
        });
      }
      setShowModal(false);
      setForm(initialForm);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save employee');
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete employee "${emp.name}"? Their full record will be preserved in the Audit Log.`)) return;
    try {
      await api.delete(`/users/${emp._id}`);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete employee');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employees Directory</h1>
          <p className="text-sm text-slate-500">
            Search employees by name, email, ID, company, or branch and manage their records
          </p>
        </div>
        {canManage && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <UserPlus className="w-4 h-4" /> Add Employee
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name, email, employee ID, department, or branch..."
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
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Roles</option>
          <option value="employee">Employee</option>
          <option value="hr">HR</option>
          <option value="admin">IT Admin</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5">Employee ID</th>
              <th className="p-3.5">Employee</th>
              <th className="p-3.5">Company / Branch</th>
              <th className="p-3.5">Department</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.map((emp) => (
              <tr key={emp._id} className="hover:bg-slate-50">
                <td className="p-3.5 font-mono text-xs text-slate-600">
                  {emp.employeeId || '—'}
                </td>
                <td className="p-3.5">
                  <Link to={`/users/${emp._id}`} className="font-semibold text-blue-600 hover:underline">
                    {emp.name}
                  </Link>
                  <div className="text-xs text-slate-500">{emp.email}</div>
                </td>
                <td className="p-3.5">
                  {emp.company ? (
                    <Link
                      to={`/companies/${emp.company._id}`}
                      className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-600 font-medium"
                    >
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {emp.company.name}
                    </Link>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                  {emp.branch && <div className="text-xs text-slate-500">{emp.branch}</div>}
                </td>
                <td className="p-3.5">{emp.department}</td>
                <td className="p-3.5 uppercase text-xs font-bold text-slate-700">{emp.role}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      emp.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {emp.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-2">
                  <Link to={`/users/${emp._id}`} className="text-xs font-medium text-blue-600 hover:underline mr-2">
                    Profile
                  </Link>
                  {canManage && (
                    <>
                      <button onClick={() => openEdit(emp)} className="text-blue-600 hover:text-blue-800 cursor-pointer" title="Edit">
                        <Pencil className="w-4 h-4 inline" />
                      </button>
                      <button onClick={() => handleDelete(emp)} className="text-red-600 hover:text-red-800 cursor-pointer" title="Delete">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No employees match your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && (
              <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Arjun Kumar"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Employee ID</label>
                  <input
                    value={form.employeeId}
                    onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                    placeholder="EMP-1001"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Department</label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Engineering / HR"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Company</label>
                <select
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value, branch: '' })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="">Select Company</option>
                  {companies.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.companyCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Branch / Location</label>
                {availableBranches.length > 0 ? (
                  <select
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="">Select Branch</option>
                    {selectedCompanyObj?.headquarters && (
                      <option value={`HQ - ${selectedCompanyObj.headquarters}`}>
                        HQ — {selectedCompanyObj.headquarters}
                      </option>
                    )}
                    {availableBranches.map((b, i) => {
                      const label = `${b.name}${b.city ? `, ${b.city}` : ''}`;
                      return <option key={i} value={label}>{label}</option>;
                    })}
                  </select>
                ) : (
                  <input
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    placeholder="e.g., Chennai HQ, Mumbai Branch..."
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                )}
              </div>

              {!editingId && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Email *</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@seapol.com"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Temporary Password *</label>
                    <input
                      required
                      type="password"
                      minLength={6}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="Min 6 chars"
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option value="employee">Employee</option>
                    <option value="hr">HR</option>
                    <option value="admin">IT Admin</option>
                  </select>
                </div>
                {editingId && (
                  <label className="flex items-center gap-2 text-sm px-3 py-2 border rounded-lg mt-5">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                    Active
                  </label>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Add Employee'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}