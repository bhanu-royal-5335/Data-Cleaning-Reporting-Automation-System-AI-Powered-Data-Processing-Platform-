import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDatasets, deleteDataset, getDownloadReportUrl } from '../services/api';
import { Dataset } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import {
  FileSpreadsheet,
  Trash2,
  Download,
  Filter,
  Search,
  Sparkles,
  RefreshCw,
  Plus
} from 'lucide-react';

export const DatasetsPage: React.FC = () => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getDatasets();
      setDatasets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this dataset?')) {
      await deleteDataset(id);
      setDatasets(prev => prev.filter(d => d._id !== id));
    }
  };

  const filteredDatasets = datasets.filter((ds) => {
    const matchesSearch = ds.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ds.originalName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ds.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) return <SkeletonLoader />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-brand-500" />
            Dataset Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            View, filter, clean, and export your uploaded CSV & Excel datasets.
          </p>
        </div>
        <Link
          to="/upload"
          className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-lg shadow-brand-500/25 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Dataset</span>
        </Link>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="glass-panel p-4 rounded-2xl border flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by dataset or file name..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="all">All Statuses</option>
            <option value="uploaded">Uploaded</option>
            <option value="analyzed">Analyzed</option>
            <option value="cleaned">Cleaned</option>
          </select>
          <button
            onClick={loadData}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-brand-500"
            title="Refresh List"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Datasets Cards Grid */}
      {filteredDatasets.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-4 border">
          <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No datasets found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search filters or upload a new dataset file to get started.
          </p>
          <Link
            to="/upload"
            className="inline-block px-5 py-2.5 rounded-xl bg-brand-500 text-white font-semibold text-xs shadow-md"
          >
            Upload New Dataset
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDatasets.map((ds) => (
            <div
              key={ds._id}
              className="glass-panel p-5 rounded-2xl border space-y-4 flex flex-col justify-between hover:shadow-xl transition-all hover:-translate-y-1"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-brand-500/10 text-brand-500">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{ds.name}</h3>
                      <p className="text-[11px] text-slate-400">{ds.originalName}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    ds.status === 'cleaned'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  }`}>
                    {ds.status.toUpperCase()}
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 mt-4 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Rows x Cols</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{ds.rows} x {ds.columns}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Quality Score</span>
                    <span className="font-extrabold text-brand-500">{ds.qualityScore}%</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Missing Values</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{ds.missingValues}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Duplicates</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{ds.duplicates}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <Link
                  to={`/upload?datasetId=${ds._id}`}
                  className="flex-1 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs text-center shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{ds.status === 'cleaned' ? 'Re-Clean' : 'Clean Now'}</span>
                </Link>

                {ds.status === 'cleaned' && (
                  <a
                    href={getDownloadReportUrl(ds._id, 'csv')}
                    download
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-brand-500"
                    title="Download Clean CSV"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                )}

                <button
                  onClick={() => handleDelete(ds._id)}
                  className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-colors"
                  title="Delete Dataset"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
