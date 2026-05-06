import { CheckCircle2, HelpCircle, Loader2, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/cn';

const LABELS: Record<string, { icon: typeof CheckCircle2; text: string }> = {
  logEvidence: { icon: CheckCircle2, text: 'Logging evidence' },
  requestClarification: { icon: HelpCircle, text: 'Asking for clarification' },
  getProgressSummary: { icon: BarChart3, text: 'Summarizing your progress' },
};

const STATUS_TEXT: Record<string, string> = {
  'input-streaming': 'preparing…',
  'input-available': 'running…',
  'output-available': 'done',
  'output-error': 'failed',
};

export const ToolCallIndicator = ({ toolName, state }: { toolName: string; state: string }) => {
  const meta = LABELS[toolName] ?? { icon: Loader2, text: toolName };
  const Icon = meta.icon;
  const isDone = state === 'output-available';
  const isError = state === 'output-error';

  return (
    <div
      className={cn(
        'border-border bg-surface-2 my-2 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs',
        isError && 'border-red-500/30 text-red-300',
      )}
      role="status"
    >
      <Icon size={14} className={cn(!isDone && !isError && 'animate-pulse')} aria-hidden="true" />
      <span>
        {meta.text} <span className="text-muted">— {STATUS_TEXT[state] ?? state}</span>
      </span>
    </div>
  );
};
