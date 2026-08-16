import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  Database,
  ArrowRight,
  PlusCircle,
  MessageSquare,
  Sparkles,
  DollarSign,
  Layers,
  FileText,
  ShieldCheck,
  RefreshCw,
  BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

import DashboardLayout from '../components/layout/DashboardLayout';
import PageHeader from '../components/common/PageHeader';
import KPICard from '../components/cards/KPICard';
import DatasetCard from '../components/cards/DatasetCard';
import HealthScoreCard from '../components/cards/HealthScoreCard';
import Button from '../components/common/Button';
import datasetService from '../services/datasetService';
import insightService from '../services/insightService';

const Dashboard = () => {
  const navigate = useNavigate();
  const [datasets, setDatasets] = useState([]);
  const [latestInsight, setLatestInsight] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const response = await datasetService.getDatasets();
        if (response.success && response.data) {
          const userDatasets = response.data;
          setDatasets(userDatasets);

          // Fetch insights for the latest dataset if present
          if (userDatasets.length > 0) {
            const latestId = userDatasets[0]._id || userDatasets[0].id;
            try {
              const insightRes = await insightService.getAIInsights(latestId);
              if (insightRes.success && insightRes.data) {
                setLatestInsight(insightRes.data);
              }
            } catch (insErr) {
              // No saved insight yet, keep null
              setLatestInsight(null);
            }
          }
        }
      } catch (err) {
        console.error('[DASHBOARD] Failed to load user datasets:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Compute real metrics from user's datasets
  const totalDatasets = datasets.length;
  const totalRows = datasets.reduce((acc, d) => acc + (d.totalRows || 0), 0);
  const analyzedDatasets = datasets.filter(d => d.analysisStatus === 'completed').length;
  
  // Calculate average quality score across analyzed datasets
  const analyzedWithScore = datasets.filter(d => d.analysisStatus === 'completed' && typeof d.dataQualityScore === 'number');
  const avgQualityScore = analyzedWithScore.length > 0
    ? Math.round(analyzedWithScore.reduce((acc, d) => acc + d.dataQualityScore, 0) / analyzedWithScore.length)
    : (totalDatasets > 0 ? 100 : 0);

  // Total missing values across analyzed datasets
  const totalMissing = datasets.reduce((acc, d) => acc + (d.cleaningSummary?.missingValues || 0), 0);

  // Derive real chart preview data from latest dataset preview rows if numeric columns exist
  const latestDataset = datasets[0] || null;
  let chartData = [];
  if (latestDataset && latestDataset.previewRows && latestDataset.previewRows.length > 0) {
    const cols = latestDataset.columns || [];
    const textCol = cols.find(c => c.type === 'text') || cols[0];
    const numCols = cols.filter(c => c.type === 'number');

    if (textCol && numCols.length > 0) {
      chartData = latestDataset.previewRows.slice(0, 6).map((row, idx) => {
        const item = { name: String(row[textCol.name] || `Row ${idx + 1}`) };
        numCols.slice(0, 2).forEach(nc => {
          item[nc.name] = Number(row[nc.name]) || 0;
        });
        return item;
      });
    }
  }

  return (
    <DashboardLayout>
      {/* Page Header */}
      <PageHeader
        title="Operations Consultant Hub"
        description="Welcome to InsightIQ. Review your uploaded operational files, diagnostic audits, and AI business recommendations."
        actions={
          <Button variant="secondary" size="sm" icon={PlusCircle} onClick={() => navigate('/upload')}>
            Upload Dataset
          </Button>
        }
      />

      {isLoading ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <RefreshCw className="w-8 h-8 text-accent-600 animate-spin mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading operations workspace...</p>
        </div>
      ) : datasets.length === 0 ? (
        /* Empty Production State */
        <div className="space-y-6">
          <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center max-w-xl mx-auto my-8">
            <div className="w-16 h-16 rounded-full bg-accent-50 text-accent-600 flex items-center justify-center mb-4">
              <Database className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1.5">No Datasets Uploaded Yet</h3>
            <p className="text-xs text-slate-500 max-w-md mb-6 leading-relaxed">
              Upload your first CSV or XLSX operations spreadsheet to begin automated data cleaning, column profiling, and AI root-cause diagnostics.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="primary" size="md" icon={PlusCircle} onClick={() => navigate('/upload')}>
                Upload Your First Dataset
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <KPICard
              title="Active Datasets"
              value={`${totalDatasets} ${totalDatasets === 1 ? 'Dataset' : 'Datasets'}`}
              change={totalDatasets > 0 ? "Ingested" : "Empty"}
              trend="up"
              duration="in workspace"
              icon={Database}
              color="indigo"
            />
            <KPICard
              title="Processed Rows"
              value={totalRows.toLocaleString()}
              change="Verified"
              trend="up"
              duration="across datasets"
              icon={Layers}
              color="blue"
            />
            <KPICard
              title="Avg Data Quality"
              value={`${avgQualityScore}%`}
              change={avgQualityScore >= 80 ? "Healthy" : "Needs Review"}
              trend={avgQualityScore >= 80 ? "up" : "down"}
              duration="health rating"
              icon={ShieldCheck}
              color={avgQualityScore >= 80 ? "green" : "yellow"}
            />
            <KPICard
              title="Anomalies Cataloged"
              value={`${totalMissing} items`}
              change={analyzedDatasets > 0 ? `${analyzedDatasets} analyzed` : "Pending analysis"}
              trend="neutral"
              duration="missing/duplicates"
              icon={AlertTriangle}
              color="yellow"
            />
          </div>

          {/* Main Core Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Left 2 Columns: Charts & Recent Files */}
            <div className="lg:col-span-2 space-y-6">
              {/* Charts Section */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent-600" />
                    {latestDataset?.originalName ? `${latestDataset.originalName} Sample Metrics` : 'Operations Analytics'}
                  </h3>
                  {latestDataset && (
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">
                      {latestDataset.datasetType?.name || 'Operations Data'}
                    </span>
                  )}
                </div>
                
                <div className="h-64">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                          labelClassName="font-bold text-slate-800 text-xs"
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                        {Object.keys(chartData[0] || {})
                          .filter(k => k !== 'name')
                          .map((key, i) => (
                            <Bar
                              key={key}
                              dataKey={key}
                              name={key}
                              fill={i === 0 ? "#3b82f6" : "#0f172a"}
                              radius={[4, 4, 0, 0]}
                            />
                          ))}
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
                      <BarChart3 className="w-8 h-8 mb-2 text-slate-300" />
                      <p className="text-xs font-semibold text-slate-500">Preview distribution unavailable</p>
                      <p className="text-[10px]">Open Data Preview to inspect numerical columns.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Datasets */}
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-accent-600" />
                    Recent Datasets ({datasets.length})
                  </h3>
                  <button
                    onClick={() => navigate('/upload')}
                    className="text-xs font-semibold text-accent-600 hover:text-accent-700 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Upload more <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {datasets.slice(0, 2).map((dataset) => (
                    <DatasetCard key={dataset._id || dataset.id} dataset={dataset} />
                  ))}
                </div>
              </div>
            </div>

            {/* Right 1 Column: Health Score, Diagnostics, Actions */}
            <div className="space-y-6">
              {/* Health Score Card */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <ShieldCheck className="w-4.5 h-4.5 text-accent-600" />
                    Overall Health Score
                  </h3>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    avgQualityScore >= 80 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {avgQualityScore}% Health
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Analyzed Datasets</span>
                    <span>{analyzedDatasets} of {totalDatasets}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-accent-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${totalDatasets > 0 ? (analyzedDatasets / totalDatasets) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {analyzedDatasets === totalDatasets
                    ? 'All datasets are cleaned and profiled. You can generate executive reports.'
                    : 'Run dataset analysis on pending files to compute complete operational diagnostics.'}
                </p>
              </div>

              {/* Quick AI Consultant Insights */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-500" />
                  Latest AI Diagnosis
                </h3>
                
                {latestInsight && latestInsight.keyInsights && latestInsight.keyInsights.length > 0 ? (
                  <div className="space-y-3">
                    {latestInsight.keyInsights.slice(0, 2).map((item, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1">
                        <div className="flex justify-between items-start gap-1">
                          <span className="text-xs font-bold text-slate-800">{item.title}</span>
                          <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                            (item.importance || '').toLowerCase() === 'high'
                              ? 'text-rose-700 bg-rose-50'
                              : 'text-accent-700 bg-accent-50'
                          }`}>
                            {item.importance || 'Medium'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    ))}

                    <button
                      onClick={() => navigate(latestDataset ? `/insights/${latestDataset._id || latestDataset.id}` : '/insights')}
                      className="mt-3 w-full text-center text-xs font-semibold text-accent-600 hover:text-accent-700 hover:underline flex items-center justify-center gap-1 pt-2 border-t border-slate-100 cursor-pointer"
                    >
                      See full AI diagnosis <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-4 space-y-2">
                    <p className="text-xs text-slate-500">No AI insights generated yet for latest dataset.</p>
                    <button
                      onClick={() => navigate(latestDataset ? `/insights/${latestDataset._id || latestDataset.id}` : '/insights')}
                      className="text-xs font-bold text-accent-600 hover:underline cursor-pointer"
                    >
                      Generate AI Insights →
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Navigation Panel */}
              <div className="bg-slate-900 text-slate-300 p-5 rounded-xl border border-slate-800 shadow-sm space-y-3.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-accent-400">Quick Actions</h4>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    onClick={() => navigate(latestDataset ? `/chat/${latestDataset._id || latestDataset.id}` : '/chat')}
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-accent-500" />
                    Ask Dataset
                  </button>
                  <button
                    onClick={() => navigate(latestDataset ? `/reports/${latestDataset._id || latestDataset.id}` : '/reports')}
                    className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-accent-500" />
                    Build PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default Dashboard;
