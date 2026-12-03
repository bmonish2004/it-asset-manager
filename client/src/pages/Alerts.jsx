import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Wrench, AlertTriangle, Plus, X } from 'lucide-react';

export default function Alerts() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('manage_maintenance');

  const [days, setDays] = useState(90);
  const [warranties, setWarranties] = useState([]);
  const [logs, setLogs] = useState([]);
  const [assets, setAssets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ asset: '', issueDescription: '', vendor: 'Internal IT', cost: 0 });

  const loadData = async () => {
    const [wRes, lRes] = await Promise.all([
      api.get('/maintenance/warranty-alerts', { params: { days } }),
      api.get('/maintenance'),
    ]);
    setWarranties(wRes.data);
    setLogs(lRes.data);

    if (canManage) {
      const aRes = await api.get('/assets');
      setAssets(aRes.data);
    }
  };

  useEffect(() => {
    loadData();
  }, [days]);

  const handleCreateLog = async (e) => {
    e.preventDefault();
    await api.post('/maintenance', form);
    setShowModal(false);
    setForm({ asset: '', issueDescription: '', vendor: 'Internal IT', cost: 0 });
    loadData();
  };

  const markCompleted = async (id) => {
    await api.put(`/maintenance/${id}`, { status: 'Completed', completionDate: new Date() });
    loadData();
  };

  return (
    <div className="space-y-8">
      {/* Warranty Alerts */}
      <div>
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-red-500" /> Expiring Warranties
          </h1>
          <select value={days} onChange={(e) => setDays(e.target.value)} className="px-3 py-2 bg-white border rounded-lg text-sm">
            <option value={30}>Next 30 Days</option>
            <option value={60}>Next 60 Days</option>
            <option value={90}>Next 90 Days</option>
          </select>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-slate-600">
              <tr>
                <th className="p-3.5">Asset Tag</th>
                <th className="p-3.5">Device</th>
                <th className="p-3.5">Assigned To</th>
                <th className="p-3.5">Warranty Expiry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {warranties.map((a) => (
                <tr key={a._id}>
                  <td className="p-3.5 font-semibold">{a.assetTag}</td>
                  <td className="p-3.5">{a.name} ({a.brand})</td>
                  <td className="p-3.5">{a.assignedTo?.name || 'Unassigned'}</td>
                  <td className="p-3.5 text-red-600 font-medium">
                    {new Date(a.warrantyExpiry).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {warranties.length === 0 && (
                <tr><td colSpan={4} className="p-6 text-center text-slate-400">No expiring warranties in this range.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Maintenance Logs */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-500" /> Maintenance & Repair Logs
          </h2>
          {canManage && (
            <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer">
              <Plus className="w-4 h-4" /> Log Maintenance
            </button>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-slate-600">
              <tr>
                <th className="p-3.5">Asset</th>
                <th className="p-3.5">Issue</th>
                <th className="p-3.5">Vendor</th>
                <th className="p-3.5">Cost</th>
                <th className="p-3.5">Status</th>
                {canManage && <th className="p-3.5 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l._id}>
                  <td className="p-3.5 font-medium">{l.asset?.assetTag} — {l.asset?.name}</td>
                  <td className="p-3.5">{l.issueDescription}</td>
                  <td className="p-3.5">{l.vendor}</td>
                  <td className="p-3.5">₹{l.cost}</td>
                  <td className="p-3.5">{l.status}</td>
                  {canManage && (
                    <td className="p-3.5 text-right">
                      {l.status !== 'Completed' && (
                        <button onClick={() => markCompleted(l._id)} className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs cursor-pointer">
                          Mark Completed
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {logs.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-slate-400">No maintenance logs recorded.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">Log Hardware Maintenance</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateLog} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Select Asset *</label>
                <select required value={form.asset} onChange={(e) => setForm({ ...form, asset: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="">Choose Asset</option>
                  {assets.map((a) => <option key={a._id} value={a._id}>{a.assetTag} - {a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Issue Description *</label>
                <input required value={form.issueDescription} onChange={(e) => setForm({ ...form, issueDescription: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Vendor</label>
                  <input value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Repair Cost</label>
                  <input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer">Save Log</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}