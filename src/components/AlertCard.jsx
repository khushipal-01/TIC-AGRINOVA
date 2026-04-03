import React from 'react';
import { AlertTriangle, Info, BellRing, CloudRain } from 'lucide-react';

const AlertCard = ({ title, description, priority = 'normal', type = 'info', date }) => {
  const getIcon = () => {
    switch(type) {
      case 'weather': return <CloudRain className="text-blue-500" size={24} />;
      case 'scheme': return <Info className="text-green-600" size={24} />;
      case 'market': return <BellRing className="text-orange-500" size={24} />;
      case 'urgent': return <AlertTriangle className="text-red-500" size={24} />;
      default: return <Info className="text-[#1A6B3C]" size={24} />;
    }
  };

  const borderColors = {
    normal: 'border-[#1A6B3C]/20',
    high: 'border-red-500/50',
    medium: 'border-orange-500/50'
  };

  const bgColors = {
    normal: 'bg-[#EEF4E8]',
    high: 'bg-red-50',
    medium: 'bg-orange-50'
  };

  return (
    <div className={`p-4 rounded-xl border ${borderColors[priority] || borderColors.normal} ${bgColors[priority] || bgColors.normal} shadow-sm mb-3 flex gap-4 items-start relative overflow-hidden`}>
      <div className="bg-white p-2 rounded-lg shadow-sm z-10">
        {getIcon()}
      </div>
      <div className="flex-1 z-10">
        {title && <h3 className="font-bold text-[#1C2B1A] mb-1">{title}</h3>}
        <p className="text-sm text-gray-700 leading-snug">{description}</p>
        
        {date && (
          <span className="text-xs font-medium text-gray-500 mt-2 inline-block">
            {date}
          </span>
        )}
      </div>
      
      {priority === 'high' && (
        <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/10 rounded-bl-full -mr-4 -mt-4 flex items-center justify-center pointer-events-none">
          <AlertTriangle className="text-red-500 opacity-20 transform translate-x-2 -translate-y-2" size={40} />
        </div>
      )}
    </div>
  );
};

export default AlertCard;
