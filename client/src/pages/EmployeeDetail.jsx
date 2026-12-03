import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, User, Building2, Laptop, Clock } from 'lucide-react';

export default function EmployeeDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/users/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-slate-500">Loading employee profile...</p>;
  if (!data?.user) return <p className="text-red-500">Employee not found.</p>;

  const { user, currentAssets, history } = data;

  return (
    <div className="space-y-6">
      <Link to="/users" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Users
      </Link>

      {/* Employee Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <User className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
            <p className="text-sm text-slate-500">
              {user.employeeId && <span className="font-mono mr-2">{user.employeeId} •</span>}
              {user.email} • <span className="uppercase font-semibold">{user.role}</span> ({user.department})
            </p>
          </div>
        </div>

        {user.company && (
          <Link
            to={`/companies/${user.company._id}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-blue-50 text-slate-800 hover:text-blue-700 rounded-lg text-sm font-medium"
          >
            <Building2 className="w-4 h-4" /> {user.company.name} ({user.company.companyCode})
          </Link>
        )}
      </div>

      {/* Currently Assigned Hardware */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Laptop className="w-5 h-5 text-blue-600" /> Currently Assigned Hardware ({currentAssets.length})
        </h2>
        {currentAssets.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentAssets.map((a) => (
              <Link
                key={a._id}
                to={`/assets/${a._id}`}
                className="p-4 border border-slate-200 rounded-lg hover:border-blue-400 transition flex justify-between items-center"
              >
                <div>
                  <p className="font-semibold text-slate-900">{a.name}</p>
                  <p className="text-xs text-slate-500 font-mono">{a.assetTag} • {a.category}</p>
                </div>
                <span className="text-xs text-blue-600 font-medium">View →</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">No hardware currently assigned to this employee.</p>
        )}
      </div>

      {/* Past Hardware History */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-slate-600" /> Assignment History
        </h2>
        {history.length ? (
          <div className="space-y-3">
            {history.map((h) => (
              <div key={h._id} className="border-l-2 border-slate-200 pl-4 py-1 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{h.action}</span>
                  {h.asset && (
                    <Link to={`/assets/${h.asset._id}`} className="text-blue-600 hover:underline font-mono text-xs">
                      {h.asset.assetTag} ({h.asset.name})
                    </Link>
                  )}
                  <span className="text-xs text-slate-400">{new Date(h.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{h.details}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">No assignment history found.</p>
        )}
      </div>
    </div>
  );
}