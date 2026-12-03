import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Layers, Laptop, Building2, ArrowRight } from 'lucide-react';

export default function Categories() {
  const [assets, setAssets] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/assets')
      .then((res) => setAssets(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Group assets by category
  const categoryMap = assets.reduce((acc, asset) => {
    const cat = asset.category || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(asset);
    return acc;
  }, {});

  const categoryNames = Object.keys(categoryMap).sort();
  const visibleAssets =
    selectedCategory === 'All' ? assets : categoryMap[selectedCategory] || [];

  if (loading) return <p className="text-slate-500">Loading categories...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-6 h-6 text-blue-600" /> Asset Categories
        </h1>
        <p className="text-sm text-slate-500">
          Browse all hardware grouped by product category
        </p>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`p-4 rounded-xl border text-left transition cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'
          }`}
        >
          <p className="text-xs opacity-80">All Categories</p>
          <p className="text-2xl font-bold mt-1">{assets.length}</p>
        </button>

        {categoryNames.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`p-4 rounded-xl border text-left transition cursor-pointer ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'
            }`}
          >
            <p className="text-xs opacity-80 truncate">{cat}</p>
            <p className="text-2xl font-bold mt-1">{categoryMap[cat].length}</p>
          </button>
        ))}
      </div>

      {/* Filtered Assets Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <Laptop className="w-4 h-4 text-blue-600" />
            {selectedCategory === 'All' ? 'All Assets' : `${selectedCategory} Assets`} ({visibleAssets.length})
          </h2>
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3.5">Asset Tag</th>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Company / Branch</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Assigned To</th>
              <th className="p-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleAssets.map((a) => (
              <tr key={a._id} className="hover:bg-slate-50">
                <td className="p-3.5 font-semibold">
                  <Link to={`/assets/${a._id}`} className="text-blue-600 hover:underline">
                    {a.assetTag}
                  </Link>
                </td>
                <td className="p-3.5">
                  <div className="font-medium text-slate-900">{a.name}</div>
                  <div className="text-xs text-slate-500">
                    {a.brand} {a.model} • S/N: {a.serialNumber}
                  </div>
                </td>
                <td className="p-3.5 text-xs">
                  {a.company ? (
                    <Link to={`/companies/${a.company._id}`} className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium">
                      <Building2 className="w-3.5 h-3.5" /> {a.company.name}
                    </Link>
                  ) : (
                    <span>{a.companyName || '—'}</span>
                  )}
                  {a.branch && <div className="text-slate-400">{a.branch}</div>}
                </td>
                <td className="p-3.5">{a.status}</td>
                <td className="p-3.5">
                  {a.assignedTo ? (
                    <Link to={`/users/${a.assignedTo._id}`} className="text-blue-600 hover:underline">
                      {a.assignedTo.name}
                    </Link>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="p-3.5 text-right">
                  <Link
                    to={`/assets/${a._id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                  >
                    Full Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
            {visibleAssets.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  No assets in this category.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}