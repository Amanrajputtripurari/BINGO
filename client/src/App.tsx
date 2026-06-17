import { EmojiReactionOverlay } from '@/components/EmojiReactionOverlay';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/ui/toaster';
import { GameProvider, useGameContext } from '@/contexts/GameProvider';
import { GamePage } from '@/pages/GamePage';
import { HomePage } from '@/pages/HomePage';
import { JoinPage } from '@/pages/JoinPage';
import { RoomPage } from '@/pages/RoomPage';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-amber-50 via-50% to-sky-100 transition-colors duration-300 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-20 top-10 h-64 w-64 rounded-full bg-pink-300/30 blur-3xl dark:bg-pink-500/10" />
        <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-yellow-300/40 blur-3xl dark:bg-violet-500/10" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/10" />
        <div className="absolute bottom-20 right-20 h-48 w-48 rounded-full bg-lime-300/30 blur-3xl dark:bg-emerald-500/10" />
      </div>
      <div className="fixed right-4 top-4 z-[60]">
        <ThemeToggle />
      </div>
      <main className="relative">{children}</main>
    </div>
  );
}

function EmojiLayer() {
  const { emojiReactions, dismissEmojiReaction } = useGameContext();
  return <EmojiReactionOverlay reactions={emojiReactions} onDismiss={dismissEmojiReaction} />;
}

export default function App() {
  return (
    <GameProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/join/:roomCode" element={<JoinPage />} />
            <Route path="/room/:roomCode" element={<RoomPage />} />
            <Route path="/game/:roomCode" element={<GamePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
      <EmojiLayer />
      <Toaster />
    </GameProvider>
  );
}
