import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeProvider';
import { Monitor, Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('system');
    else setTheme('light');
  };

  const Icon = theme === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;
  const label =
    theme === 'system' ? 'System theme' : resolvedTheme === 'dark' ? 'Dark mode' : 'Light mode';

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={cycleTheme}
      aria-label={`${label}. Click to change theme.`}
      title={label}
      className="border-slate-200 bg-white/90 shadow-md backdrop-blur-sm dark:border-slate-600 dark:bg-slate-800/90 dark:text-slate-100"
    >
      <Icon className="h-4 w-4" />
    </Button>
  );
}
