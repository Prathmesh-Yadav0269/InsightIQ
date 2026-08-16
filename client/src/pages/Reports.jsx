import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  FileDown,
  Download,
  Trash2,
  Calendar,
  Sparkles,
  Database,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  HardDrive
} from 'lucide-react';

import DashboardLayout from '../components/layout/DashboardLayout';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import datasetService from '../services/datasetService';
import insightService from '../services/insightService';
import reportService from '../services/reportService';

const Reports = () => {
  const { datasetId } = useParams();
  const navigate = useNavigate();

  // State
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [aiInsight, setAiInsight] = useState(null);
  const [reportsList, setReportsList] = useState([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // 1. Initial Load: Fetch datasets if no datasetId, or load specific dataset
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      setError('');
      try {
        const datasetsRes = await datasetService.getDatasets();
        const userDatasets = datasetsRes.data || [];
        setDatasets(userDatasets);

        if (datasetId) {
          // Find current dataset
          const current = userDatasets.find(d => (d._id || d.id) === datasetId);
          if (current) {
            setSelectedDataset(current);
          } else {
            // Fetch summary directly if not in list
            try {
              const summaryRes = await datasetService.getDatasetSummary(datasetId);
              setSelectedDataset(summaryRes.data);
            } catch (err) {
              setError('Dataset not found or access denied.');
            }
          }

          // Fetch saved AI insights
          try {
            const insightRes = await insightService.getAIInsights(datasetId);
            setAiInsight(insightRes.data);
          } catch (err) {
            console.warn('[REPORTS] No saved AI insights found:', err);
            setAiInsight(null);
          }

          // Fetch saved reports
          try {
            const reportsRes = await reportService.getReports(datasetId);
            setReportsList(reportsRes.data || []);
          } catch (err) {
            console.warn('[REPORTS] Failed to load previous reports:', err);
            setReportsList([]);
          }
        } else if (userDatasets.length > 0) {
          // Redirect to latest dataset report page
          navigate(`/reports/${userDatasets[0]._id || userDatasets[0].id}`, { replace: true });
        }
      } catch (err) {
        console.error('[REPORTS] Load error:', err);
        setError('Failed to load dataset information.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [datasetId, navigate]);

  // Handle Generate Report
  const handleGenerateReport = async () => {
    if (!datasetId) return;
    setIsGenerating(true);
    setError('');
    setSuccessMessage('');

    try {
      const res = await reportService.generateReport(datasetId);
      setSuccessMessage('Executive PDF Report generated successfully!');
      
      // Refresh reports list
      const updatedReports = await reportService.getReports(datasetId);
      setReportsList(updatedReports.data || []);
    } catch (err) {
      console.error('[REPORTS] Generate error:', err);
      setError(err.message || 'Failed to generate PDF report.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Download Report
  const handleDownload = async (report) => {
    try {
      const reportId = report.reportId || report._id;
      const fileName = report.fileName || `InsightIQ_Report_${datasetId}.pdf`;
      await reportService.downloadReport(reportId, fileName);
    } catch (err) {
      console.error('[REPORTS] Download error:', err);
      setError('Failed to download report PDF.');
    }
  };

  // Handle Delete Report
  const handleDelete = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report? The PDF file will be permanently removed.')) {
      return;
    }

    setIsDeletingId(reportId);
    try {
      await reportService.deleteReport(reportId);
      setReportsList(prev => prev.filter(r => (r.reportId || r._id) !== reportId));
      setSuccessMessage('Report deleted successfully.');
    } catch (err) {
      console.error('[REPORTS] Delete error:', err);
      setError('Failed to delete report.');
    } finally {
      setIsDeletingId(null);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Status checks
  const isAnalyzed = selectedDataset?.analysisStatus === 'completed';
  const hasInsights = !!aiInsight && !!aiInsight.executiveSummary;
  const isReady = isAnalyzed && hasInsights;

  return (
    <DashboardLayout>
      <PageHeader
        title="Executive PDF Report Generator"
        description="Generate recruiter-ready, professional executive PDF reports synthesizing data cleaning, profiling heuristics, and AI consulting insights."
      />

      {/* Alert Notifications */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-between text-sm shadow-sm">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-xs font-semibold text-red-800 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-sm shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-xs font-semibold text-emerald-900 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <RefreshCw className="w-8 h-8 text-accent-600 animate-spin mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading dataset & report archive...</p>
        </div>
      ) : !datasetId && datasets.length === 0 ? (
        /* Empty state: No datasets uploaded */
        <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-400">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">No Datasets Available</h3>
          <p className="text-xs text-slate-500 mb-6">
            Upload a CSV or XLSX dataset first to begin generating operations diagnostics and executive reports.
          </p>
          <Button variant="primary" onClick={() => navigate('/upload')}>
            Upload Dataset
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Column (2/3): Dataset Readiness & Generation Action */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Dataset Selector / Current Info */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-blue-50 text-accent-600 rounded-lg">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {selectedDataset?.originalName || 'Target Dataset'}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {selectedDataset?.datasetType?.name || 'Operations Data'} • {selectedDataset?.fileType?.toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Dataset switcher dropdown if multiple datasets exist */}
                {datasets.length > 1 && (
                  <select
                    value={datasetId}
                    onChange={(e) => navigate(`/reports/${e.target.value}`)}
                    className="text-xs bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-3 py-1.5 font-medium focus:ring-2 focus:ring-accent-500 focus:outline-none"
                  >
                    {datasets.map(d => (
                      <option key={d._id || d.id} value={d._id || d.id}>
                        {d.originalName}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Status Readiness Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {/* Step 1: Analysis Status */}
                <div className={`p-3.5 rounded-lg border flex items-start gap-3 ${
                  isAnalyzed ? 'bg-emerald-50/50 border-emerald-200' : 'bg-amber-50/50 border-amber-200'
                }`}>
                  {isAnalyzed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800">
                      Phase 4: Data Profiling & Quality
                    </span>
                    <p className="text-[11px] text-slate-600">
                      {isAnalyzed
                        ? `Quality Score: ${selectedDataset.dataQualityScore || 100}% • Cleaned`
                        : 'Dataset has not been analyzed yet.'}
                    </p>
                  </div>
                </div>

                {/* Step 2: AI Insights Status */}
                <div className={`p-3.5 rounded-lg border flex items-start gap-3 ${
                  hasInsights ? 'bg-emerald-50/50 border-emerald-200' : 'bg-amber-50/50 border-amber-200'
                }`}>
                  {hasInsights ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <BrainCircuit className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800">
                      Phase 5: AI Operations Insights
                    </span>
                    <p className="text-[11px] text-slate-600">
                      {hasInsights
                        ? `Diagnosis generated with ${aiInsight.modelUsed || 'AI Engine'}`
                        : 'AI insights have not been generated yet.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Requirement Blocking Banners */}
              {!isAnalyzed ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-amber-900">
                      Analyze dataset before generating report.
                    </p>
                    <p className="text-[11px] text-amber-700">
                      Execute data cleaning, type classification, and anomaly profiling first.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/preview/${datasetId}`)}
                    className="border-amber-300 text-amber-900 hover:bg-amber-100 shrink-0"
                  >
                    Go to Data Preview & Analysis
                  </Button>
                </div>
              ) : !hasInsights ? (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-blue-900">
                      Generate AI insights before creating the executive report.
                    </p>
                    <p className="text-[11px] text-blue-700">
                      AI consulting diagnosis, root cause analysis, and action plans are required.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`/insights/${datasetId}`)}
                    className="shrink-0"
                  >
                    Generate AI Insights
                  </Button>
                </div>
              ) : (
                /* Ready State: Action Callout */
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-accent-600" />
                      All diagnostic dependencies verified and ready.
                    </span>
                    <p className="text-[11px] text-slate-500 font-medium">
                      PDF generation combines cleaning logs, column profiles, and AI consulting insights.
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleGenerateReport}
                    disabled={isGenerating}
                    icon={isGenerating ? null : FileDown}
                    className="shadow-md shadow-accent-600/20"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Generating Professional Report...
                      </>
                    ) : (
                      'Generate PDF Report'
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Previous Reports Archive */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4.5 h-4.5 text-slate-600" />
                  Generated Reports Archive ({reportsList.length})
                </h3>
              </div>

              {reportsList.length === 0 ? (
                <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-2">
                  <FileDown className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">No Reports Generated Yet</p>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                    {isReady
                      ? "Click 'Generate PDF Report' above to build your first downloadable executive summary."
                      : "Complete dataset analysis and AI insights generation to unlock report exporting."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reportsList.map((rep) => {
                    const repId = rep.reportId || rep._id;
                    const repDate = new Date(rep.generatedAt || rep.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    return (
                      <div
                        key={repId}
                        className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex gap-3 items-start">
                          <div className="p-2.5 bg-accent-50 text-accent-600 rounded-lg shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-slate-900">{rep.reportTitle}</h4>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-slate-500 font-medium">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                {repDate}
                              </span>
                              <span>•</span>
                              <span>File: {rep.fileName}</span>
                              {rep.fileSize > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.2 rounded font-semibold text-slate-700">
                                    {formatBytes(rep.fileSize)}
                                  </span>
                                </>
                              )}
                              <span>•</span>
                              <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-semibold">
                                Ready
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <Button
                            variant="primary"
                            size="sm"
                            icon={Download}
                            onClick={() => handleDownload(rep)}
                            className="w-full sm:w-auto text-xs"
                          >
                            Download PDF
                          </Button>
                          <button
                            onClick={() => handleDelete(repId)}
                            disabled={isDeletingId === repId}
                            title="Delete Report"
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                          >
                            {isDeletingId === repId ? (
                              <RefreshCw className="w-4 h-4 animate-spin text-red-600" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column (1/3): Report Content Blueprint */}
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <ShieldCheck className="w-5 h-5 text-accent-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Report Structure & Sections
                </h4>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block">1. Executive Identification</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    InsightIQ branding, dataset specifications, domain classification, and generation timestamp.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block">2. Data Quality & Cleaning Logs</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Statistical health scores, duplicate purge metrics, missing value audit, and column summaries.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block">3. Column Profiles Matrix</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Data types, missing ratios, cardinalities, min/max values, and averages for active columns.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block">4. AI Operations Diagnosis</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Executive summary, strategic key insights, detected bottlenecks, and root cause analysis.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block">5. Action Plan & Limitations</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Prioritized recommendations, expected impacts, management focal points, and boundary conditions.
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center font-medium">
                Production PDFKit Engine • Formatted in Clean A4
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Reports;
