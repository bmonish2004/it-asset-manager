import { useEffect, useState } from 'react';
import api from '../services/api';
import { Laptop, CheckCircle, UserCheck, Wrench, AlertTriangle, Ticket, Building2 } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [companyFilter, setCompanyFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/companies')
      .then((res) => setCompanies(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/dashboard/stats', { params: companyFilter ? { company: companyFilter } : {} })
      .then((res) => setStats(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [companyFilter]);

  const kpis = stats?.kpis || {};
  const cards = [
    { label: 'Total Assets', value: kpis.totalAssets || 0, icon: Laptop, color: 'bg-blue-500' },
    { label: 'Assigned', value: kpis.assignedAssets || 0, icon: UserCheck, color: 'bg-indigo-500' },
    { label: 'Available', value: kpis.availableAssets || 0, icon: CheckCircle, color: 'bg-emerald-500' },
    { label: 'In Repair', value: kpis.inRepairAssets || 0, icon: Wrench, color: 'bg-amber-500' },
    { label: 'Expiring Warranties', value: kpis.expiringWarranties || 0, icon: AlertTriangle, color: 'bg-red-500' },
    { label: 'Open Tickets', value: kpis.openTickets || 0, icon: Ticket, color: 'bg-purple-500' },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>

        {/* Company Filter */}
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-300 shadow-sm">
          <Building2 className="w-4 h-4 text-slate-400" />
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="text-sm bg-transparent focus:outline-none text-slate-700 font-medium cursor-pointer"
          >
            <option value="">All Companies</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.companyCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading dashboard...</p>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm text-slate-500">{card.label}</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{card.value}</p>
                  </div>
                  <div className={`${card.color} p-3 rounded-xl text-white`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Category Breakdown & Recent Maintenance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-lg mb-4">Assets by Category</h2>
              {stats?.categoryBreakdown?.length ? (
                <div className="space-y-3">
                  {stats.categoryBreakdown.map((item) => (
                    <div key={item._id} className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{item._id}</span>
                      <span className="px-2.5 py-0.5 bg-slate-100 rounded-full font-semibold">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No assets added yet.</p>
              )}
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h2 className="font-semibold text-lg mb-4">Recent Maintenance</h2>
              {stats?.recentMaintenance?.length ? (
                <div className="space-y-3">
                  {stats.recentMaintenance.map((log) => (
                    <div
                      key={log._id}
                      className="flex items-center justify-between text-sm border-b border-slate-100 pb-2"
                    >
                      <div>
                        <p className="font-medium text-slate-800">
                          {log.asset?.name} ({log.asset?.assetTag})
                        </p>
                        <p className="text-xs text-slate-500">{log.issueDescription}</p>
                      </div>
                      <span className="px-2.5 py-0.5 text-xs rounded-full bg-amber-100 text-amber-800 font-medium">
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">No maintenance logs recorded.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}