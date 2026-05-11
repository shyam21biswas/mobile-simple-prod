import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface ErrorMessageProps {
  title?: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ErrorMessage({
  title = 'Something went wrong',
  description,
  actionLabel,
  onAction,
}: ErrorMessageProps) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900 shadow-soft">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-red-100 p-2 text-red-700">
          <AlertTriangle size={18} />
        </div>
        <div className="flex-1 space-y-3">
          <div>
            <p className="font-semibold">{title}</p>
            <p className="mt-1 text-sm text-red-800">{description}</p>
          </div>
          {actionLabel && onAction ? (
            <Button variant="secondary" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
