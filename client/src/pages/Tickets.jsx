import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, X } from 'lucide-react';

export default function Tickets() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('manage_tickets');
  const canCreate = hasPermission('create_tickets', 'manage_tickets');

  const [tickets, setTickets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ type: 'Repair', priority: 'Medium', subject: '', description: '' });

  const fetchTickets = async () => {
    const { data } = await api.get('/tickets');
    setTickets(data);
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/tickets', form);
    setShowModal(false);
    setForm({ type: 'Repair', priority: 'Medium', subject: '', description: '' });
    fetchTickets();
  };

  const handleStatusChange = async (id, status) => {
    await api.put(`/tickets/${id}`, { status });
    fetchTickets();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Tickets & Hardware Requests</h1>
        {canCreate && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Ticket
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3.5">Ticket #</th>
              <th className="p-3.5">Subject</th>
              <th className="p-3.5">Type</th>
              <th className="p-3.5">Priority</th>
              <th className="p-3.5">Requested By</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tickets.map((t) => (
              <tr key={t._id}>
                <td className="p-3.5 font-mono font-semibold">{t.ticketNumber}</td>
                <td className="p-3.5">
                  <div className="font-medium">{t.subject}</div>
                  <div className="text-xs text-slate-500">{t.description}</div>
                </td>
                <td className="p-3.5">{t.type}</td>
                <td className="p-3.5">{t.priority}</td>
                <td className="p-3.5">{t.requestedBy?.name}</td>
                <td className="p-3.5">
                  {canManage ? (
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusChange(t._id, e.target.value)}
                      className="px-2 py-1 border rounded-lg text-xs font-medium"
                    >
                      <option>Open</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                      <option>Rejected</option>
                    </select>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-slate-100 rounded-full text-xs font-medium">{t.status}</span>
                  )}
                </td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">No tickets found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">Submit Hardware Ticket</h2>
              <button onClick={() => setShowModal(false)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                    <option>New Hardware</option>
                    <option>Repair</option>
                    <option>Replacement</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Subject *</label>
                <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g., Laptop screen flickering" className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description *</label>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer">Submit Ticket</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}