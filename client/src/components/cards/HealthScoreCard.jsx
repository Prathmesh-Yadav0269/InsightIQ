import React from 'react';
import { ShieldCheck, HelpCircle } from 'lucide-react';

const HealthScoreCard = ({ overallScore = 84, breakdown = [] }) => {
  // Determine color theme based on score
  const getScoreTheme = (score) => {
    if (score >= 85) return { stroke: 'stroke-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50 text-emerald-800 border-emerald-100', rating: 'Strong' };
    if (score >= 70) return { stroke: 'stroke-amber-500', text: 'text-amber-600', bg: 'bg-amber-50 text-amber-800 border-amber-100', rating: 'Needs Attention' };
    return { stroke: 'stroke-rose-500', text: 'text-rose-600', bg: 'bg-rose-50 text-rose-800 border-rose-100', rating: 'Critical' };
  };

  const theme = getScoreTheme(overallScore);

  // SVG parameters for radial circle
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallScore / 100) * circumference;

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-slate-700" />
          <h3 className="text-sm font-bold text-slate-800">Business Health Diagnosis</h3>
        </div>
        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${theme.bg}`}>
          {theme.rating}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
        {/* SVG Radial Gauge */}
        <div className="relative flex items-center justify-center w-28 h-28">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background track */}
            <circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-slate-100"
              strokeWidth="10"
              fill="transparent"
            />
            {/* Health Score filled segment */}
            <circle
              cx="56"
              cy="56"
              r={radius}
              className={`transition-all duration-1000 ease-out ${theme.stroke}`}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          {/* Inner Text */}
          <div className="absolute text-center">
            <span className="text-3xl font-extrabold text-slate-900">{overallScore}</span>
            <span className="text-xs text-slate-400 block font-medium">Out of 100</span>
          </div>
        </div>

        {/* Detailed Indices list */}
        <div className="flex-1 space-y-2.5 w-full">
          {breakdown.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600">{item.name}</span>
                <span className={`${item.score >= 85 ? 'text-emerald-600' : item.score >= 70 ? 'text-amber-600' : 'text-rose-600'}`}>
                  {item.score}%
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    item.score >= 85 ? 'bg-emerald-500' :
                    item.score >= 70 ? 'bg-amber-500' :
                    'bg-rose-500'
                  }`}
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HealthScoreCard;
