import React from 'react';
import { Database, FileSpreadsheet, Calendar, HardDrive, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DatasetCard = ({ dataset }) => {
  const navigate = useNavigate();
  const {
    _id,
    id,
    originalName,
    name,
    fileType,
    type,
    fileSize,
    size,
    totalRows,
    rowCount,
    totalColumns,
    colCount,
    createdAt,
    uploadedAt,
    healthScore
  } = dataset;

  const getScoreColor = (score) => {
    if (score === undefined) return 'text-slate-500 bg-slate-50 border-slate-200';
    if (score >= 85) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 70) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const formatSize = (bytes) => {
    if (typeof bytes === 'string') return bytes;
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const displayDate = new Date(createdAt || uploadedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const datasetName = originalName || name;
  const datasetType = fileType ? `${fileType.toUpperCase()} Sheet` : type;
  const datasetSize = formatSize(fileSize || size);
  const displayRows = totalRows !== undefined ? totalRows : rowCount;
  const displayCols = totalColumns !== undefined ? totalColumns : colCount;
  const datasetId = _id || id;

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between">
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
            {datasetName.endsWith('.xlsx') ? <FileSpreadsheet className="w-6 h-6" /> : <Database className="w-6 h-6" />}
          </div>
          <div className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getScoreColor(healthScore)}`}>
            {healthScore !== undefined ? `Health: ${healthScore}%` : 'Parsed'}
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-base font-bold text-slate-900 truncate" title={datasetName}>{datasetName}</h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">{datasetType}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center text-xs text-slate-500 gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-slate-400" />
            <span>{datasetSize}</span>
          </div>
          <div className="flex items-center text-xs text-slate-500 gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{displayDate}</span>
          </div>
          <div className="flex items-center text-xs text-slate-500 gap-1.5">
            <span className="font-bold text-slate-700">
              {displayRows !== undefined && displayRows !== null ? displayRows.toLocaleString() : '0'}
            </span>
            <span>rows</span>
          </div>
          <div className="flex items-center text-xs text-slate-500 gap-1.5">
            <span className="font-bold text-slate-700">{displayCols || 0}</span>
            <span>columns</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 pt-2 text-[11px] font-bold">
        <button
          onClick={() => navigate(`/preview/${datasetId}`)}
          className="text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2 py-1.5 rounded-lg transition-all text-center cursor-pointer"
        >
          View Preview
        </button>
        <button
          onClick={() => navigate(`/insights/${datasetId}`)}
          className="text-white bg-slate-800 hover:bg-slate-700 px-2 py-1.5 rounded-lg transition-all text-center cursor-pointer"
        >
          AI Insights
        </button>
        <button
          onClick={() => navigate(`/chat/${datasetId}`)}
          className="text-white bg-accent-600 hover:bg-accent-700 px-2 py-1.5 rounded-lg transition-all text-center cursor-pointer"
        >
          Chat With Data
        </button>
        <button
          onClick={() => navigate(`/reports/${datasetId}`)}
          className="text-accent-700 bg-accent-50 hover:bg-accent-100 border border-accent-200 px-2 py-1.5 rounded-lg transition-all text-center cursor-pointer"
        >
          Generate Report
        </button>
      </div>
    </div>
  );
};

export default DatasetCard;
