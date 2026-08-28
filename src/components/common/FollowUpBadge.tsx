import React from 'react';
import { Clock, AlertTriangle, Calendar, Flame, CheckCircle2 } from 'lucide-react';
import { getFollowUpStatus } from '../../utils/formatters';

interface FollowUpBadgeProps {
  dateString?: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const FollowUpBadge: React.FC<FollowUpBadgeProps> = ({
  dateString,
  size = 'md',
  showIcon = true,
  className = '',
}) => {
  const followUp = getFollowUpStatus(dateString);

  if (followUp.status === 'none') {
    return (
      <span className="text-[11px] text-slate-400 italic">
        No date set
      </span>
    );
  }

  const sizeClasses = {
    sm: 'text-[10px] px-1.5 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2 font-bold',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full font-bold border ${followUp.badgeBg} ${followUp.badgeText} ${followUp.badgeBorder} ${sizeClasses} ${className} ${
        followUp.isUrgent ? 'animate-pulse ring-2 ring-rose-300/40' : ''
      }`}
    >
      {showIcon && (
        <>
          {followUp.status === 'overdue' && <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
          {followUp.status === 'today' && <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
          {followUp.status === 'tomorrow' && <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
          {followUp.status === 'upcoming' && <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
        </>
      )}
      <span className="whitespace-nowrap">{followUp.label}</span>
    </span>
  );
};
