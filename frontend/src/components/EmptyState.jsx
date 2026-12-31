import React from 'react';
import { Landmark } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Landmark,
  title = 'No records found',
  description = 'Add your manual INR deposits to view real-time analytics.',
  action,
}) {
  return (
    <div className="fintech-card rounded-2xl p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-xl bg-[#202B3B] border border-white/[0.08] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-[#5278F5]" />
      </div>
      <h3 className="font-heading text-base font-bold text-[#F5F7FB]">{title}</h3>
      <p className="text-xs text-[#A6B0C0] max-w-md mt-1.5 leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
