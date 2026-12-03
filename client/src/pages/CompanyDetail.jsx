import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Building2, Laptop, Users, MapPin, Mail, Phone } from 'lucide-react';

export default function CompanyDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('assets');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/companies/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-slate-500">Loading company details...</p>;
  if (!data?.company) return <p className="text-red-500">Company not found.</p>;

  const { company, assets, employees } = data;

  return (
    <div className="space-y-6">
      <Link to="/companies" className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Companies
      </Link>

      {/* Company Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{company.name}</h1>
              <p className="text-xs font-mono text-slate-500">{company.companyCode}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
            {company.location && (
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> {company.location}</span>
            )}
            {company.contactEmail && (
              <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-slate-400" /> {company.contactEmail}</span>
            )}
            {company.contactPhone && (
              <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-slate-400" /> {company.contactPhone}</span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('assets')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition cursor-pointer ${
            tab === 'assets' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Laptop className="w-4 h-4" /> Assets ({assets.length})
        </button>
        <button
          onClick={() => setTab('employees')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition cursor-pointer ${
            tab === 'employees' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" /> Employees ({employees.length})
        </button>
      </div>

      {/* Assets Tab */}
      {tab === 'assets' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-slate-600">
              <tr>
                <th className="p-3.5">Asset Tag</th>
                <th className="p-3.5">Device</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Assigned To</th>
                <th className="p-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-semibold text-blue-600">
                    <Link to={`/assets/${a._id}`} className="hover:underline">{a.assetTag}</Link>
                  </td>
                  <td className="p-3.5">{a.name} ({a.brand})</td>
                  <td className="p-3.5">{a.category}</td>
                  <td className="p-3.5">{a.status}</td>
                  <td className="p-3.5">
                    {a.assignedTo ? (
                      <Link to={`/users/${a.assignedTo._id}`} className="text-blue-600 hover:underline">
                        {a.assignedTo.name}
                      </Link>
                    ) : '—'}
                  </td>
                  <td className="p-3.5 text-right">
                    <Link to={`/assets/${a._id}`} className="text-xs font-medium text-blue-600 hover:underline">
                      View History →
                    </Link>
                  </td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">No assets linked to this company yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Employees Tab */}
      {tab === 'employees' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-slate-600">
              <tr>
                <th className="p-3.5">Employee ID</th>
                <th className="p-3.5">Name</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp) => (
                <tr key={emp._id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-mono text-xs">{emp.employeeId || '—'}</td>
                  <td className="p-3.5 font-medium">
                    <Link to={`/users/${emp._id}`} className="text-blue-600 hover:underline">{emp.name}</Link>
                    <div className="text-xs text-slate-500">{emp.email}</div>
                  </td>
                  <td className="p-3.5 uppercase text-xs font-bold">{emp.role}</td>
                  <td className="p-3.5">{emp.department}</td>
                  <td className="p-3.5 text-right">
                    <Link to={`/users/${emp._id}`} className="text-xs font-medium text-blue-600 hover:underline">
                      View Assets →
                    </Link>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-slate-400">No employees linked to this company yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}