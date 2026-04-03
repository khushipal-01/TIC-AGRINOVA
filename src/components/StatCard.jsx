import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatCard = ({ title, value, subtext, trend, icon }) => {
  const isPositive = trend > 0;
  const isNegative = trend < 0;

  return (
    <div className="bg-[#F5F5EE] p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col h-full">
      <div className="flex justify-between items-start mb-3">
        <span className="text-sm font-semibold text-gray-600">{title}</span>
        {icon && <div className="text-[#1A6B3C] bg-white shadow-sm p-1.5 rounded-lg">{icon}</div>}
      </div>
      <div className="mt-auto">
        <h4 className="text-2xl font-bold text-[#1C2B1A] mb-1">{value}</h4>
        <div className="flex items-center gap-1.5">
          {trend !== undefined && (
            <span className={`flex items-center text-xs font-bold px-1.5 py-0.5 rounded-md ${isPositive ? 'bg-green-100 text-green-700' : isNegative ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
              {isPositive ? <ArrowUpRight size={12} className="mr-0.5" /> : isNegative ? <ArrowDownRight size={12} className="mr-0.5" /> : null}
              {Math.abs(trend)}
            </span>
          )}
          {subtext && <span className="text-xs font-medium text-gray-500">{subtext}</span>}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
