import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { uploadDatasetFile, getDatasetById, triggerCleanDataset, getDownloadReportUrl } from '../services/api';
import { Dataset, CleaningOptions } from '../types';
import { FileUploadZone } from '../components/upload/FileUploadZone';
import { CleaningConfigModal } from '../components/cleaning/CleaningConfigModal';
import { QualityGauge } from '../components/common/QualityGauge';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import {
  UploadCloud,
  Sparkles,
  Settings2,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Download,
  ArrowRight,
  ShieldCheck,
  Zap,
  ListFilter
} from 'lucide-react';

export const UploadCleanPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const datasetIdParam = searchParams.get('datasetId');

  const [activeDataset, setActiveDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isCleaning, setIsCleaning] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [options, setOptions] = useState<CleaningOptions>({
    duplicate_action: 'remove',
    missing_strategy: 'auto',
    outlier_method: 'iqr',
    outlier_threshold: 1.5,
    outlier_action: 'cap',
    feature_engineering: true
  });

  useEffect(() => {
    if (datasetIdParam) {
      setLoading(true);
      getDatasetById(datasetIdParam)
        .then((ds) => setActiveDataset(ds))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [datasetIdParam]);

  const handleFileSelect = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const dataset = await uploadDatasetFile(file, (pct) => setUploadProgress(pct));
      setActiveDataset(dataset);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to upload dataset.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRunCleaning = async (overrideOptions?: CleaningOptions) => {
    if (!activeDataset) return;
    const opts = overrideOptions || options;
    setIsCleaning(true);
    try {
      const res = await triggerCleanDataset(activeDataset._id, opts);
      setActiveDataset(res.dataset);
      setPreviewData(res.previewData || []);

      // Trigger Confetti celebration
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Cleaning execution failed.');
    } finally {
      setIsCleaning(false);
    }
  };

  if (loading) return <SkeletonLoader />;

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <UploadCloud className="w-6 h-6 text-brand-500" />
            Dataset Upload & AI Cleaning Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Automate data validation, imputation, deduplication, outlier handling, & feature generation.
          </p>
        </div>

        {activeDataset && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-2 shadow-sm hover:border-brand-500"
            >
              <Settings2 className="w-4 h-4 text-brand-500" />
              <span>Pipeline Settings</span>
            </button>

            <button
              onClick={() => handleRunCleaning()}
              disabled={isCleaning}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-blue-500 hover:from-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/25 flex items-center gap-2 transition-transform hover:scale-[1.02]"
            >
              <Sparkles className={`w-4 h-4 ${isCleaning ? 'animate-spin' : ''}`} />
              <span>{isCleaning ? 'Processing Pipeline...' : 'Run Automated Cleaning'}</span>
            </button>
          </div>
        )}
      </div>

      {/* File Upload Zone */}
      {!activeDataset && (
        <FileUploadZone
          onFileSelect={handleFileSelect}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
        />
      )}

      {/* Uploaded Dataset Workspace */}
      {activeDataset && (
        <div className="space-y-6">
          {/* Header Summary Bar */}
          <div className="glass-panel p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-brand-500/10 text-brand-500">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{activeDataset.name}</h3>
                <p className="text-xs text-slate-400">
                  {activeDataset.rows} rows • {activeDataset.columns} columns • Format: {activeDataset.fileType.toUpperCase()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                activeDataset.status === 'cleaned'
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
              }`}>
                Status: {activeDataset.status.toUpperCase()}
              </span>

              <button
                onClick={() => setActiveDataset(null)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Upload Different File
              </button>
            </div>
          </div>

          {/* AI Suggestions & Quality Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <QualityGauge score={activeDataset.qualityScore} />
            </div>

            {/* AI Recommendations Panel */}
            <div className="glass-panel p-6 rounded-2xl border space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  AI Quality Recommendations & Insights
                </h3>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-500">
                  {activeDataset.aiSuggestions?.length || 0} Suggestions
                </span>
              </div>

              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {activeDataset.aiSuggestions && activeDataset.aiSuggestions.length > 0 ? (
                  activeDataset.aiSuggestions.map((sugg, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-start gap-3">
                      <div className={`p-1.5 rounded-lg mt-0.5 ${
                        sugg.severity === 'high' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          [{sugg.type}] {sugg.col}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {sugg.recommendation}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-600 text-xs font-semibold flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>No critical data quality issues found. Dataset passed all validation checks!</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detected Column Data Types */}
          <div className="glass-panel p-6 rounded-2xl border space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ListFilter className="w-4 h-4 text-brand-500" />
              Automated Data Type Detection
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {activeDataset.columnTypes && Object.entries(activeDataset.columnTypes).map(([col, type]) => (
                <div key={col} className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block truncate">{col}</span>
                  <span className="text-[10px] font-semibold text-brand-500 uppercase mt-1 block">{type}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cleaned Dataset Export Downloads */}
          {activeDataset.status === 'cleaned' && (
            <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-900/30 via-slate-900 to-slate-900 border border-emerald-500/30 text-white space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    Cleaning Complete & Verified
                  </h3>
                  <p className="text-xs text-slate-300">
                    Download cleaned datasets and executive reports in multiple formats.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={getDownloadReportUrl(activeDataset._id, 'csv')}
                    download
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Clean CSV
                  </a>
                  <a
                    href={getDownloadReportUrl(activeDataset._id, 'excel')}
                    download
                    className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Clean Excel
                  </a>
                  <a
                    href={getDownloadReportUrl(activeDataset._id, 'pdf')}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF Report
                  </a>
                  <a
                    href={getDownloadReportUrl(activeDataset._id, 'html')}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs hover:bg-slate-700 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> HTML Summary
                  </a>
                </div>
              </div>

              {/* Executed Audit Steps */}
              {activeDataset.auditLog && (
                <div className="pt-3 border-t border-slate-800 text-xs text-slate-300 space-y-1">
                  <p className="font-bold text-slate-400 uppercase text-[10px]">Audit Log Pipeline Steps:</p>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300">
                    {activeDataset.auditLog.map((log, i) => (
                      <li key={i}>{log}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Interactive Data Preview Grid */}
          {previewData.length > 0 && (
            <div className="glass-panel p-6 rounded-2xl border space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Cleaned Data Preview Grid (Top {previewData.length} Rows)
              </h3>
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                  <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0 font-bold text-slate-500">
                    <tr>
                      {Object.keys(previewData[0]).map((key) => (
                        <th key={key} className="p-3 border-b border-slate-200 dark:border-slate-700 whitespace-nowrap">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {previewData.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        {Object.values(row).map((val: any, cIdx) => (
                          <td key={cIdx} className="p-3 whitespace-nowrap max-w-xs truncate">
                            {String(val ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cleaning Strategy Modal */}
      <CleaningConfigModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApply={(newOpts) => {
          setOptions(newOpts);
          handleRunCleaning(newOpts);
        }}
        initialOptions={options}
      />
    </div>
  );
};
