import React from 'react';

interface BadgeProps {
  status: string;
}

export const Badge: React.FC<BadgeProps> = ({ status }) => {
  const getColors = (val: string) => {
    switch (val) {
      case 'Created':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'Picked Up':
        return 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20';
      case 'In Transit':
        return 'bg-brand-green/10 text-brand-green border border-brand-green/20';
      case 'Warehouse Holding':
        return 'bg-brand-yellow/10 text-brand-yellow border border-brand-yellow/20';
      case 'Customs Processing':
        return 'bg-brand-indigo/10 text-brand-indigo border border-brand-indigo/20';
      case 'Customs Cleared':
        return 'bg-brand-green/20 text-brand-green border border-brand-green/30';
      case 'Delivered':
        return 'bg-brand-muted/10 text-brand-muted border border-brand-muted/20';
      case 'Delayed':
        return 'bg-brand-red/10 text-brand-red border border-brand-red/20';
      default:
        return 'bg-brand-card text-brand-muted border border-brand-border';
    }
  };

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-sans font-bold uppercase ${getColors(status)}`}>
      {status}
    </span>
  );
};
export default Badge;
