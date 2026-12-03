import { useEffect, useState } from 'react';
import api from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, FileText } from 'lucide-react';

export default function Reports() {
  const [assets, setAssets] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companyFilter, setCompanyFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    api.get('/companies').then((res) => setCompanies(res.data || []));
  }, []);

  useEffect(() => {
    const params = {};
    if (companyFilter) params.company = companyFilter;
    if (statusFilter) params.status = statusFilter;
    api.get('/assets', { params }).then((res) => setAssets(res.data));
  }, [companyFilter, statusFilter]);

  const selectedCompanyName =
    companies.find((c) => c._id === companyFilter)?.name || 'All_Companies';

  const exportCSV = () => {
    const headers = [
      'Asset Tag',
      'Name',
      'Company',
      'Category',
      'Brand',
      'Serial Number',
      'Product Number',
      'Status',
      'Assigned To',
      'Warranty Expiry',
    ];
    const rows = assets.map((a) => [
      a.assetTag,
      a.name,
      a.company?.name || a.companyName || '—',
      a.category,
      a.brand,
      a.serialNumber,
      a.productNumber || '—',
      a.status,
      a.assignedTo?.name || 'Unassigned',
      new Date(a.warrantyExpiry).toLocaleDateString(),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');

    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `IT_Assets_${selectedCompanyName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(
      `IT Hardware Asset Report — ${selectedCompanyName.replace(/_/g, ' ')}`,
      14,
      18
    );
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);

    autoTable(doc, {
      startY: 32,
      head: [['Tag', 'Name', 'Company', 'Category', 'Serial No.', 'Status', 'Assigned To', 'Warranty']],
      body: assets.map((a) => [
        a.assetTag,
        a.name,
        a.company?.name || a.companyName || '—',
        a.category,
        a.serialNumber,
        a.status,
        a.assignedTo?.name || '—',
        new Date(a.warrantyExpiry).toLocaleDateString(),
      ]),
    });

    doc.save(
      `IT_Assets_${selectedCompanyName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`
    );
  };

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Reports & Exports</h1>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          >
            <option value="">All Companies</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Assigned">Assigned</option>
            <option value="In Repair">In Repair</option>
            <option value="Retired">Retired</option>
          </select>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={exportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <FileText className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <p className="text-sm text-slate-600 mb-4">
          Showing <strong>{assets.length}</strong> hardware records ready for export.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b text-slate-600">
              <tr>
                <th className="p-3">Tag</th>
                <th className="p-3">Name</th>
                <th className="p-3">Company</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3">Assigned To</th>
                <th className="p-3">Warranty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.map((a) => (
                <tr key={a._id}>
                  <td className="p-3 font-semibold">{a.assetTag}</td>
                  <td className="p-3">{a.name}</td>
                  <td className="p-3">{a.company?.name || a.companyName || '—'}</td>
                  <td className="p-3">{a.category}</td>
                  <td className="p-3">{a.status}</td>
                  <td className="p-3">{a.assignedTo?.name || '—'}</td>
                  <td className="p-3">{new Date(a.warrantyExpiry).toLocaleDateString()}</td>
                </tr>
              ))}
              {assets.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No assets match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}