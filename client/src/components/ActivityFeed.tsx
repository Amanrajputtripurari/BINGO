import { ScrollArea } from '@/components/ui/scroll-area';
import type { ActivityEntry } from '@/types';

interface ActivityFeedProps {
  activities: ActivityEntry[];
}

const typeColors: Record<ActivityEntry['type'], string> = {
  join: 'text-sky-600 font-medium dark:text-sky-300',
  leave: 'text-slate-500 dark:text-slate-400',
  select: 'text-purple-600 font-semibold dark:text-purple-300',
  line: 'text-amber-600 font-semibold dark:text-amber-300',
  win: 'text-green-600 font-bold dark:text-green-300',
  timeout: 'text-red-500 font-medium dark:text-red-300',
  start: 'text-pink-600 font-bold dark:text-pink-300',
  end: 'text-fuchsia-600 font-bold dark:text-fuchsia-300',
};

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div className="rounded-3xl border-2 border-purple-100 bg-white p-4 shadow-md shadow-purple-100 dark:border-purple-500/30 dark:bg-slate-900/90 dark:shadow-black/30">
      <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-purple-600 dark:text-purple-300">Activity</h3>
      <ScrollArea className="h-40">
        <ul className="space-y-2">
          {activities.map((entry) => (
            <li key={entry.id} className="text-sm">
              <span className={typeColors[entry.type]}>{entry.message}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
