import { useEffect, useState } from 'react';
import api from '../services/api';
import { Search, ShieldCheck, Eye, X, Trash2 } from 'lucide-react';

export default function Audit() {
  const [logs, setLogs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');
  const [action, setAction] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/companies').then((res) => setCompanies(res.data || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (entityType) params.entityType = entityType;
    if (action) params.action = action;
    if (companyFilter) params.company = companyFilter;

    api
      .get('/audit', { params })
      .then((res) => setLogs(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [search, entityType, action, companyFilter]);

  const actionBadge = (act) => {
    const map = {
      Created: 'bg-emerald-100 text-emerald-700',
      Updated: 'bg-blue-100 text-blue-700',
      Deleted: 'bg-red-100 text-red-700',
      Assigned: 'bg-indigo-100 text-indigo-700',
      Returned: 'bg-amber-100 text-amber-700',
      Maintenance: 'bg-purple-100 text-purple-700',
    };
    return map[act] || 'bg-slate-100 text-slate-700';
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" /> Audit Trail & History
          </h1>
          <p className="text-sm text-slate-500">
            Complete record of every creation, edit, assignment, and deletion across Seapol Group of Companies
          </p>
        </div>
        <button
          onClick={() => setAction(action === 'Deleted' ? '' : 'Deleted')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border cursor-pointer transition ${
            action === 'Deleted'
              ? 'bg-red-600 text-white border-red-600'
              : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
          }`}
        >
          <Trash2 className="w-4 h-4" />
          {action === 'Deleted' ? 'Showing Deleted Only' : 'View Deleted Records'}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by asset tag, employee, company, branch, or details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Modules</option>
          <option value="Asset">Assets</option>
          <option value="Employee">Employees</option>
          <option value="Company">Companies</option>
          <option value="Assignment">Assignments</option>
          <option value="Maintenance">Maintenance</option>
        </select>

        <select
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Actions</option>
          <option value="Created">Created</option>
          <option value="Updated">Updated</option>
          <option value="Deleted">Deleted</option>
          <option value="Assigned">Assigned</option>
          <option value="Returned">Returned</option>
        </select>

        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        {loading ? (
          <p className="p-6 text-slate-500 text-sm">Loading audit logs...</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3.5">Date & Time</th>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Module</th>
                <th className="p-3.5">Record / Subject</th>
                <th className="p-3.5">Company / Branch</th>
                <th className="p-3.5">Performed By</th>
                <th className="p-3.5 text-right">Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50">
                  <td className="p-3.5 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${actionBadge(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3.5 font-medium text-slate-700">{log.entityType}</td>
                  <td className="p-3.5">
                    <div className="font-semibold text-slate-900">{log.entityName}</div>
                    <div className="text-xs text-slate-500">{log.details}</div>
                  </td>
                  <td className="p-3.5 text-xs">
                    <div className="font-medium text-slate-700">{log.company?.name || '—'}</div>
                    {log.branch && <div className="text-slate-400">{log.branch}</div>}
                  </td>
                  <td className="p-3.5 text-xs">
                    <div className="font-medium text-slate-800">{log.performedBy?.name || 'System'}</div>
                    <div className="text-slate-400">{log.performedBy?.email || ''}</div>
                  </td>
                  <td className="p-3.5 text-right">
                    {log.snapshot ? (
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 rounded-lg text-xs font-medium cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Data
                      </button>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No audit records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Snapshot Viewer Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="font-bold text-lg text-slate-900">
                  {selectedLog.action} {selectedLog.entityType}: {selectedLog.entityName}
                </h2>
                <p className="text-xs text-slate-500">
                  Recorded on {new Date(selectedLog.createdAt).toLocaleString()} by{' '}
                  {selectedLog.performedBy?.name || 'System'}
                </p>
              </div>
              <button onClick={() => setSelectedLog(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-700 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
              {selectedLog.details}
            </p>
            <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Preserved Record Snapshot</h3>
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs overflow-x-auto leading-relaxed">
              {JSON.stringify(selectedLog.snapshot, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}