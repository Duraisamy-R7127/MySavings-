import React from 'react';

export function CardSkeleton({ className = 'h-32' }) {
  return <div className={`rounded-2xl skeleton-shimmer border border-white/[0.06] ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <CardSkeleton className="h-44" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <CardSkeleton className="h-28" />
        <CardSkeleton className="h-28" />
        <CardSkeleton className="h-28" />
        <CardSkeleton className="h-28" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <CardSkeleton className="h-72" />
        <CardSkeleton className="h-72" />
      </div>
    </div>
  );
}
