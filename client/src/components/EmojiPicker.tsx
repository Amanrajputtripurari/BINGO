import { Button } from '@/components/ui/button';
import { QUICK_EMOJI_LABELS, QUICK_EMOJIS, type QuickEmojiName } from '@/utils/emoji';
import { cn } from '@/utils/cn';
import { Smile } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface EmojiPickerProps {
  onSend: (emoji: QuickEmojiName) => Promise<void>;
  disabled?: boolean;
}

const PANEL_WIDTH = 256;
const VIEWPORT_GAP = 12;

interface PanelPosition {
  top: number;
  left: number;
  placement: 'top' | 'bottom';
}

function computePanelPosition(
  trigger: DOMRect,
  panelHeight: number,
): PanelPosition {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const spaceBelow = viewportHeight - trigger.bottom;
  const spaceAbove = trigger.top;
  const placement =
    spaceBelow >= panelHeight + VIEWPORT_GAP || spaceBelow >= spaceAbove ? 'bottom' : 'top';

  let top =
    placement === 'bottom'
      ? trigger.bottom + VIEWPORT_GAP
      : trigger.top - panelHeight - VIEWPORT_GAP;

  let left = trigger.left;

  if (left + PANEL_WIDTH > viewportWidth - VIEWPORT_GAP) {
    left = viewportWidth - PANEL_WIDTH - VIEWPORT_GAP;
  }
  if (left < VIEWPORT_GAP) {
    left = VIEWPORT_GAP;
  }

  if (top < VIEWPORT_GAP) {
    top = VIEWPORT_GAP;
  }
  if (top + panelHeight > viewportHeight - VIEWPORT_GAP) {
    top = Math.max(VIEWPORT_GAP, viewportHeight - panelHeight - VIEWPORT_GAP);
  }

  return { top, left, placement };
}

export function EmojiPicker({ onSend, disabled }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState<QuickEmojiName | null>(null);
  const [panelPosition, setPanelPosition] = useState<PanelPosition | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const updatePanelPosition = () => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    setPanelPosition(computePanelPosition(trigger.getBoundingClientRect(), panel.offsetHeight));
  };

  useLayoutEffect(() => {
    if (!open) {
      setPanelPosition(null);
      return;
    }

    updatePanelPosition();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const handleReposition = () => updatePanelPosition();
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSend = async (emoji: QuickEmojiName) => {
    setSending(emoji);
    try {
      await onSend(emoji);
      setOpen(false);
    } finally {
      setSending(null);
    }
  };

  const panel = open ? (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Animated emoji reactions"
      className={cn(
        'fixed z-[100] w-64 rounded-2xl border-2 border-pink-200 bg-white p-3 shadow-xl shadow-pink-100 dark:border-pink-500/40 dark:bg-slate-900 dark:shadow-black/40',
        panelPosition ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
      style={
        panelPosition
          ? { top: panelPosition.top, left: panelPosition.left, width: PANEL_WIDTH }
          : { top: -9999, left: -9999, width: PANEL_WIDTH }
      }
    >
      <p className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-pink-500 dark:text-pink-300">
        Animated Reactions
      </p>
      <div className="grid grid-cols-4 gap-2">
        {QUICK_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            disabled={disabled || sending !== null}
            onClick={() => void handleSend(emoji)}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-pink-100 bg-pink-50 text-2xl transition hover:scale-105 hover:border-pink-300 hover:bg-pink-100 disabled:opacity-50 dark:border-pink-500/30 dark:bg-pink-950/40 dark:hover:border-pink-400 dark:hover:bg-pink-900/50"
            aria-label={`Send ${emoji}`}
            title={emoji}
          >
            {QUICK_EMOJI_LABELS[emoji]}
          </button>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <div ref={triggerRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="border-pink-200 bg-white/90 font-semibold text-pink-600 hover:bg-pink-50 dark:border-pink-500/50 dark:bg-slate-800/90 dark:text-pink-300 dark:hover:bg-slate-700"
      >
        <Smile className="h-4 w-4" />
        Send Emoji
      </Button>

      {panel && createPortal(panel, document.body)}
    </div>
  );
}
