import type { UIMessage } from 'ai';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/cn';
import { ToolCallIndicator } from './tool-call-indicator';

export const MessageBubble = ({ message }: { message: UIMessage }) => {
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-lg px-4 py-3 text-sm',
          isUser ? 'bg-accent text-background' : 'border-border bg-surface text-foreground border',
        )}
        role="article"
      >
        {message.parts.map((part, i) => {
          if (part.type === 'text') {
            return (
              <div key={i} className={cn('markdown-body', isUser && 'whitespace-pre-wrap')}>
                {isUser ? (
                  part.text
                ) : (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{part.text}</ReactMarkdown>
                )}
              </div>
            );
          }
          if (part.type === 'file') {
            return (
              <div
                key={i}
                className="text-muted mt-1 inline-block rounded bg-black/20 px-2 py-0.5 text-xs"
              >
                📎 {part.filename ?? 'attachment'}
              </div>
            );
          }
          if (part.type.startsWith('tool-')) {
            const toolPart = part as { type: string; state: string; toolName?: string };
            const toolName = toolPart.toolName ?? part.type.replace(/^tool-/, '');
            return <ToolCallIndicator key={i} toolName={toolName} state={toolPart.state} />;
          }
          return null;
        })}
      </div>
    </div>
  );
};
