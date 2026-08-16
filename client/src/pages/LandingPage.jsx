import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  ArrowRight,
  Database,
  ShieldCheck,
  MessageSquare,
  FileBarChart2,
  TrendingUp,
  AlertTriangle,
  Zap,
  BarChart3,
  XCircle,
  CheckCircle2
} from 'lucide-react';
import Button from '../components/common/Button';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Marketing Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 flex items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-2.5">
          <BrainCircuit className="w-8 h-8 text-accent-600" />
          <span className="text-lg font-black text-slate-900 tracking-tight">InsightIQ</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/login')}
            className="text-sm font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 transition-colors"
          >
            Sign In
          </button>
          <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-6 md:px-12 bg-gradient-to-b from-white to-slate-50 flex flex-col items-center text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/40 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-4xl relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-50 border border-accent-100 text-xs font-semibold text-accent-700">
            <Zap className="w-3.5 h-3.5 fill-accent-600" />
            <span>AI Operations Consultant & Diagnostics Platform</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] md:leading-[1.05]">
            Turn raw business data into decisions with an <span className="text-accent-600">AI Operations Consultant</span>.
          </h1>
          
          <p className="text-base md:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Upload your sales or inventory datasets. Clean them in seconds, run automated root-cause diagnostics, and chat with your business operations spreadsheet in plain language.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button variant="secondary" size="lg" onClick={() => navigate('/register')} className="w-full sm:w-auto">
              Get Started <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/login')} className="w-full sm:w-auto">
              Sign In to Console
            </Button>
          </div>
        </div>
      </section>

      {/* Problem Statement Section */}
      <section className="py-16 px-6 md:px-12 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 w-fit">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Why traditional dashboarding falls short for operations teams
            </h2>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed">
              Standard BI products show you charts, but don't explain the underlying business friction. Operational leaders are left clicking filters, guessing *why* profits dipped, and manually compiling remedial summaries.
            </p>
            <ul className="space-y-3">
              {[
                "Descriptive graphs don't highlight corrective actions.",
                "Data cleaning and formatting consumes hours in spreadsheets.",
                "Non-technical team members cannot run custom queries independently."
              ].map((text, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs md:text-sm font-semibold text-slate-700">
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 shadow-inner space-y-4">
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex gap-3.5 items-start">
              <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded text-xs shrink-0">Issue</span>
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Descriptive Graph Limit</h4>
                <p className="text-xs text-slate-500 mt-1">"Sales in Midwest dipped 14%." (Now you must search why, download the data, write a report, and formulate an action plan manually.)</p>
              </div>
            </div>
            <div className="bg-brand-900 p-4 rounded-lg shadow flex gap-3.5 items-start text-white">
              <span className="text-accent-400 font-bold bg-slate-800 px-2 py-0.5 rounded text-xs shrink-0">InsightIQ</span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-accent-400">Prescriptive Operations Advisor</h4>
                <p className="text-xs text-slate-300 mt-1">"Midwest sales dropped 14% due to coupon stacking. Cap promotion discounts at 15% to restore regional category margin by $4,500 monthly."</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-6 md:px-12 bg-slate-50">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600">The Workflow</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">How InsightIQ Works</h2>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Upload Spreadsheet", desc: "Drag and drop your raw CSV or Excel transaction/log files.", icon: Database },
              { step: "02", title: "Automated Cleanse", desc: "System auto-detects column types, strips duplicates, and imputes null values.", icon: ShieldCheck },
              { step: "03", title: "Consultant Diagnostics", desc: "AI builds a business health checklist and highlights margin leaks.", icon: BrainCircuit },
              { step: "04", title: "Conversational Sandbox", desc: "Ask questions, query trends, and export professional PDF summaries.", icon: MessageSquare }
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative space-y-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-lg bg-blue-50 text-accent-600">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black text-slate-200">{item.step}</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="py-20 px-6 md:px-12 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600">Features</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Engineered for Operations Leaders</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "One-Click Data Profiling", desc: "Generates descriptive statistics, missing value ratios, and row preview blocks in seconds.", icon: Database },
              { title: "AI Diagnostic Insights", desc: "Calculates an operational score and prioritizes high-impact operational errors.", icon: TrendingUp },
              { title: "Natural Language Sandbox", desc: "Allows non-technical staff to query files using standard English questions.", icon: MessageSquare },
              { title: "Executive Report Generator", desc: "Synthesizes diagnostic logs and key charts into standardized PDF report formats.", icon: FileBarChart2 },
              { title: "Smart Data Integrity Cleaner", desc: "Checks columns, corrects type tags, and provides clean visual summary cards.", icon: ShieldCheck },
              { title: "Interactive Operations Dashboards", desc: "Professional components for review boards and business operations management.", icon: BarChart3 }
            ].map((feat, idx) => (
              <div key={idx} className="flex gap-4 items-start">
                <div className="p-2 rounded-lg bg-blue-50 text-accent-600 shrink-0">
                  <feat.icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900">{feat.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Different from BI Section */}
      <section className="py-20 px-6 md:px-12 bg-slate-50 border-t border-slate-200">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600">The Differentiator</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">How we compare to classic BI tools</h2>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Capability</th>
                    <th className="p-4 border-l border-slate-800">Traditional BI (Power BI/Tableau)</th>
                    <th className="p-4 border-l border-slate-800 bg-slate-800">InsightIQ AI Consultant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-medium">
                  <tr>
                    <td className="p-4 font-bold text-slate-900">Analytics Approach</td>
                    <td className="p-4 border-l border-slate-200 text-slate-500">Descriptive (shows historical graphs only)</td>
                    <td className="p-4 border-l border-slate-200 bg-blue-50/30 text-slate-900 font-semibold">Prescriptive (answers why and recommends adjustments)</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-bold text-slate-900">Ease of Integration</td>
                    <td className="p-4 border-l border-slate-200 text-slate-500">High technical code, complex schema linking</td>
                    <td className="p-4 border-l border-slate-200 bg-blue-50/30 text-slate-900 font-semibold">Zero configuration; drop a single spreadsheet file</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-bold text-slate-900">User Interface Mode</td>
                    <td className="p-4 border-l border-slate-200 text-slate-500">Static tables, click filters, custom drag tools</td>
                    <td className="p-4 border-l border-slate-200 bg-blue-50/30 text-slate-900 font-semibold">Interactive AI chatbot + detailed executive lists</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-bold text-slate-900">Remediation Help</td>
                    <td className="p-4 border-l border-slate-200 text-slate-500">Requires analysts to write executive slide summaries</td>
                    <td className="p-4 border-l border-slate-200 bg-blue-50/30 text-slate-900 font-semibold">Prioritized action points, direct root-cause breakdown</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-6 md:px-12 bg-slate-900 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-slate-800 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Ready to run a business diagnosis?</h2>
          <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Access the operations intelligence workspace. Upload datasets, run diagnostics, and generate executive reports.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Button variant="secondary" size="lg" onClick={() => navigate('/register')}>
              Create Account
            </Button>
            <button
              onClick={() => navigate('/login')}
              className="text-sm font-semibold hover:text-white text-slate-300 flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-5 py-2.5 rounded-lg border border-slate-700 transition-all duration-200 cursor-pointer"
            >
              Sign In to Console
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-500 border-t border-slate-900 py-10 px-6 md:px-12 text-center text-xs font-semibold">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-accent-500" />
            <span className="text-sm font-extrabold text-white tracking-tight">InsightIQ</span>
          </div>
          <div>
            InsightIQ • AI Operations Consultant
          </div>
          <div className="text-slate-600">
            Made by Prathmesh & Sakshi
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
