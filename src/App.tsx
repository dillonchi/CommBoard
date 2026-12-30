import { useEffect, useRef, useState } from 'react';
import type { Board, Card } from '@/lib/types';
import { loadInitialBoard } from '@/lib/board';
import { saveToLocalStorage, buildShareURL, type AppMode } from '@/lib/share';
import { initAnalytics, trackEvent } from '@/lib/analytics';
import { Toolbar } from '@/components/board/Toolbar';
import { EditorPanel } from '@/components/board/EditorPanel';
import { BoardCanvas } from '@/components/board/BoardCanvas';
import { SaveBanner } from '@/components/board/SaveBanner';

const DEFAULT_BANNER = 'Nothing here is saved on a server. Bookmark this page or copy the link to keep your changes.';

// Runs once per page load (module init, not per-render) so the privacy-
// sensitive hash-clearing side effect in loadInitialBoard() only fires once.
const initialLoad = loadInitialBoard();

export default function App() {
  const [board, setBoard] = useState<Board>(initialLoad.board);
  const [mode, setMode] = useState<AppMode>(initialLoad.mode ?? 'edit');
  const [showShareQR, setShowShareQR] = useState(false);
  const [bannerMsg, setBannerMsg] = useState(DEFAULT_BANNER);
  const [bannerTone, setBannerTone] = useState<'default' | 'success'>('default');
  const flashTimer = useRef<number | null>(null);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    saveToLocalStorage(board);
  }, [board]);

  function toggleMode() {
    trackEvent(mode === 'edit' ? 'use_mode_entered' : 'use_mode_exited');
    setMode((m) => (m === 'edit' ? 'use' : 'edit'));
  }

  function speakCard(card: Card) {
    if (!('speechSynthesis' in window)) return; // no built-in TTS in this browser — fails silently, card still just doesn't speak
    const lang = board.languages?.[0];
    const text = lang ? card.text?.[lang] : undefined;
    if (!text) return;
    try {
      window.speechSynthesis.cancel(); // don't let taps queue up and talk over each other
      const utterance = new SpeechSynthesisUtterance(text);
      if (lang) utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      // Some browsers/devices have the API but no voices installed, or
      // throw in odd ways — a card that doesn't speak shouldn't also crash
      // the board the person is relying on.
      console.warn('commboard: text-to-speech failed', e);
    }
  }

  async function handleShare() {
    trackEvent('share_clicked');
    const url = buildShareURL(board, mode);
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
      {mode === 'edit' && <SaveBanner message={bannerMsg} tone={bannerTone} />}
      <Toolbar
        board={board}
        setBoard={setBoard}
        onShare={handleShare}
        mode={mode}
        onToggleMode={toggleMode}
        showShareQR={showShareQR}
        onToggleShareQR={() => setShowShareQR((v) => !v)}
      />
      {mode === 'use' ? (
        <div className="flex-1 flex justify-center overflow-auto p-4 min-w-0">
          <BoardCanvas board={board} speakable onSpeakCard={speakCard} />
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-4 p-4 items-start min-w-0">
          <div className="no-print rounded-lg border bg-white p-3.5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-120px)] overflow-y-auto min-w-0">
            <EditorPanel board={board} setBoard={setBoard} />
          </div>
          <div className="flex justify-center overflow-x-auto min-w-0 max-w-full">
            <BoardCanvas board={board} showShareQR={showShareQR} />
          </div>
        </div>
      )}
    </div>
  );
}
