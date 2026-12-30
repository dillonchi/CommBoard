import { useEffect, useRef, useState } from 'react';
import type { Board } from '@/lib/types';
import { loadInitialBoard } from '@/lib/board';
import { saveToLocalStorage, buildShareURL } from '@/lib/share';
import { initAnalytics, trackEvent } from '@/lib/analytics';
import { Toolbar } from '@/components/board/Toolbar';
import { EditorPanel } from '@/components/board/EditorPanel';
import { BoardCanvas } from '@/components/board/BoardCanvas';
import { SaveBanner } from '@/components/board/SaveBanner';

const DEFAULT_BANNER = 'Nothing here is saved on a server. Bookmark this page or copy the link to keep your changes.';

export default function App() {
  const [board, setBoard] = useState<Board>(() => loadInitialBoard());
  const [bannerMsg, setBannerMsg] = useState(DEFAULT_BANNER);
  const [bannerTone, setBannerTone] = useState<'default' | 'success'>('default');
  const flashTimer = useRef<number | null>(null);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    saveToLocalStorage(board);
  }, [board]);

  async function handleShare() {
    trackEvent('share_clicked');
    const url = buildShareURL(board);
    window.history.replaceState(null, '', url);
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      window.prompt('Copy this link to save/share your board:', url);
    }
    if (copied) {
      setBannerMsg('Link copied! Bookmark it or send it to keep this board — nothing is saved on a server.');
      setBannerTone('success');
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => {
        setBannerMsg(DEFAULT_BANNER);
        setBannerTone('default');
      }, 3500);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#eef0f3]">
      <SaveBanner message={bannerMsg} tone={bannerTone} />
      <Toolbar board={board} setBoard={setBoard} onShare={handleShare} />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-4 p-4 items-start min-w-0">
        <div className="no-print rounded-lg border bg-white p-3.5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-120px)] overflow-y-auto min-w-0">
          <EditorPanel board={board} setBoard={setBoard} />
        </div>
        <div className="flex justify-center overflow-x-auto min-w-0 max-w-full">
          <BoardCanvas board={board} />
        </div>
      </div>
    </div>
  );
}
