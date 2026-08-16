import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileSpreadsheet,
  Brain,
  Filter,
  Sparkles,
  FileText,
  Play,
  HelpCircle,
  CheckCircle2,
  Lock,
  AlertCircle
} from 'lucide-react';

import DashboardLayout from '../components/layout/DashboardLayout';
import PageHeader from '../components/common/PageHeader';
import DragDropUpload from '../components/upload/DragDropUpload';
import Button from '../components/common/Button';

import datasetService from '../services/datasetService';

const UploadDataset = () => {
  const navigate = useNavigate();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUploadComplete = (file) => {
    setUploadedFile(file);
    setError('');
  };

  const handleAnalyze = async () => {
    if (!uploadedFile) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await datasetService.uploadDataset(uploadedFile);
      if (response.success && response.data.datasetId) {
        navigate(`/preview/${response.data.datasetId}`);
      } else {
        setError(response.message || 'Dataset analysis failed. Please verify headers.');
      }
    } catch (err) {
      setError(err.message || 'Server connection error during upload. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const stages = [
    {
      num: "01",
      title: "Data Understanding",
      desc: "InsightIQ reads your dataset schema, maps data formats, and infers correct structural column types.",
      icon: Brain,
      color: "text-blue-600 bg-blue-50"
    },
    {
      num: "02",
      title: "Smart Data Cleaning",
      desc: "Automated routines deduplicate entries, impute missing fields, and flag transaction outliers.",
      icon: Filter,
      color: "text-purple-600 bg-purple-50"
    },
    {
      num: "03",
      title: "AI Insights Diagnostics",
      desc: "LLM agents run diagnostics to find profit leaks, logistics bottlenecks, and priority adjustments.",
      icon: Sparkles,
      color: "text-amber-600 bg-amber-50"
    },
    {
      num: "04",
      title: "Report Compilation",
      desc: "Diagnostics and visualization charts are formatted into clean PDF reports for review boards.",
      icon: FileText,
      color: "text-emerald-600 bg-emerald-50"
    }
  ];

  return (
    <DashboardLayout>
      {/* Page Header */}
      <PageHeader
        title="Import New Dataset"
        description="Load CSV/Excel records to compile health indices, profile schemas, and request AI recommendations."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-800">
              Drag-and-Drop Workspace
            </h3>
            
            <DragDropUpload onUploadComplete={handleUploadComplete} />

            {/* Error Alert */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg flex items-start gap-2.5 text-xs text-rose-700 font-semibold">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Analyze CTA */}
            {uploadedFile && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-800">Dataset Ready for Inspection</p>
                    <p className="text-[11px] text-slate-500">Press 'Analyze Dataset' to clean files and review summaries.</p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="md"
                  icon={isLoading ? null : Play}
                  onClick={handleAnalyze}
                  className="w-full sm:w-auto"
                  disabled={isLoading}
                >
                  {isLoading ? 'Analyzing Spreadsheet...' : 'Analyze Dataset'}
                </Button>
              </div>
            )}
          </div>

          {/* Guidelines Section */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <HelpCircle className="w-4.5 h-4.5 text-slate-500" />
              Upload Guidelines & Standards
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-700">1. Required Layout</h4>
                <p className="text-slate-500 leading-relaxed">
                  Make sure your file contains headers in the first row. Excel files should have data in the first active sheet.
                </p>
              </div>
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-700">2. Allowed Values</h4>
                <p className="text-slate-500 leading-relaxed">
                  Date columns must follow standard formats (e.g. YYYY-MM-DD or MM/DD/YYYY) to compile correct timeline summaries.
                </p>
              </div>
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-700">3. Supported Extensions</h4>
                <p className="text-slate-500 leading-relaxed">
                  Accepts `.csv` files using UTF-8 encoding and Excel `.xlsx` or `.xls` workbooks.
                </p>
              </div>
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-700">4. Privacy Guarantee</h4>
                <p className="text-slate-500 leading-relaxed flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  Your dataset is handled locally during this Phase 1 interactive review.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info Stages Column */}
        <div className="space-y-5">
          <div className="p-1 rounded-xl bg-slate-900 border border-slate-800 text-white p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-accent-400">Processing Stages</h4>
            <h3 className="text-base font-extrabold text-white">What happens next?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Once you confirm analysis, InsightIQ executes an automated pipeline to prepare files for consultant diagnosis:
            </p>
          </div>

          <div className="space-y-3.5">
            {stages.map((stage) => (
              <div key={stage.num} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                <div className={`p-2.5 rounded-lg shrink-0 ${stage.color}`}>
                  <stage.icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-slate-900">{stage.title}</h4>
                    <span className="text-[10px] font-black text-slate-300">{stage.num}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UploadDataset;
