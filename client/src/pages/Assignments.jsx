import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { downloadHardwareHandoverPDF, downloadSimSubmissionPDF } from '../utils/handoverForms';
import { ArrowUpRight, RotateCcw, X, Download, Upload, FileCheck2 } from 'lucide-react';

export default function Assignments() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('manage_assignments');

  const [assignments, setAssignments] = useState([]);
  const [availableAssets, setAvailableAssets] = useState([]);
  const [users, setUsers] = useState([]);

  // Check-Out Modal state
  const [showCheckOutModal, setShowCheckOutModal] = useState(false);
  const [checkOutForm, setCheckOutForm] = useState({
    assetId: '',
    userId: '',
    conditionOnOut: 'Good',
    mobileNumber: '',
    notes: '',
  });
  const [signedFile, setSignedFile] = useState(null);

  // Upload Signed Copy Modal (for existing assignments)
  const [uploadTarget, setUploadTarget] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);

  // Check-In Modal state
  const [checkInTarget, setCheckInTarget] = useState(null);
  const [checkInForm, setCheckInForm] = useState({
    conditionOnIn: 'Good',
    assetStatus: 'Available',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [asgnRes, assetRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/assets', { params: { status: 'Available' } }),
      ]);
      setAssignments(asgnRes.data || []);
      setAvailableAssets(assetRes.data || []);

      if (canManage) {
        const userRes = await api.get('/users');
        setUsers(userRes.data || []);
      }
    } catch (err) {
      console.error('Failed to load assignments:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isSimAsset = (asset) => {
    const text = `${asset?.category || ''} ${asset?.name || ''}`.toLowerCase();
    return text.includes('sim');
  };

  const selectedCheckOutAsset = availableAssets.find((a) => a._id === checkOutForm.assetId);

  const handleCheckOut = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(checkOutForm).forEach(([key, val]) => formData.append(key, val));
      if (signedFile) formData.append('signedCopy', signedFile);

      await api.post('/assignments/checkout', formData);
      setShowCheckOutModal(false);
      setCheckOutForm({ assetId: '', userId: '', conditionOnOut: 'Good', mobileNumber: '', notes: '' });
      setSignedFile(null);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check out asset');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadSignedCopy = async (e) => {
    e.preventDefault();
    if (!uploadTarget || !uploadFile) return;
    setError('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('signedCopy', uploadFile);
      await api.put(`/assignments/${uploadTarget._id}/signed-copy`, formData);
      setUploadTarget(null);
      setUploadFile(null);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload signed copy');
    } finally {
      setSubmitting(false);
    }
  };

  const openCheckInModal = (assignment) => {
    setError('');
    setCheckInTarget(assignment);
    setCheckInForm({ conditionOnIn: 'Good', assetStatus: 'Available', notes: '' });
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!checkInTarget) return;
    setError('');
    setSubmitting(true);
    try {
      await api.put(`/assignments/checkin/${checkInTarget._id}`, checkInForm);
      setCheckInTarget(null);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check in asset');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadForm = (assignment) => {
    if (isSimAsset(assignment.asset)) {
      downloadSimSubmissionPDF(assignment);
    } else {
      downloadHardwareHandoverPDF(assignment);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Assignments (Check-In / Check-Out)</h1>
          <p className="text-sm text-slate-500">
            Generate soft-copy handover forms (Hardware / SIM) and attach signed copies
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => {
              setError('');
              setSignedFile(null);
              setShowCheckOutModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" /> Check-Out Asset
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3.5">Asset</th>
              <th className="p-3.5">Assigned To</th>
              <th className="p-3.5">Check-Out / In</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Soft Copy Form</th>
              <th className="p-3.5">Signed Copy</th>
              {canManage && <th className="p-3.5 text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assignments.map((a) => (
              <tr key={a._id} className="hover:bg-slate-50">
                <td className="p-3.5 font-medium">
                  <Link to={`/assets/${a.asset._id}`} className="text-blue-600 hover:underline">
                    {a.asset.assetTag} — {a.asset.name}
                  </Link>
                  <div className="text-xs text-slate-500">{a.asset.category}</div>
                </td>
                <td className="p-3.5">
                  {a.assignedTo ? (
                    <Link to={`/users/${a.assignedTo._id}`} className="font-medium text-slate-900 hover:text-blue-600">
                      {a.assignedTo.name}
                    </Link>
                  ) : (
                    '—'
                  )}
                  <div className="text-xs text-slate-500">{a.assignedTo?.department}</div>
                </td>
                <td className="p-3.5 text-xs">
                  <div>Out: {new Date(a.checkOutDate).toLocaleDateString()}</div>
                  <div className="text-slate-400">
                    In: {a.checkInDate ? new Date(a.checkInDate).toLocaleDateString() : '—'}
                  </div>
                </td>
                <td className="p-3.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      a.status === 'Active'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="p-3.5">
                  <button
                    onClick={() => handleDownloadForm(a)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isSimAsset(a.asset) ? 'SIM Form PDF' : 'Handover PDF'}
                  </button>
                </td>
                <td className="p-3.5">
                  <div className="flex items-center gap-2">
                    {a.signedCopyUrl ? (
                      <a
                        href={`http://localhost:5000${a.signedCopyUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-600 hover:underline text-xs font-medium"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" /> View Signed
                      </a>
                    ) : (
                      <span className="text-xs text-amber-600 font-medium">Pending</span>
                    )}
                    {canManage && (
                      <button
                        onClick={() => {
                          setError('');
                          setUploadFile(null);
                          setUploadTarget(a);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 border border-slate-300 hover:bg-slate-100 rounded text-xs cursor-pointer"
                        title="Upload Signed Copy"
                      >
                        <Upload className="w-3 h-3" /> {a.signedCopyUrl ? 'Replace' : 'Upload'}
                      </button>
                    )}
                  </div>
                </td>
                {canManage && (
                  <td className="p-3.5 text-right">
                    {a.status === 'Active' && (
                      <button
                        onClick={() => openCheckInModal(a)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-medium cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Check-In
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {assignments.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  No assignment records yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Check-Out Modal */}
      {showCheckOutModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">Check-Out Hardware / SIM</h2>
              <button onClick={() => setShowCheckOutModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>
            )}

            <form onSubmit={handleCheckOut} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Available Asset *</label>
                <select
                  required
                  value={checkOutForm.assetId}
                  onChange={(e) => setCheckOutForm({ ...checkOutForm, assetId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="">Select Asset</option>
                  {availableAssets.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.assetTag} - {a.name} ({a.category})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Assign To Employee / HR *</label>
                <select
                  required
                  value={checkOutForm.userId}
                  onChange={(e) => setCheckOutForm({ ...checkOutForm, userId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="">Select User</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              {selectedCheckOutAsset && isSimAsset(selectedCheckOutAsset) && (
                <div>
                  <label className="block text-xs font-medium mb-1">Mobile Number (for SIM Form)</label>
                  <input
                    value={checkOutForm.mobileNumber}
                    onChange={(e) => setCheckOutForm({ ...checkOutForm, mobileNumber: e.target.value })}
                    placeholder="e.g., 98404 84641"
                    className="w-full px-3 py-2 border border-blue-300 bg-blue-50/40 rounded-lg text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium mb-1">Condition on Out</label>
                <select
                  value={checkOutForm.conditionOnOut}
                  onChange={(e) => setCheckOutForm({ ...checkOutForm, conditionOnOut: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="New">New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Signed Handover Copy (PDF / Image — Optional now)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setSignedFile(e.target.files[0])}
                  className="w-full px-3 py-1.5 border rounded-lg text-sm file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-medium file:bg-slate-100 file:text-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Notes / Remarks</label>
                <textarea
                  rows={2}
                  value={checkOutForm.notes}
                  onChange={(e) => setCheckOutForm({ ...checkOutForm, notes: e.target.value })}
                  placeholder="Optional accessories (charger, mouse, bag)..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Confirm Check-Out'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Upload Signed Copy Modal */}
      {uploadTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="font-bold text-lg">Upload Signed Handover Copy</h2>
                <p className="text-xs text-slate-500">
                  {uploadTarget.asset?.assetTag} — {uploadTarget.assignedTo?.name}
                </p>
              </div>
              <button onClick={() => setUploadTarget(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
            <form onSubmit={handleUploadSignedCopy} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Signed Document (PDF / JPG / PNG) *</label>
                <input
                  required
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  className="w-full px-3 py-2 border rounded-lg text-sm file:mr-3 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-medium file:bg-slate-100 file:text-slate-700"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setUploadTarget(null)}
                  className="px-4 py-2 border rounded-lg text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium cursor-pointer"
                >
                  {submitting ? 'Uploading...' : 'Upload Signed Copy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Check-In Modal */}
      {checkInTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="font-bold text-lg">Check-In Hardware</h2>
                <p className="text-xs text-slate-500">
                  {checkInTarget.asset?.assetTag} — {checkInTarget.asset?.name} (from{' '}
                  {checkInTarget.assignedTo?.name})
                </p>
              </div>
              <button onClick={() => setCheckInTarget(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <div className="mb-3 p-2.5 bg-red-50 text-red-600 text-sm rounded-lg">{error}</div>}
            <form onSubmit={handleCheckIn} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Condition on Return *</label>
                <select
                  value={checkInForm.conditionOnIn}
                  onChange={(e) => {
                    const cond = e.target.value;
                    setCheckInForm({
                      ...checkInForm,
                      conditionOnIn: cond,
                      assetStatus: cond === 'Damaged' ? 'In Repair' : 'Available',
                    });
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Damaged">Damaged</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Set Asset Status To *</label>
                <select
                  value={checkInForm.assetStatus}
                  onChange={(e) => setCheckInForm({ ...checkInForm, assetStatus: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                >
                  <option value="Available">Available (Ready for re-assignment)</option>
                  <option value="In Repair">In Repair (Needs maintenance)</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Return Notes</label>
                <textarea
                  rows={2}
                  value={checkInForm.notes}
                  onChange={(e) => setCheckInForm({ ...checkInForm, notes: e.target.value })}
                  placeholder="Any physical issues or missing charger/accessories..."
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCheckInTarget(null)}
                  className="px-4 py-2 border rounded-lg text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-slate-900 hover:bg-blue-600 disabled:bg-slate-400 text-white rounded-lg text-sm font-medium cursor-pointer"
                >
                  {submitting ? 'Checking In...' : 'Confirm Check-In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}