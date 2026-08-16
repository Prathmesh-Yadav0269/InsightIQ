import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  TrendingDown,
  ArrowRight,
  MessageSquare,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Skull,
  ChevronRight
} from 'lucide-react';

import DashboardLayout from '../components/layout/DashboardLayout';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import datasetService from '../services/datasetService';
import insightService from '../services/insightService';

const AIInsights = () => {
  const navigate = useNavigate();
  const { datasetId } = useParams();

  const [dataset, setDataset] = useState(null);
  const [insight, setInsight] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [filterPriority, setFilterPriority] = useState('All');

  // Load dataset and saved insights on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError('');
      
      try {
        if (!datasetId) {
          // Fetch datasets list to redirect to the latest one
          const listResponse = await datasetService.getDatasets();
          if (listResponse.success && listResponse.data && listResponse.data.length > 0) {
            const latestId = listResponse.data[0]._id || listResponse.data[0].id;
            navigate(`/insights/${latestId}`, { replace: true });
            return;
          } else {
            setDataset(null);
            setInsight(null);
            setIsLoading(false);
            return;
          }
        }

        // Fetch dataset details to verify analysis status
        const datasetResponse = await datasetService.getDatasetSummary(datasetId);
        if (datasetResponse.success) {
          setDataset(datasetResponse.data);
          
          if (datasetResponse.data.analysisStatus === 'completed') {
            // Fetch saved AI insights
            const insightResponse = await insightService.getAIInsights(datasetId);
            if (insightResponse.success && insightResponse.data) {
              setInsight(insightResponse.data);
            } else {
              setInsight(null);
            }
          }
        } else {
          setError(datasetResponse.message || 'Failed to load dataset details.');
        }
      } catch (err) {
        setError(err.message || 'Failed to connect to server. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [datasetId, navigate]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    try {
      const response = await insightService.generateAIInsights(datasetId);
      if (response.success && response.data) {
        setInsight(response.data);
      } else {
        setError(response.message || 'AI insights generation failed.');
      }
    } catch (err) {
      setError(err.message || 'Error executing AI insights generation. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'medium':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'low':
        return 'text-slate-700 bg-slate-100 border-slate-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  // Filter insights list by priority
  const allInsights = insight?.keyInsights || [];
  const filteredInsights = filterPriority === 'All'
    ? allInsights
    : allInsights.filter(ins => ins.importance?.toLowerCase() === filterPriority.toLowerCase());

  // 1. Loading State
  if (isLoading || isGenerating) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] py-12">
          <RefreshCw className="w-10 h-10 text-accent-600 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-800">
            {isGenerating ? 'AI is analyzing your dataset...' : 'Loading AI consultant sandbox...'}
          </p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm text-center">
            {isGenerating
              ? 'Analyzing column distributions, correlating clean statistics, running anomaly checks, and drafting management focus points.'
              : 'Verifying dataset parameters and loading saved operational insights.'}
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // 2. Empty State (No dataset uploaded)
  if (!dataset) {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center my-12 space-y-5">
          <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Select a dataset to generate AI insights</h3>
            <p className="text-xs text-slate-500 px-6 leading-relaxed">
              You must upload a CSV or Excel spreadsheet and perform dataset analysis before generating AI operational insights.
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

  // 3. Analysis Not Completed State
  if (dataset.analysisStatus !== 'completed') {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center my-12 space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">Analysis Required</h3>
            <p className="text-xs text-slate-500 px-4 leading-relaxed">
              Please run dataset analysis before generating AI insights. This parses values and establishes the metrics needed for AI recommendations.
            </p>
          </div>
          <div className="pt-2">
            <Button
              variant="secondary"
              size="sm"
              icon={ArrowRight}
              onClick={() => navigate(`/preview/${datasetId}`)}
              className="mx-auto"
            >
              Go to Dataset Preview & Analyze
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Page Header */}
      <PageHeader
        title="AI Operational Diagnosis"
        description="Review critical friction areas, root-cause diagnostics, and prescriptive recommendations generated by our AI consultant."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate(`/preview/${datasetId}`)}>
              Back to Preview
            </Button>
            <Button variant="secondary" size="sm" icon={MessageSquare} onClick={() => navigate(`/chat/${datasetId}`)}>
              Ask Consultant a Question
            </Button>
          </div>
        }
      />

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-rose-900">AI Service Alert</h4>
            <p className="text-xs text-rose-700 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* If no insights have been generated yet */}
      {!insight ? (
        <div className="max-w-xl mx-auto bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center my-6 space-y-5">
          <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">No AI insights generated yet</h3>
            <p className="text-xs text-slate-500 px-6 leading-relaxed">
              Generate a comprehensive operational diagnosis report. AI will cross-reference headers, averages, and cleaning metrics to structure insights.
            </p>
          </div>
          <div className="pt-2">
            <Button
              variant="secondary"
              size="md"
              icon={Sparkles}
              onClick={handleGenerate}
              className="mx-auto"
            >
              Generate AI Insights
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Understanding & Focus (1 Column) */}
          <div className="space-y-6">
            
            {/* Dataset Understanding */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <Briefcase className="w-5 h-5 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-800">Dataset Understanding</h3>
              </div>
              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Classification</span>
                  <span className="text-slate-800 font-bold text-sm block mt-0.5">
                    {insight?.datasetUnderstanding?.datasetType || dataset?.datasetType?.name || 'General Business Dataset'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Data Quality Comment</span>
                  <p className="text-slate-600 font-medium leading-relaxed mt-1">
                    {insight?.datasetUnderstanding?.dataQualityComment || 'Calculated dataset profile shows valid ranges.'}
                  </p>
                </div>
              </div>
            </div>

            {/* AI Consultant Summary */}
            <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-400 fill-accent-500/10" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Executive Overview</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {insight?.executiveSummary || ''}
              </p>
              <div className="pt-2">
                <button
                  onClick={() => navigate(`/chat/${datasetId}`)}
                  className="text-xs font-semibold text-accent-400 hover:text-accent-300 flex items-center gap-1 hover:underline text-left"
                >
                  Start diagnostic chat <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Management Focus Points */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-800">Management Focus Points</h3>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600 font-semibold list-disc list-inside pl-1">
                {(insight?.managementFocus || []).map((focus, idx) => (
                  <li key={idx} className="leading-relaxed text-slate-700">
                    <span className="font-normal text-slate-600">{focus}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Limitations & Model Info */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-205 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Skull className="w-5 h-5 text-slate-500" />
                <h3 className="text-sm font-bold text-slate-850">Limitations & Scope</h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-500 font-medium">
                {(insight?.limitations || []).map((limit, idx) => (
                  <li key={idx} className="leading-relaxed list-inside list-disc">{limit}</li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] uppercase font-bold text-slate-400">
                <span>Model Inferred</span>
                <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-mono">
                  {insight?.modelUsed || 'gemma-4-31b-it'}
                </span>
              </div>
            </div>

          </div>

          {/* Right Columns: Insights List (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Filters Bar */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <AlertTriangle className="w-4.5 h-4.5 text-slate-500" />
                Prioritized Operational Checks ({filteredInsights.length})
              </h3>
              
              <div className="flex items-center gap-1.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-500">
                {['All', 'High', 'Medium', 'Low'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setFilterPriority(p)}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      filterPriority?.toLowerCase() === p.toLowerCase()
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'hover:text-slate-800'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Insights List */}
            <div className="space-y-5">
              {filteredInsights.length > 0 ? (
                filteredInsights.map((ins, idx) => (
                  <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                    
                    {/* Title and priority */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-accent-600 bg-accent-50 px-2 py-0.5 rounded border border-accent-100 uppercase">
                          Operational Check
                        </span>
                        <h4 className="text-base font-bold text-slate-900 mt-1.5">{ins.title}</h4>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getPriorityStyle(ins.importance)}`}>
                        {ins.importance} Priority
                      </span>
                    </div>

                    {/* Detailed description */}
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                      {ins.description}
                    </p>

                    {/* Problems & Root Cause */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-150 text-xs leading-relaxed font-medium">
                      
                      {/* Detected Problem */}
                      {insight?.detectedProblems && insight?.detectedProblems[idx] && (
                        <div className="space-y-1.5 p-3 bg-rose-50/20 border border-rose-100 rounded-lg">
                          <span className="font-bold text-rose-800 uppercase tracking-wider text-[9px] block">Observed Issue</span>
                          <p className="font-bold text-slate-800">{insight.detectedProblems[idx].problem}</p>
                          <p className="text-slate-500 text-[11px] mt-1">{insight.detectedProblems[idx].evidence}</p>
                        </div>
                      )}

                      {/* Root Cause */}
                      {insight?.rootCauseAnalysis && insight?.rootCauseAnalysis[idx] && (
                        <div className="space-y-1.5 p-3 bg-slate-50 border border-slate-100 rounded-lg">
                          <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px] block">Root Cause Diagnosis</span>
                          <p className="font-bold text-slate-800">{insight.rootCauseAnalysis[idx].issue}</p>
                          <p className="text-slate-600 text-[11px] mt-0.5">{insight.rootCauseAnalysis[idx].possibleRootCause}</p>
                          <p className="text-slate-400 text-[10px] italic mt-1">Evidence: {insight.rootCauseAnalysis[idx].supportingEvidence}</p>
                        </div>
                      )}

                    </div>

                    {/* Recommendation Advice */}
                    {insight?.recommendations && insight?.recommendations[idx] && (
                      <div className="p-3.5 bg-amber-50/30 border border-amber-100 rounded-lg flex flex-col md:flex-row gap-4 items-start justify-between">
                        <div className="flex items-start gap-2.5">
                          <Lightbulb className="w-5 h-5 text-amber-500 fill-amber-100 shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Prescriptive Action: {insight.recommendations[idx].action}</span>
                            <p className="text-xs text-slate-600 font-medium leading-relaxed mt-0.5">{insight.recommendations[idx].reason}</p>
                          </div>
                        </div>
                        {insight.recommendations[idx].expectedImpact && (
                          <div className="shrink-0 text-left md:text-right border-t md:border-t-0 md:border-l border-slate-200 pt-2 md:pt-0 md:pl-4 min-w-[120px]">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Est. Impact</span>
                            <span className="text-xs font-extrabold text-emerald-600 block mt-0.5">{insight.recommendations[idx].expectedImpact}</span>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                ))
              ) : (
                <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-sm text-center">
                  <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-700">No Insights Available</p>
                  <p className="text-xs text-slate-400 mt-1">There are no diagnostic findings matching this priority filter.</p>
                </div>
              )}
            </div>

            {/* Regeneration Button */}
            <div className="pt-2 text-right">
              <Button
                variant="outline"
                size="sm"
                icon={RefreshCw}
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                Regenerate AI Report
              </Button>
            </div>

          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AIInsights;
