import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import Button from '../common/Button';

const DragDropUpload = ({ onUploadComplete }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle | uploading | success | error
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);

  const allowedTypes = ['.csv', '.xlsx', '.xls'];

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false;
    const name = selectedFile.name.toLowerCase();
    const isValid = allowedTypes.some(ext => name.endsWith(ext));
    
    if (!isValid) {
      setErrorMessage('Unsupported file type. Please upload a CSV or Excel (.xlsx, .xls) spreadsheet.');
      setUploadStatus('error');
      setFile(null);
      return false;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setErrorMessage('File is too large. Maximum allowed file size is 10MB.');
      setUploadStatus('error');
      setFile(null);
      return false;
    }
    
    return true;
  };

  const simulateUpload = (selectedFile) => {
    setFile(selectedFile);
    setUploadStatus('uploading');
    setUploadProgress(0);
    setErrorMessage('');

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploadStatus('success');
          if (onUploadComplete) onUploadComplete(selectedFile);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        simulateUpload(droppedFile);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        simulateUpload(selectedFile);
      }
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const resetUpload = () => {
    setFile(null);
    setUploadProgress(0);
    setUploadStatus('idle');
    setErrorMessage('');
  };

  return (
    <div className="w-full">
      <div
        className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-all duration-200 ${
          isDragActive ? 'border-accent-500 bg-accent-50/50' : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={handleFileChange}
        />

        {uploadStatus === 'idle' && (
          <div className="text-center py-6">
            <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-4">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">
              Drag and drop your spreadsheet here, or{' '}
              <button
                type="button"
                onClick={onButtonClick}
                className="text-accent-600 hover:text-accent-700 underline font-medium focus:outline-none"
              >
                browse local files
              </button>
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Supports CSV, XLSX, and XLS format up to 10MB
            </p>
          </div>
        )}

        {uploadStatus === 'uploading' && (
          <div className="text-center py-6 w-full max-w-xs">
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 mb-4 animate-spin">
              <RefreshCw className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800 mb-1.5">Uploading {file?.name}</p>
            <p className="text-xs text-slate-400 mb-3">{uploadProgress}% complete</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-accent-600 h-full rounded-full transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {uploadStatus === 'success' && (
          <div className="text-center py-6 w-full max-w-sm">
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4">
              <CheckCircle className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800 truncate px-4">Successfully Loaded!</p>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 mx-auto w-fit">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-slate-700">{file?.name}</span>
              <span className="text-slate-300">|</span>
              <span>{(file?.size / 1024).toFixed(1)} KB</span>
            </div>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" onClick={resetUpload}>
                Clear File
              </Button>
            </div>
          </div>
        )}

        {uploadStatus === 'error' && (
          <div className="text-center py-6">
            <div className="mx-auto w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">Upload Failed</p>
            <p className="text-xs text-rose-600 mt-2 px-6 max-w-md">{errorMessage}</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={resetUpload}>
              Try Again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DragDropUpload;
