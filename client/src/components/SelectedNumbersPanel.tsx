import { ScrollArea } from '@/components/ui/scroll-area';

interface SelectedNumbersPanelProps {
  numbers: number[];
}

const CHIP_COLORS = [
  'bg-rose-200 text-rose-800',
  'bg-sky-200 text-sky-800',
  'bg-lime-200 text-lime-900',
  'bg-amber-200 text-amber-900',
  'bg-fuchsia-200 text-fuchsia-800',
];

export function SelectedNumbersPanel({ numbers }: SelectedNumbersPanelProps) {
  return (
    <div className="rounded-3xl border-2 border-sky-100 bg-white p-4 shadow-md shadow-sky-100 dark:border-sky-500/30 dark:bg-slate-900/90 dark:shadow-black/30">
      <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-sky-600 dark:text-sky-300">Selected Numbers</h3>
      <ScrollArea className="h-40">
        {numbers.length === 0 ? (
          <p className="text-sm text-slate-400 dark:text-slate-500">No numbers selected yet</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {[...numbers].reverse().map((num, i) => (
              <span
                key={`${num}-${i}`}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm font-black shadow-sm ${CHIP_COLORS[i % CHIP_COLORS.length]}`}
              >
                {num}
              </span>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
