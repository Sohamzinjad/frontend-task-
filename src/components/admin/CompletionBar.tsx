import clsx from 'clsx';
import { useEffect, useState } from 'react';

interface CompletionBarProps {
  submitted: number;
  total: number;
  percent: number;
}

export function CompletionBar({ submitted, total, percent }: CompletionBarProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frameId);
  }, []);

  const clamped = Math.max(0, Math.min(100, percent));
  const widthPercent = mounted ? clamped : 0;

  return (
    <div className="w-full">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-400">Completion</span>
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {submitted} of {total}, {clamped}%
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${submitted} of ${total}, ${clamped}%`}
      >
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-500 ease-out',
            clamped === 100
              ? 'bg-emerald-500'
              : 'bg-brand-600 dark:bg-brand-500',
          )}
          style={{ width: `${widthPercent}%` }}
        />
      </div>
    </div>
  );
}
