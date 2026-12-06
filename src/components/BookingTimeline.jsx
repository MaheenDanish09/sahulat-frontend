import { CheckCircle2, Circle, Clock, XCircle } from 'lucide-react';

const LIFECYCLE_STEPS = [
  'Requested',
  'Accepted',
  'On the way',
  'In Progress',
  'Completed',
];

export default function BookingTimeline({ status, statusHistory = [] }) {
  const isCancelled = status === 'Cancelled';
  const currentIndex = LIFECYCLE_STEPS.indexOf(status);

  return (
    <div className="space-y-4">
      {/* Stepper */}
      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-[520px] items-center justify-between gap-2">
          {LIFECYCLE_STEPS.map((step, idx) => {
            const reached = !isCancelled && idx <= currentIndex;
            const isCurrent = !isCancelled && idx === currentIndex;
            return (
              <div key={step} className="flex flex-1 items-center">
                <div className="flex items-center gap-2">
                  {reached ? (
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        isCurrent ? 'text-stone-900' : 'text-stone-900'
                      }`}
                    />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-stone-300" />
                  )}
                  <span
                    className={`text-xs whitespace-nowrap ${
                      isCurrent
                        ? 'font-semibold text-stone-900'
                        : reached
                        ? 'font-medium text-stone-700'
                        : 'text-stone-400'
                    }`}
                  >
                    {step}
                  </span>
                </div>
                {idx < LIFECYCLE_STEPS.length - 1 && (
                  <div
                    className={`mx-3 h-px flex-1 ${
                      !isCancelled && idx < currentIndex
                        ? 'bg-mauve-400'
                        : 'bg-stone-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {isCancelled && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>This booking was cancelled and is now in a locked terminal state.</span>
        </div>
      )}

      {/* Immutable Audit History Log */}
      {statusHistory.length > 0 && (
        <div className="border-t border-stone-200 pt-3">
          <p className="text-xs font-semibold text-stone-700 mb-2">
            Immutable Status History Log
          </p>
          <div className="space-y-2">
            {statusHistory.map((entry, idx) => (
              <div
                key={`${entry.status}-${idx}`}
                className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 text-stone-700">
                  <Clock className="h-3 w-3 text-stone-400 shrink-0" />
                  <span className="font-semibold text-stone-900">{entry.status}</span>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <span>{entry.note}</span>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <span className="text-stone-500">
                    {entry.changedByName} ({entry.changedByRole})
                  </span>
                </div>
                <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                  {new Date(entry.timestamp).toLocaleString('en-PK', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
