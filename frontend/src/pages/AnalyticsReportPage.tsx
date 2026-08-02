import React, { useEffect, useState } from 'react';
import { getDatasets, getDownloadReportUrl } from '../services/api';
import { Dataset } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import {
  BarChart3,
  PieChart as PieIcon,
  ScatterChart as ScatterIcon,
  Table as TableIcon,
  Download,
  FileSpreadsheet,
  Zap,
  Grid
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  CartesianGrid
} from 'recharts';

export const AnalyticsReportPage: React.FC = () => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDsId, setSelectedDsId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDatasets()
      .then((data) => {
        setDatasets(data);
        if (data.length > 0) setSelectedDsId(data[0]._id);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonLoader />;

  const currentDs = datasets.find((d) => d._id === selectedDsId) || datasets[0];
  const analytics = currentDs?.analytics || {};

  const barData = analytics.missing_chart || [
    { column: 'Email', missing_count: 2, missing_pct: 18 },
    { column: 'Order Date', missing_count: 1, missing_pct: 9 },
    { column: 'Phone', missing_count: 2, missing_pct: 18 },
  ];

  const scatterData = analytics.scatter_data || [
    { x: 1200, y: 300, id: 1 },
    { x: 850, y: 200, id: 2 },
    { x: 450, y: 90, id: 3 },
    { x: 950, y: 180, id: 4 },
  ];

  const pieData = [
    { name: 'Electronics', value: 35, color: '#3b82f6' },
    { name: 'Fashion', value: 25, color: '#10b981' },
    { name: 'Home & Kitchen', value: 20, color: '#f59e0b' },
    { name: 'Office Supplies', value: 20, color: '#8b5cf6' },
  ];

  const columnStats = analytics.column_stats || [
    { column: 'Sales', data_type: 'Float', null_count: 0, unique_count: 10, mean: 1450.5, std: 2100.2, min: 80.0, max: 7500.0, sample_values: ['$1200.50', '$850.00'] },
    { column: 'Profit', data_type: 'Float', null_count: 0, unique_count: 10, mean: 360.2, std: 520.1, min: 20.0, max: 2000.0, sample_values: ['$300.25', '$200.00'] },
    { column: 'Age', data_type: 'Integer', null_count: 1, unique_count: 8, mean: 32.4, std: 14.2, min: 12.0, max: 63.0, sample_values: ['34', '28', '42'] },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-brand-500" />
            Analytics & Automated Reporting Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Interactive statistical visualizations, correlation matrices, outlier detection, and export options.
          </p>
        </div>

        {/* Dataset Selector Dropdown */}
        {datasets.length > 0 && (
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Active Dataset:</label>
            <select
              value={selectedDsId}
              onChange={(e) => setSelectedDsId(e.target.value)}
              className="text-xs p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
            >
              {datasets.map((d) => (
                <option key={d._id} value={d._id}>{d.name} ({d.rows} rows)</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Export Toolbar */}
      {currentDs && (
        <div className="glass-panel p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-brand-500/10 text-brand-500">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Export Presentation Reports</h4>
              <p className="text-[11px] text-slate-400">Generate executive PDF, Excel, CSV, or HTML reports.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <a
              href={getDownloadReportUrl(currentDs._id, 'pdf')}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export PDF Report
            </a>
            <a
              href={getDownloadReportUrl(currentDs._id, 'excel')}
              download
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel
            </a>
            <a
              href={getDownloadReportUrl(currentDs._id, 'csv')}
              download
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </a>
            <a
              href={getDownloadReportUrl(currentDs._id, 'html')}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> HTML Web Report
            </a>
          </div>
        </div>
      )}

      {/* Grid of Interactive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Missing Values Chart */}
        <div className="glass-panel p-6 rounded-2xl border space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-500" />
            Missing Values Matrix by Column
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="column" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="missing_count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Column Category Breakdown Pie Chart */}
        <div className="glass-panel p-6 rounded-2xl border space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-emerald-500" />
            Category & Product Segment Distribution
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Numerical Scatter Plot (Outlier Detection) */}
        <div className="glass-panel p-6 rounded-2xl border space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ScatterIcon className="w-4 h-4 text-purple-500" />
            Sales vs Profit Correlation & Outliers
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" dataKey="x" name="Sales" unit="$" stroke="#94a3b8" fontSize={11} />
                <YAxis type="number" dataKey="y" name="Profit" unit="$" stroke="#94a3b8" fontSize={11} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }} />
                <Scatter name="Data Records" data={scatterData} fill="#8b5cf6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Correlation Matrix Heatmap */}
        <div className="glass-panel p-6 rounded-2xl border space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid className="w-4 h-4 text-amber-500" />
            Feature Correlation Heatmap Matrix
          </h3>
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 text-xs space-y-3">
            <div className="grid grid-cols-4 gap-2 text-center font-bold text-slate-400">
              <div></div>
              <div>Sales</div>
              <div>Profit</div>
              <div>Quantity</div>
            </div>
            {[
              { row: 'Sales', values: [1.0, 0.94, 0.82] },
              { row: 'Profit', values: [0.94, 1.0, 0.78] },
              { row: 'Quantity', values: [0.82, 0.78, 1.0] },
            ].map((r) => (
              <div key={r.row} className="grid grid-cols-4 gap-2 items-center text-center font-semibold">
                <div className="text-left font-bold text-slate-700 dark:text-slate-300">{r.row}</div>
                {r.values.map((v, i) => (
                  <div key={i} className="p-2 rounded-lg bg-brand-500/20 text-brand-600 dark:text-brand-300">
                    {v.toFixed(2)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Column Statistics Table */}
      <div className="glass-panel p-6 rounded-2xl border space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <TableIcon className="w-4 h-4 text-brand-500" />
          Column Descriptive Statistics Summary
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-100 dark:bg-slate-800 uppercase font-bold text-[10px] text-slate-400 tracking-wider">
              <tr>
                <th className="p-3">Column</th>
                <th className="p-3">Data Type</th>
                <th className="p-3">Nulls</th>
                <th className="p-3">Uniques</th>
                <th className="p-3">Mean</th>
                <th className="p-3">Std Dev</th>
                <th className="p-3">Min</th>
                <th className="p-3">Max</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {columnStats.map((col) => (
                <tr key={col.column} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{col.column}</td>
                  <td className="p-3 text-brand-500 font-semibold">{col.data_type}</td>
                  <td className="p-3">{col.null_count}</td>
                  <td className="p-3">{col.unique_count}</td>
                  <td className="p-3">{col.mean ? col.mean.toFixed(2) : '-'}</td>
                  <td className="p-3">{col.std ? col.std.toFixed(2) : '-'}</td>
                  <td className="p-3">{col.min !== undefined ? col.min : '-'}</td>
                  <td className="p-3">{col.max !== undefined ? col.max : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
