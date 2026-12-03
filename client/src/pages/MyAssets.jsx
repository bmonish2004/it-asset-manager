import { useEffect, useState } from 'react';
import api from '../services/api';
import { Laptop, Wrench, X, CheckCircle2, Building2, Calendar } from 'lucide-react';

export default function MyAssets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ticketAsset, setTicketAsset] = useState(null);
  const [form, setForm] = useState({
    type: 'Repair',
    priority: 'Medium',
    subject: '',
    description: '',
  });
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api
      .get('/assets/my-assets')
      .then((res) => setAssets(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const openTicketModal = (asset) => {
    setTicketAsset(asset);
    setForm({
      type: 'Repair',
      priority: 'Medium',
      subject: `Issue with ${asset.name} (${asset.assetTag})`,
      description: '',
    });
    setErrorMsg('');
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/tickets', {
        ...form,
        asset: ticketAsset._id,
      });
      setTicketAsset(null);
      setSuccessMsg(`Ticket submitted for ${ticketAsset.assetTag}. IT support has been notified.`);
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit ticket');
    }
  };

  if (loading) return <p className="text-slate-500">Loading your assigned hardware...</p>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Assigned Assets</h1>
        <p className="text-sm text-slate-500">
          Hardware currently assigned to your account. Report an issue directly from any device below.
        </p>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          {successMsg}
        </div>
      )}

      {assets.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400">
          You currently have no hardware assigned to your account.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {assets.map((asset) => (
            <div
              key={asset._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                      <Laptop className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 leading-tight">{asset.name}</h2>
                      <span className="text-xs font-mono text-slate-500">{asset.assetTag}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {asset.category}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3 mb-4">
                  <p>
                    <span className="text-slate-400">Brand / Model:</span>{' '}
                    <span className="font-medium text-slate-800">{asset.brand} {asset.model}</span>
                  </p>
                  <p>
                    <span className="text-slate-400">Serial No:</span>{' '}
                    <span className="font-mono text-slate-800">{asset.serialNumber}</span>
                  </p>
                  {asset.specs && (
                    <p>
                      <span className="text-slate-400">Specs:</span>{' '}
                      <span className="text-slate-800">{asset.specs}</span>
                    </p>
                  )}
                  {asset.company && (
                    <p className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" /> {asset.company.name}
                    </p>
                  )}
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> Warranty until{' '}
                    {new Date(asset.warrantyExpiry).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <button
                onClick={() => openTicketModal(asset)}
                className="w-full flex items-center justify-center gap-2 py-2 bg-slate-900 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition cursor-pointer"
              >
                <Wrench className="w-4 h-4" /> Report Issue / Request Repair
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Raise Repair Ticket Modal */}
      {ticketAsset && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="font-bold text-lg">Report Hardware Issue</h2>
                <p className="text-xs text-slate-500 font-mono">
                  {ticketAsset.assetTag} — {ticketAsset.name}
                </p>
              </div>
              <button onClick={() => setTicketAsset(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-sm rounded-lg">{errorMsg}</div>
            )}

            <form onSubmit={handleSubmitTicket} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Request Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option>Repair</option>
                    <option>Replacement</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Subject *</label>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Describe the Issue *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Explain what's not working..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
              >
                Submit Ticket
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}