import { QUICK_REPLIES } from '@/lib/constants';

interface Reply {
  text: string;
  tags: string[];
}

interface QuickRepliesProps {
  onSelect: (text: string, tags: string[]) => void;
  disabled: boolean;
  replies?: Reply[];
  variant?: 'default' | 'help-type';
}

export function QuickReplies({ onSelect, disabled, replies, variant = 'default' }: QuickRepliesProps) {
  const items = replies ?? QUICK_REPLIES;
  
  const baseClasses = "px-3 py-1.5 rounded-full cursor-pointer text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed max-md:px-2.5 max-md:py-1 max-md:text-xs";
  const variantClasses = variant === 'help-type'
    ? "bg-primary/10 border border-primary/30 text-primary hover:bg-primary hover:text-white"
    : "bg-white border border-secondary text-secondary hover:bg-secondary hover:text-white";
  
  return (
    <div data-ev-id="ev_725533c261" className="px-4 py-2 flex gap-2 flex-wrap justify-center max-md:px-1.5 max-md:py-1.5 max-md:gap-1.5">
      {items.map((reply) =>
      <button data-ev-id="ev_644233e452"
      key={reply.text}
      onClick={() => onSelect(reply.text, reply.tags)}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses}`}>
          {reply.text}
        </button>
      )}
    </div>);
}