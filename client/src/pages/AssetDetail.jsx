import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Laptop, FileText, Clock, Building2, User, MapPin, Users } from 'lucide-react';

export default function AssetDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/assets/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-slate-500">Loading asset details...</p>;
  if (!data?.asset) return <p className="text-red-500">Asset not found.</p>;

  const { asset, history = [], assignments = [] } = data;

  return (
    <div className="space-y-6">
      <Link to="/inventory" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Inventory
      </Link>

      {/* Asset Overview Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Laptop className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{asset.name}</h1>
              <p className="text-sm text-slate-500 font-mono">
                {asset.assetTag} • S/N: {asset.serialNumber}
                {asset.productNumber && ` • PN: ${asset.productNumber}`}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            {asset.status}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Company</p>
            {asset.company ? (
              <Link to={`/companies/${asset.company._id}`} className="font-medium text-blue-600 hover:underline flex items-center gap-1 mt-0.5">
                <Building2 className="w-3.5 h-3.5" /> {asset.company.name}
              </Link>
            ) : (
              <p className="font-medium mt-0.5">{asset.companyName || '—'}</p>
            )}
          </div>
          <div>
            <p className="text-xs text-slate-400">Branch / Location</p>
            <p className="font-medium mt-0.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> {asset.branch || asset.company?.headquarters || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Currently Assigned To</p>
            {asset.assignedTo ? (
              <Link to={`/users/${asset.assignedTo._id}`} className="font-medium text-blue-600 hover:underline flex items-center gap-1 mt-0.5">
                <User className="w-3.5 h-3.5" /> {asset.assignedTo.name}
              </Link>
            ) : (
              <p className="font-medium mt-0.5">Unassigned</p>
            )}
          </div>
          <div>
            <p className="text-xs text-slate-400">Category / Brand</p>
            <p className="font-medium mt-0.5">{asset.category} — {asset.brand} {asset.model}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Purchase Date / Cost</p>
            <p className="font-medium mt-0.5">
              {new Date(asset.purchaseDate).toLocaleDateString()} • ₹{asset.purchaseCost || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Warranty Expiry</p>
            <p className="font-medium mt-0.5">{new Date(asset.warrantyExpiry).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Specs</p>
            <p className="font-medium mt-0.5">{asset.specs || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Product Receipt</p>
            {asset.receiptUrl ? (
              <a
                href={`http://localhost:5000${asset.receiptUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium mt-0.5"
              >
                <FileText className="w-3.5 h-3.5" /> View Receipt
              </a>
            ) : (
              <p className="font-medium mt-0.5">—</p>
            )}
          </div>
        </div>
      </div>

      {/* Previously & Currently Used By */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-indigo-600" /> Usage & Custody History (Previously Used By)
        </h2>
        {assignments.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b text-slate-600">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Department / Branch</th>
                  <th className="p-3">Checked Out</th>
                  <th className="p-3">Returned</th>
                  <th className="p-3">Condition (Out / In)</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignments.map((asgn) => (
                  <tr key={asgn._id}>
                    <td className="p-3 font-medium">
                      {asgn.assignedTo ? (
                        <Link to={`/users/${asgn.assignedTo._id}`} className="text-blue-600 hover:underline">
                          {asgn.assignedTo.name}
                        </Link>
                      ) : '—'}
                      <div className="text-xs text-slate-400">{asgn.assignedTo?.employeeId || ''}</div>
                    </td>
                    <td className="p-3 text-xs text-slate-600">
                      {asgn.assignedTo?.department || '—'} {asgn.assignedTo?.branch ? `• ${asgn.assignedTo.branch}` : ''}
                    </td>
                    <td className="p-3 text-xs">{new Date(asgn.checkOutDate).toLocaleDateString()}</td>
                    <td className="p-3 text-xs">
                      {asgn.checkInDate ? new Date(asgn.checkInDate).toLocaleDateString() : 'Active'}
                    </td>
                    <td className="p-3 text-xs">
                      {asgn.conditionOnOut} / {asgn.conditionOnIn || '—'}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${asgn.status === 'Active' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                        {asgn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-400">This asset has not been assigned to any employee yet.</p>
        )}
      </div>

      {/* Asset Audit History Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-blue-600" /> Asset Lifecycle History
        </h2>
        {history.length ? (
          <div className="space-y-4">
            {history.map((item) => (
              <div key={item._id} className="flex gap-3 border-l-2 border-blue-200 pl-4 pb-1">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-800">
                      {item.action}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{item.details}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    By: <strong>{item.performedBy?.name || 'System'}</strong>
                    {item.targetUser && (
                      <>
                        {' '}• Employee:{' '}
                        <Link to={`/users/${item.targetUser._id}`} className="text-blue-600 hover:underline">
                          {item.targetUser.name}
                        </Link>
                      </>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">No history events recorded for this asset yet.</p>
        )}
      </div>
    </div>
  );
}