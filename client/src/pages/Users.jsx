import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { UserPlus, Shield, X } from 'lucide-react';

const PERMISSIONS = [
  { key: 'view_assets', label: 'View Inventory' },
  { key: 'manage_assets', label: 'Add/Edit Assets' },
  { key: 'manage_assignments', label: 'Check-In / Out' },
  { key: 'view_tickets', label: 'View Tickets' },
  { key: 'create_tickets', label: 'Create Tickets' },
  { key: 'manage_tickets', label: 'Manage Tickets' },
  { key: 'view_alerts', label: 'View Alerts' },
  { key: 'manage_maintenance', label: 'Log Maintenance' },
  { key: 'export_reports', label: 'Export Reports' },
  { key: 'manage_users', label: 'Manage Users' },
];

export default function Users() {
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    employeeId: '',
    company: '',
    role: 'employee',
    department: 'General',
    permissions: ['view_tickets', 'create_tickets'],
  });

  const fetchData = async () => {
    const [uRes, cRes] = await Promise.all([api.get('/users'), api.get('/companies')]);
    setUsers(uRes.data);
    setCompanies(cRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const togglePerm = (perm, list, setter) => {
    if (list.includes(perm)) {
      setter(list.filter((p) => p !== perm));
    } else {
      setter([...list, perm]);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/users', form);
    setShowModal(false);
    setForm({
      name: '',
      email: '',
      password: '',
      employeeId: '',
      company: '',
      role: 'employee',
      department: 'General',
      permissions: ['view_tickets', 'create_tickets'],
    });
    fetchData();
  };

  const handleUpdatePerms = async (e) => {
    e.preventDefault();
    await api.put(`/users/${editUser._id}`, {
      name: editUser.name,
      employeeId: editUser.employeeId,
      company: editUser.companyId,
      role: editUser.role,
      department: editUser.department,
      permissions: editUser.permissions,
      isActive: editUser.isActive,
    });
    setEditUser(null);
    fetchData();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Users & Access Control</h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer">
          <UserPlus className="w-4 h-4" /> Add User
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3.5">Emp ID</th>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Company</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Department</th>
              <th className="p-3.5">Permissions</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-slate-50">
                <td className="p-3.5 font-mono text-xs text-slate-600">{u.employeeId || '—'}</td>
                <td className="p-3.5">
                  <Link to={`/users/${u._id}`} className="font-medium text-blue-600 hover:underline">
                    {u.name}
                  </Link>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </td>
                <td className="p-3.5">
                  {u.company ? (
                    <Link to={`/companies/${u.company._id}`} className="text-blue-600 hover:underline font-medium">
                      {u.company.name}
                    </Link>
                  ) : '—'}
                </td>
                <td className="p-3.5 uppercase text-xs font-bold">{u.role}</td>
                <td className="p-3.5">{u.department}</td>
                <td className="p-3.5 text-xs text-slate-600">
                  {u.role === 'admin' ? 'Full Access' : `${u.permissions?.length || 0} granted`}
                </td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <button
                    onClick={() => setEditUser({ ...u, companyId: u.company?._id || '' })}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-slate-800 text-white rounded-lg text-xs cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" /> Edit Access
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">Create User Account</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <input required type="password" minLength={6} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <input placeholder="Employee ID (e.g., EMP-101)" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <input placeholder="Department (e.g., HR, IT)" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <select value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
                  <option value="">Select Company</option>
                  {companies.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="employee">Employee</option>
                  <option value="hr">HR</option>
                  <option value="admin">IT Admin (Full Access)</option>
                </select>
              </div>
              {form.role !== 'admin' && (
                <div>
                  <label className="block text-xs font-medium mb-2">Specific Permissions</label>
                  <div className="grid grid-cols-2 gap-2">
                    {PERMISSIONS.map((p) => (
                      <label key={p.key} className="flex items-center gap-2 text-xs p-2 border rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.permissions.includes(p.key)}
                          onChange={() => togglePerm(p.key, form.permissions, (perms) => setForm({ ...form, permissions: perms }))}
                        />
                        {p.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer">Create User</button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Permissions & Company Modal */}
      {editUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">Edit Access: {editUser.name}</h2>
              <button onClick={() => setEditUser(null)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdatePerms} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Employee ID"
                  value={editUser.employeeId || ''}
                  onChange={(e) => setEditUser({ ...editUser, employeeId: e.target.value })}
                  className="px-3 py-2 border rounded-lg text-sm"
                />
                <select
                  value={editUser.companyId || ''}
                  onChange={(e) => setEditUser({ ...editUser, companyId: e.target.value })}
                  className="px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="">No Company</option>
                  {companies.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                <select value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
                  <option value="employee">Employee</option>
                  <option value="hr">HR</option>
                  <option value="admin">IT Admin</option>
                </select>
                <label className="flex items-center gap-2 text-sm px-3 py-2 border rounded-lg">
                  <input type="checkbox" checked={editUser.isActive} onChange={(e) => setEditUser({ ...editUser, isActive: e.target.checked })} />
                  Account Active
                </label>
              </div>
              {editUser.role !== 'admin' && (
                <div className="grid grid-cols-2 gap-2">
                  {PERMISSIONS.map((p) => (
                    <label key={p.key} className="flex items-center gap-2 text-xs p-2 border rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editUser.permissions?.includes(p.key)}
                        onChange={() => togglePerm(p.key, editUser.permissions || [], (perms) => setEditUser({ ...editUser, permissions: perms }))}
                      />
                      {p.label}
                    </label>
                  ))}
                </div>
              )}
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}