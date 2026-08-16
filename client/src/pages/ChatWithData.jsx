import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MessageSquareCode,
  Send,
  Database,
  Terminal,
  Sparkles,
  FileSpreadsheet,
  AlertCircle,
  BrainCircuit,
  Bot,
  RefreshCw,
  ChevronRight,
  ArrowLeft,
  Lightbulb,
  AlertTriangle
} from 'lucide-react';

import DashboardLayout from '../components/layout/DashboardLayout';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import datasetService from '../services/datasetService';
import chatService from '../services/chatService';

const ChatWithData = () => {
  const navigate = useNavigate();
  const { datasetId } = useParams();

  const [dataset, setDataset] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState('');
  const chatBottomRef = useRef(null);

  const suggestedQuestions = [
    "What are the top business problems in this dataset?",
    "What should management focus on?",
    "What are the major data quality issues?",
    "Which columns are most useful for analysis?",
    "What recommendations can you give based on this dataset?"
  ];

  // Auto-scroll chat area
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Load dataset meta and chat history on mount
  useEffect(() => {
    const loadChat = async () => {
      setIsLoading(true);
      setError('');

      try {
        if (!datasetId) {
          // Fetch datasets list to redirect to the latest one
          const listResponse = await datasetService.getDatasets();
          if (listResponse.success && listResponse.data && listResponse.data.length > 0) {
            const latestId = listResponse.data[0]._id || listResponse.data[0].id;
            navigate(`/chat/${latestId}`, { replace: true });
            return;
          } else {
            setDataset(null);
            setMessages([]);
            setIsLoading(false);
            return;
          }
        }

        // Fetch dataset profile details
        const datasetResponse = await datasetService.getDatasetSummary(datasetId);
        if (datasetResponse.success) {
          setDataset(datasetResponse.data);

          if (datasetResponse.data.analysisStatus === 'completed') {
            // Fetch chat history
            const historyResponse = await chatService.getChatHistory(datasetId);
            if (historyResponse.success && historyResponse.data) {
              setMessages(historyResponse.data);
            }
          }
        } else {
          setError(datasetResponse.message || 'Failed to load dataset details.');
        }
      } catch (err) {
        setError(err.message || 'Failed to connect to server.');
      } finally {
        setIsLoading(false);
      }
    };

    loadChat();
  }, [datasetId, navigate]);

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim() || isTyping) return;

    // Append user message instantly in frontend
    const userMsg = {
      role: 'user',
      message: textToSend.trim(),
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await chatService.sendChatMessage(datasetId, textToSend.trim());
      if (response.success && response.data) {
        setMessages(prev => [...prev, response.data]);
      } else {
        // Log fallback response if error returned
        const errorMsg = {
          role: 'assistant',
          message: response.message || 'AI service returned an error. Please try again.',
          evidence: [],
          limitations: 'Failed connection or invalid API key.',
          modelUsed: 'none',
          createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorMsg]);
      }
    } catch (err) {
      const exceptionMsg = {
        role: 'assistant',
        message: err.message || 'AI service is temporarily unavailable. Please try again.',
        evidence: [],
        limitations: 'API connection timed out.',
        modelUsed: 'none',
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, exceptionMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Extract model name from the last assistant message
  const lastAssistantMsg = [...(messages || [])].reverse().find(msg => msg.role === 'assistant');
  const activeModelTag = lastAssistantMsg?.modelUsed && lastAssistantMsg.modelUsed !== 'none'
    ? lastAssistantMsg.modelUsed
    : 'Pending Query';

  // 1. Loading State
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] py-12">
          <RefreshCw className="w-10 h-10 text-accent-600 animate-spin mb-4" />
          <p className="text-sm font-bold text-slate-800">Loading operational chatbot...</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm text-center">
            Synchronizing message history logs and mapping dataset context.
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
            <MessageSquareCode className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Select a dataset to start AI chat</h3>
            <p className="text-xs text-slate-500 px-6 leading-relaxed">
              You must upload a CSV or Excel spreadsheet and run analysis before entering the conversational sandbox.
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
              Analyze dataset first before starting AI chat. Chat operations rely on computed summaries and statistics to answer context questions without sending full raw files.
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
        title="Consultant Conversational Sandbox"
        description="Query your active spreadsheets in standard plain English. Troubleshoot logistics leaks, examine margins, and review options."
        actions={
          <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate(`/preview/${datasetId}`)}>
            Back to Preview
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)] min-h-[500px]">
        {/* Left Side: Context Panel (1 Column) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between lg:col-span-1 overflow-y-auto">
          <div className="space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Database className="w-5 h-5 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-800">Dataset Context</h3>
            </div>

            <div className="space-y-4 text-xs font-semibold text-slate-600">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Active File</span>
                <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-slate-800 truncate" title={dataset.originalName}>{dataset.originalName}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Grid Profile</span>
                <ul className="space-y-1.5 pl-1.5 font-medium">
                  <li className="flex justify-between"><span>Rows Count</span> <span className="text-slate-900 font-bold">{dataset.totalRows?.toLocaleString()}</span></li>
                  <li className="flex justify-between"><span>Columns Count</span> <span className="text-slate-900 font-bold">{dataset.totalColumns}</span></li>
                  <li className="flex justify-between"><span>Data Quality Score</span> <span className="text-emerald-600 font-bold">{dataset.dataQualityScore}%</span></li>
                  <li className="flex justify-between"><span>Dataset Type</span> <span className="text-blue-600 font-bold truncate max-w-[100px]">{dataset.datasetType?.name || 'General Business'}</span></li>
                </ul>
              </div>

              <div className="pt-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Available Schema Keys</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {dataset.columns?.map((col) => (
                    <span key={col.name} className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-[9.5px] font-mono">
                      {col.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-slate-900 text-slate-400 rounded-lg border border-slate-800 text-[10px] space-y-1.5 leading-relaxed font-semibold">
            <div className="flex items-center gap-1.5 text-accent-400">
              <Terminal className="w-3.5 h-3.5" />
              <span className="uppercase tracking-wider">AI Model Tag</span>
            </div>
            <p>Active model used for last generated response: <span className="text-white font-mono bg-slate-800 px-1 py-0.5 rounded">{activeModelTag}</span></p>
          </div>
        </div>

        {/* Right Side: Main Chat Interface (3 Columns) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between overflow-hidden lg:col-span-3 h-full">
          {/* Chat Stream Header */}
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2">
            <Bot className="w-5 h-5 text-accent-600" />
            <div>
              <h4 className="text-xs font-bold text-slate-800">InsightIQ Analyst Agent</h4>
              <span className="text-[9px] text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Active Sandbox
              </span>
            </div>
          </div>

          {/* Chat Messages scroll area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-5">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <BrainCircuit className="w-10 h-10 text-slate-300" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">Operational Consultation Sandbox is open</p>
                  <p className="text-[11px] text-slate-400 max-w-sm">Ask standard business questions. AI parses dataset column ranges and missing values to recommend audits.</p>
                </div>
              </div>
            )}

            {(messages || []).map((msg, index) => (
              <div
                key={index}
                className={`flex gap-3 max-w-[85%] ${
                  msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Avatar Icon */}
                <div
                  className={`w-7.5 h-7.5 rounded-full shrink-0 flex items-center justify-center font-bold text-xs ${
                    msg.role === 'user'
                      ? 'bg-slate-100 text-slate-700'
                      : 'bg-brand-900 text-white'
                  }`}
                >
                  {msg.role === 'user' ? 'ME' : <BrainCircuit className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className="space-y-1.5">
                  <div
                    className={`p-3.5 rounded-xl text-xs font-medium leading-relaxed shadow-xs ${
                      msg.role === 'user'
                        ? 'bg-accent-600 text-white rounded-tr-none'
                        : 'bg-slate-100 text-slate-800 border border-slate-200 rounded-tl-none whitespace-pre-line'
                    }`}
                  >
                    {msg.message}

                    {/* Support card: Evidence & limitations */}
                    {msg.role === 'assistant' && (
                      <div className="mt-3 space-y-2 pt-2.5 border-t border-slate-200/60 text-[10.5px]">
                        {msg.evidence && msg.evidence.length > 0 && (
                          <div className="space-y-1">
                            <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px] block">Dataset Evidence Sourced:</span>
                            <ul className="list-inside list-disc pl-1 space-y-0.5 text-slate-600 font-semibold">
                              {(msg.evidence || []).map((ev, evIdx) => (
                                <li key={evIdx} className="list-inside list-disc">{ev}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {msg.limitations && (
                          <div className="flex items-start gap-1.5 p-2 bg-slate-200/50 rounded-lg text-slate-500 font-medium">
                            <AlertTriangle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>Limitations: {msg.limitations}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <span className={`text-[9px] text-slate-400 font-semibold block ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {/* Simulated typing skeleton */}
            {isTyping && (
              <div className="flex gap-3 max-w-[85%] mr-auto">
                <div className="w-7.5 h-7.5 rounded-full bg-brand-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  <BrainCircuit className="w-4 h-4 animate-pulse" />
                </div>
                <div className="bg-slate-100 border border-slate-200 p-3.5 rounded-xl rounded-tl-none flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Action Box: Suggestions + Input */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/50 space-y-3 shrink-0">
            {/* Suggested questions list */}
            {messages.length === 0 && (
              <div className="space-y-1.5">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Suggested Prompts</span>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSendMessage(q)}
                      className="text-[10px] font-bold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 shadow-sm transition-all"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about margins, problems, or optimization checklists..."
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-500/20 focus:border-accent-500 font-medium shadow-inner"
              />
              <Button type="submit" variant="primary" className="p-2 py-2 rounded-lg" disabled={!inputValue.trim() || isTyping}>
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ChatWithData;
