import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const KPICard = ({ title, value, change, duration = 'from last month', trend, icon: Icon, color = 'blue' }) => {
  const isUp = trend === 'up';
  const isDown = trend === 'down';
  const isNeutral = trend === 'neutral';

  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    yellow: 'bg-amber-50 text-amber-600',
    red: 'bg-rose-50 text-rose-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between hover:shadow-md transition-shadow duration-200">
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        
        {change && (
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
              isUp ? 'bg-emerald-50 text-emerald-700' :
              isDown ? 'bg-rose-50 text-rose-700' :
              'bg-slate-100 text-slate-700'
            }`}>
              {isUp && <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />}
              {isDown && <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
              {isNeutral && <Minus className="w-3.5 h-3.5 mr-0.5" />}
              {change}
            </span>
            <span className="text-xs text-slate-400">{duration}</span>
          </div>
        )}
      </div>

      {Icon && (
        <div className={`p-2.5 rounded-lg ${colorStyles[color] || colorStyles.blue}`}>
          <Icon className="w-5.5 h-5.5" />
        </div>
      )}
    </div>
  );
};

export default KPICard;
