import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FileSpreadsheet,
  Layers,
  FileCheck2,
  Trash2,
  ListFilter,
  CheckCircle2,
  ChevronRight,
  Database,
  ArrowLeft,
  RefreshCw,
  AlertTriangle,
  FileText,
  Sparkles,
  TrendingUp,
  BarChart,
  PieChart,
  LineChart,
  CheckCircle,
  AlertCircle,
  Filter
} from 'lucide-react';

import DashboardLayout from '../components/layout/DashboardLayout';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import datasetService from '../services/datasetService';

const DataPreview = () => {
  const navigate = useNavigate();
  const { datasetId } = useParams();
  
  const [dataset, setDataset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('original'); // 'original' | 'cleaned'

  useEffect(() => {
    const loadPreview = async () => {
      setIsLoading(true);
      setError('');
      
      try {
        if (!datasetId) {
          // Fetch datasets list to redirect to the latest uploaded dataset
          const listResponse = await datasetService.getDatasets();
          if (listResponse.success && listResponse.data && listResponse.data.length > 0) {
            const latestId = listResponse.data[0]._id || listResponse.data[0].id;
            navigate(`/preview/${latestId}`, { replace: true });
            return;
          } else {
            setDataset(null);
            setIsLoading(false);
            return;
          }
        }

        // Fetch dataset summary (contains basic and analysis results if run)
        const response = await datasetService.getDatasetSummary(datasetId);
        if (response.success) {
          setDataset(response.data);
          if (response.data.analysisStatus === 'completed') {
            setActiveTab('cleaned');
          } else {
            setActiveTab('original');
          }
        } else {
          setError(response.message || 'Failed to load dataset preview.');
        }
      } catch (err) {
        setError(err.message || 'Failed to connect to server. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadPreview();
  }, [datasetId, navigate]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError('');
    try {
      const response = await datasetService.analyzeDataset(datasetId);
      if (response.success) {
        // Fetch updated summary to refresh state fully
        const summaryResponse = await datasetService.getDatasetSummary(datasetId);
        if (summaryResponse.success) {
          setDataset(summaryResponse.data);
          setActiveTab('cleaned');
        }
      } else {
        setError(response.message || 'Dataset analysis failed.');
      }
    } catch (err) {
      setError(err.message || 'Error executing dataset analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getTypeBadge = (type) => {
    switch (type?.toLowerCase()) {
      case 'number':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'date':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'boolean':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'text':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getQualityDetails = (score) => {
    if (score >= 85) {
      return { rating: 'Excellent', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', icon: CheckCircle };
    }
    if (score >= 70) {
      return { rating: 'Good', color: 'text-blue-700 bg-blue-50 border-blue-200', icon: CheckCircle2 };
    }
    if (score >= 50) {
      return { rating: 'Needs Attention', color: 'text-amber-700 bg-amber-50 border-amber-200', icon: AlertCircle };
    }
    return { rating: 'Poor Quality', color: 'text-rose-700 bg-rose-50 border-rose-200', icon: AlertTriangle };
  };

  const getChartIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'bar':
        return BarChart;
      case 'pie':
        return PieChart;
      case 'line':
        return LineChart;
      default:
        return TrendingUp;
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 1. Loading State Layout
  if (isLoading || isAnalyzing) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] py-12">
          <RefreshCw className="w-10 h-10 text-accent-600 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-800">
            {isAnalyzing ? 'Profiling & Cleaning dataset...' : 'Reading dataset schema...'}
          </p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm text-center">
            {isAnalyzing
              ? 'Parsing all rows, executing cleaning filters, deduping rows, mapping column types, and preparing recommendations.'
              : 'Parsing spreadsheet rows and detecting column data types.'}
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // 2. Error State Layout
  if (error) {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center my-12 space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">Operation Error</h3>
            <p className="text-xs text-rose-600 px-4 leading-relaxed">{error}</p>
          </div>
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate('/upload')}
              className="mx-auto"
            >
              Back to Upload
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // 3. Empty State Layout (No Dataset Selected)
  if (!dataset) {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center my-12 space-y-5">
          <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <Database className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">No Dataset Active</h3>
            <p className="text-xs text-slate-500 px-6 leading-relaxed">
              You must upload a CSV or Excel spreadsheet file before you can preview rows and inspect column types.
            </p>
          </div>
          <div className="pt-2">
            <Button
              variant="secondary"
              size="sm"
              icon={ChevronRight}
              onClick={() => navigate('/upload')}
              className="mx-auto"
            >
              Upload Spreadsheet
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const isAnalyzed = dataset.analysisStatus === 'completed';
  const quality = isAnalyzed ? getQualityDetails(dataset.dataQualityScore) : null;
  const activeRows = activeTab === 'cleaned' ? (dataset.cleanedPreviewRows || []) : (dataset.previewRows || []);

  return (
    <DashboardLayout>
      {/* Page Header */}
      <PageHeader
        title={isAnalyzed ? "Dataset Diagnostic Hub" : "Dataset Grid Preview"}
        description={isAnalyzed
          ? "Examine advanced data profiling results, cleaning metrics, structural quality ratings, and recommended charts."
          : "Inspect schema columns, row records, inferred data types, and run data cleaning diagnostics."}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate('/upload')}
            >
              Back to Upload
            </Button>
            {!isAnalyzed ? (
              <Button
                variant="secondary"
                size="sm"
                icon={Sparkles}
                onClick={handleAnalyze}
              >
                Analyze Dataset
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                icon={ChevronRight}
                onClick={() => navigate('/insights')}
              >
                Run AI Diagnosis
              </Button>
            )}
          </div>
        }
      />

      {/* Analysis Status Banners */}
      {!isAnalyzed && dataset.analysisStatus === 'pending' && (
        <div className="mb-6 p-5 bg-amber-50/50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-800">Dataset Analysis Pending</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Dataset uploaded. Run analysis to understand and clean this dataset.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={Sparkles}
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="sm:shrink-0"
          >
            Analyze Dataset
          </Button>
        </div>
      )}

      {!isAnalyzed && dataset.analysisStatus === 'failed' && (
        <div className="mb-6 p-5 bg-rose-50/50 border border-rose-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-rose-800">Dataset Analysis Failed</h4>
              <p className="text-xs text-rose-600 mt-0.5">
                {dataset.analysisError || 'An error occurred during dataset analysis.'}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="sm:shrink-0"
          >
            Retry Analysis
          </Button>
        </div>
      )}

      {/* Dataset Profile KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {[
          { title: "Total Rows Count", value: dataset.totalRows.toLocaleString(), desc: "Original active items", color: "text-blue-600 bg-blue-50", icon: Layers },
          { title: "Columns Inspected", value: dataset.totalColumns, desc: "Dimension categories", color: "text-purple-600 bg-purple-50", icon: FileSpreadsheet },
          { title: "Uploaded File Size", value: formatSize(dataset.fileSize), desc: "Disk utilization size", color: "text-amber-600 bg-amber-50", icon: FileText },
          { title: "Inferred File Format", value: dataset.fileType?.toUpperCase(), desc: "Extension format type", color: "text-emerald-600 bg-emerald-50", icon: CheckCircle2 }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4">
            <div className={`p-2.5 rounded-lg shrink-0 ${stat.color}`}>
              <stat.icon className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">{stat.title}</span>
              <span className="text-xl font-bold text-slate-900 block mt-0.5">{stat.value}</span>
              <span className="text-[10px] text-slate-500 font-medium block mt-0.5">{stat.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {isAnalyzed && (
        <div className="space-y-6 mb-6">
          {/* Section 1 & 2: Dataset Understanding and Data Quality */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Section 1: Dataset Understanding */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Section 1: Dataset Understanding</span>
                <h3 className="text-lg font-bold text-slate-900 truncate">
                  {dataset.datasetType?.name || 'General Business Dataset'}
                </h3>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Categorization Confidence:</span>
                  <span className="font-bold text-slate-800">{dataset.datasetType?.confidence}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-accent-600 h-full rounded-full"
                    style={{ width: `${dataset.datasetType?.confidence}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 truncate">
                  Matched columns: {dataset.datasetType?.matchedColumns?.join(', ') || 'None'}
                </p>
              </div>
            </div>

            {/* Section 2: Data Quality */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Section 2: Data Quality Score</span>
                <h3 className="text-2xl font-black text-slate-900 flex items-baseline gap-1">
                  {dataset.dataQualityScore} <span className="text-xs font-bold text-slate-400">/ 100</span>
                </h3>
              </div>
              <div className={`mt-4 p-3 rounded-lg border flex items-center gap-2.5 ${quality.color}`}>
                <quality.icon className="w-5 h-5 shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide">Status: {quality.rating}</p>
                  <p className="text-[10px] opacity-80 mt-0.5">Calculated based on missing density, duplicate rates, and schema health.</p>
                </div>
              </div>
            </div>

          </div>

          {/* Section 3: Cleaning Summary */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="space-y-1 pb-3 mb-4 border-b border-slate-100 flex items-center gap-2">
              <Filter className="w-4.5 h-4.5 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">Section 3: Cleaning Summary</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Rows", value: dataset.cleaningSummary?.totalRows ?? 0 },
                { label: "Total Columns", value: dataset.cleaningSummary?.totalColumns ?? 0 },
                { label: "Missing Values", value: dataset.cleaningSummary?.missingValues ?? 0 },
                { label: "Duplicate Rows", value: dataset.cleaningSummary?.duplicateRows ?? 0 },
                { label: "Empty Columns", value: dataset.cleaningSummary?.emptyColumns ?? 0 },
                { label: "Removed Duplicates", value: dataset.cleaningSummary?.removedDuplicates ?? 0 },
                { label: "Cleaned Rows", value: dataset.cleaningSummary?.cleanedRows ?? 0 },
                { label: "Columns with Missing Values", value: dataset.cleaningSummary?.columnsWithMissingValues ?? 0 }
              ].map((card, idx) => (
                <div key={idx} className="bg-slate-50/60 p-3 rounded-lg border border-slate-150">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">{card.label}</span>
                  <span className="font-extrabold text-slate-900 text-base mt-1 block">{card.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Layout Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Table & Profile Section (2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Column Profile Summary List (if analyzed) */}
          {isAnalyzed && dataset.columnProfiles && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <ListFilter className="w-4 h-4 text-purple-600" />
                  Column Schema Profiling Diagnostics
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase font-bold text-[10px] tracking-wider">
                      <th className="p-3">Column Name</th>
                      <th className="p-3">Type</th>
                      <th className="p-3 text-center">Missing Count</th>
                      <th className="p-3 text-center">Missing %</th>
                      <th className="p-3 text-center">Unique Count</th>
                      <th className="p-3">Min</th>
                      <th className="p-3">Max</th>
                      <th className="p-3 text-right">Average</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {dataset.columnProfiles.map((col, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/30 transition-colors">
                        <td className="p-3 font-bold text-slate-800">{col.name}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full border text-[9px] lowercase font-semibold ${getTypeBadge(col.type)}`}>
                            {col.type}
                          </span>
                        </td>
                        <td className="p-3 text-center text-slate-500">
                          {col.missingCount > 0 ? (
                            <span className="text-rose-600 font-bold">{col.missingCount}</span>
                          ) : (
                            <span className="text-slate-400 font-normal">0</span>
                          )}
                        </td>
                        <td className="p-3 text-center text-slate-500">
                          {col.missingPercentage > 0 ? (
                            <span className="text-rose-600 font-bold">{col.missingPercentage}%</span>
                          ) : (
                            <span className="text-slate-400 font-normal">0%</span>
                          )}
                        </td>
                        <td className="p-3 text-center">{col.uniqueCount}</td>
                        <td className="p-3 text-slate-600">
                          {col.min !== null && col.min !== undefined ? String(col.min) : <span className="text-slate-400 font-normal italic">N/A</span>}
                        </td>
                        <td className="p-3 text-slate-600">
                          {col.max !== null && col.max !== undefined ? String(col.max) : <span className="text-slate-400 font-normal italic">N/A</span>}
                        </td>
                        <td className="p-3 text-right text-slate-800">
                          {col.average !== undefined && col.average !== null ? (
                            col.average.toLocaleString()
                          ) : (
                            <span className="text-slate-400 font-normal italic">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Table Preview Grid */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Database className="w-4 h-4 text-accent-600" />
                Row Records Preview (Showing first {activeRows.length} rows)
              </h3>
              
              {isAnalyzed && (
                <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-100 text-[11px] font-bold">
                  <button
                    onClick={() => setActiveTab('cleaned')}
                    className={`px-3 py-1.5 rounded-md transition-colors ${
                      activeTab === 'cleaned' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Cleaned Data
                  </button>
                  <button
                    onClick={() => setActiveTab('original')}
                    className={`px-3 py-1.5 rounded-md transition-colors ${
                      activeTab === 'original' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Original Data
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase font-bold text-[10px] tracking-wider">
                    {dataset.columns?.map((col, idx) => (
                      <th key={idx} className="p-4 font-semibold whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="text-slate-800 font-bold">{col.name}</div>
                          <span className={`px-2 py-0.5 rounded-full border text-[9px] lowercase font-semibold ${getTypeBadge(col.type)}`}>
                            {col.type}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {activeRows.length > 0 ? (
                    activeRows.map((row, rowIdx) => (
                      <tr key={rowIdx} className="hover:bg-slate-50/40 transition-colors">
                        {dataset.columns?.map((col, colIdx) => (
                          <td key={colIdx} className="p-4 whitespace-nowrap">
                            {row[col.name] !== undefined && row[col.name] !== null && row[col.name] !== '' ? (
                              row[col.name].toString()
                            ) : (
                              <span className="text-rose-300 italic font-normal">empty</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={dataset.columns?.length} className="p-8 text-center text-slate-400 font-bold">
                        No rows found in this preview.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Side Panel: Charts & Guidelines (1 Column) */}
        <div className="space-y-6">
          
          {/* Chart Recommendations Section (if analyzed) */}
          {isAnalyzed && dataset.recommendedCharts && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Sparkles className="w-4.5 h-4.5 text-accent-500 fill-accent-100 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-800">Visual Insights Plan</h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Vite engine inferred the following optimal chart configurations to visualize column correlations:
              </p>
              <div className="space-y-3">
                {dataset.recommendedCharts.map((chart, idx) => {
                  const Icon = getChartIcon(chart.chartType);
                  return (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded bg-white border border-slate-100 text-accent-600 shadow-xs">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-800">{chart.title}</h4>
                          <span className="text-[9px] uppercase font-bold text-slate-400">
                            Format: {chart.chartType} • X: {chart.xAxis} • Y: {chart.yAxis}
                          </span>
                        </div>
                      </div>
                      <p className="text-[10.5px] text-slate-500 leading-normal mt-2">
                        {chart.reason}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Operational Checklist */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100">
                <ListFilter className="w-5 h-5 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-800">Consultant Milestones</h3>
              </div>

              <div className="space-y-4">
                <div className="p-3 bg-blue-50/40 border border-blue-100 rounded-lg">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-blue-700 block">
                    Status: {isAnalyzed ? 'Dataset Analysed' : 'Schema Loaded'}
                  </span>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <CheckCircle2 className="w-4 h-4 text-accent-600" />
                    <span className="text-xs font-bold text-slate-800">
                      {isAnalyzed ? 'Diagnostic profiling completed' : 'Dataset successfully mapped'}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 text-xs leading-relaxed font-semibold text-slate-600">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Guidelines</h4>
                  <p className="text-slate-500 font-medium">
                    {isAnalyzed
                      ? 'The cleaning statistics, column summaries, and quality score have been parsed. Proceed to AI Consultant to inspect diagnostic insights.'
                      : 'The schema mapping and data types have been successfully analyzed. Run dataset diagnostics to clean entries and profile statistical ranges.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100">
              <Button
                variant="primary"
                size="md"
                className="w-full justify-center"
                onClick={() => navigate('/insights')}
              >
                Proceed to AI Consultant
              </Button>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default DataPreview;
