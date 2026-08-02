import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDatasets } from '../services/api';
import { Dataset } from '../types';
import { StatCard } from '../components/common/StatCard';
import { QualityGauge } from '../components/common/QualityGauge';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import {
  FileSpreadsheet,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BarChart3,
  Layers,
  Zap,
  ArrowUpRight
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
  Cell
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getDatasets();
        setDatasets(data);
      } catch (err) {
        console.error('Failed to load datasets:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <SkeletonLoader />;

  const latestDs = datasets[0];

  // Aggregate Metrics across all datasets
  const totalRows = datasets.reduce((acc, d) => acc + (d.rows || 0), 0);
  const totalNulls = datasets.reduce((acc, d) => acc + (d.missingValues || 0), 0);
  const totalDupes = datasets.reduce((acc, d) => acc + (d.duplicates || 0), 0);
  const avgQuality = datasets.length
    ? Math.round(datasets.reduce((acc, d) => acc + (d.qualityScore || 100), 0) / datasets.length)
    : 98;

  // Chart Data Preparation
  const barChartData = latestDs?.analytics?.missing_chart || [
    { column: 'Email', missing_count: 3, missing_pct: 27 },
    { column: 'Order Date', missing_count: 2, missing_pct: 18 },
    { column: 'Phone', missing_count: 2, missing_pct: 18 },
    { column: 'Quantity', missing_count: 1, missing_pct: 9 },
  ];

  const pieData = [
    { name: 'Clean Records', value: 82, color: '#10b981' },
    { name: 'Missing Values', value: 12, color: '#f59e0b' },
    { name: 'Duplicates', value: 4, color: '#ef4444' },
    { name: 'Outliers', value: 2, color: '#8b5cf6' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-slate-900 text-white relative overflow-hidden shadow-2xl border border-brand-500/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-400/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Data Engine v1.0 Active</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Data Quality & Cleaning Automation Dashboard
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-xl">
              Upload raw datasets (CSV/Excel), run automated ML missing value imputations, IQR outlier capping, text normalization, and export presentation-ready reports.
            </p>
          </div>

          <Link
            to="/upload"
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-brand-500 to-blue-500 hover:from-brand-400 text-white font-bold text-xs shadow-xl shadow-brand-500/30 flex items-center justify-center gap-2 self-start md:self-auto transition-transform hover:scale-[1.02]"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload New Dataset</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Rows Processed"
          value={totalRows.toLocaleString()}
          subtext={`Across ${datasets.length} uploaded datasets`}
          icon={Layers}
          color="blue"
          trend="+14% this month"
        />
        <StatCard
          title="Missing Values Fixed"
          value={totalNulls.toLocaleString()}
          subtext="Imputed via Mean / Median / Mode"
          icon={AlertTriangle}
          color="amber"
        />
        <StatCard
          title="Duplicates Removed"
          value={totalDupes.toLocaleString()}
          subtext="Exact match row deduplication"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Data Quality Score"
          value={`${avgQuality}%`}
          subtext="Weighted quality index score"
          icon={Zap}
          color="purple"
        />
      </div>

      {/* Analytics Charts & Quality Gauge Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quality Gauge Panel */}
        <div className="lg:col-span-1">
          <QualityGauge score={latestDs ? latestDs.qualityScore : 96} />
        </div>

        {/* Missing Values Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl border space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-brand-500" />
                Missing Values Distribution per Column
              </h3>
              <p className="text-xs text-slate-400">
                Number of missing entries detected across raw dataset columns
              </p>
            </div>
            <Link to="/analytics" className="text-xs text-brand-500 hover:underline font-semibold flex items-center gap-1">
              View Analytics <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData}>
                <XAxis dataKey="column" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="missing_count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Datasets Overview Table */}
      <div className="glass-panel p-6 rounded-2xl border space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-brand-500" />
              Recent Processed Datasets
            </h3>
            <p className="text-xs text-slate-400">
              Overview of uploaded files, quality scores, and cleaning status.
            </p>
          </div>
          <Link to="/datasets" className="text-xs text-brand-500 hover:underline font-semibold">
            View All Datasets ({datasets.length})
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-100 dark:bg-slate-800/60 uppercase font-bold text-[10px] text-slate-400 tracking-wider">
              <tr>
                <th className="p-3.5 rounded-l-xl">Dataset Name</th>
                <th className="p-3.5">Format</th>
                <th className="p-3.5">Rows & Cols</th>
                <th className="p-3.5">Missing Values</th>
                <th className="p-3.5">Quality Score</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 rounded-r-xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {datasets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">
                    No datasets uploaded yet. Upload a CSV or Excel dataset to get started!
                  </td>
                </tr>
              ) : (
                datasets.slice(0, 5).map((ds) => (
                  <tr key={ds._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                      <FileSpreadsheet className="w-4 h-4 text-brand-500 shrink-0" />
                      <span>{ds.name}</span>
                    </td>
                    <td className="p-3.5 uppercase font-semibold text-slate-500">{ds.fileType}</td>
                    <td className="p-3.5">{ds.rows} rows / {ds.columns} cols</td>
                    <td className="p-3.5">{ds.missingValues}</td>
                    <td className="p-3.5">
                      <span className="font-bold text-brand-500">{ds.qualityScore}%</span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        ds.status === 'cleaned'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      }`}>
                        {ds.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <Link
                        to={`/upload?datasetId=${ds._id}`}
                        className="px-3 py-1.5 rounded-xl bg-brand-500/10 text-brand-500 font-semibold hover:bg-brand-500 hover:text-white transition-colors"
                      >
                        Clean & View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
