import { useEffect, useRef, useState } from 'react';
import type { Board, Card } from '@/lib/types';
import { loadInitialBoard } from '@/lib/board';
import { saveToLocalStorage, buildShareURL, type AppMode } from '@/lib/share';
import { initAnalytics, trackEvent } from '@/lib/analytics';
import { speak, hasVoiceFor } from '@/lib/tts';
import { exportBoardAsPdf } from '@/lib/exportPdf';
import { Toolbar, type EditorMode } from '@/components/board/Toolbar';
import { EditorPanel } from '@/components/board/EditorPanel';
import { BoardCanvas, type BoardCanvasHandle } from '@/components/board/BoardCanvas';
import { SaveBanner } from '@/components/board/SaveBanner';
import { SaveLinkModal } from '@/components/board/SaveLinkModal';
import { ChevronDown } from 'lucide-react';

const DEFAULT_BANNER =
  'Nothing here is saved on a server. Bookmark this page now — every change after that needs a fresh bookmark or link to stay saved.';

const EDITOR_MODE_KEY = 'commboard.editorMode.v1';

function loadEditorMode(): EditorMode {
  try {
    return localStorage.getItem(EDITOR_MODE_KEY) === 'simple' ? 'simple' : 'advanced';
  } catch {
    return 'advanced';
  }
}

// Runs once per page load (module init, not per-render) so the privacy-
// sensitive hash-clearing side effect in loadInitialBoard() only fires once.
const initialLoad = loadInitialBoard();

export default function App() {
  const [board, setBoard] = useState<Board>(initialLoad.board);
  const [mode, setMode] = useState<AppMode>(initialLoad.mode ?? 'edit');
  const [editorMode, setEditorMode] = useState<EditorMode>(loadEditorMode);
  const [toolbarHidden, setToolbarHidden] = useState(false);
  const [showShareQR, setShowShareQR] = useState(false);
  const [bannerMsg, setBannerMsg] = useState(DEFAULT_BANNER);
  const [bannerTone, setBannerTone] = useState<'default' | 'success'>('default');
  const [speakLang, setSpeakLang] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [saveModal, setSaveModal] = useState<{ open: boolean; reason: 'pdf' | 'print' }>({ open: false, reason: 'pdf' });
  const [saveModalCopied, setSaveModalCopied] = useState(false);
  const flashTimer = useRef<number | null>(null);
  const canvasRef = useRef<BoardCanvasHandle>(null);

  // Which configured language Use mode speaks — defaults to the board's
  // first language, but falls back if that language gets removed, and can
  // be switched by whoever's reading the board aloud (also doubles as a
  // workaround if one language's voice is missing on this device).
  const effectiveSpeakLang = speakLang && board.languages.includes(speakLang) ? speakLang : board.languages[0];

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    saveToLocalStorage(board);
  }, [board]);

  useEffect(() => {
    try {
      localStorage.setItem(EDITOR_MODE_KEY, editorMode);
    } catch {
      /* best-effort only */
    }
  }, [editorMode]);

  useEffect(() => {
    // window.print()'s dialog is entirely outside page JS's control, so
    // this is the only reliable signal that it closed (printed or
    // cancelled — browsers don't distinguish the two to JS either way).
    function onAfterPrint() {
      setSaveModal({ open: true, reason: 'print' });
    }
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  function toggleMode() {
    trackEvent(mode === 'edit' ? 'use_mode_entered' : 'use_mode_exited');
    setMode((m) => (m === 'edit' ? 'use' : 'edit'));
  }

  async function speakCard(card: Card) {
    const text = card.text?.[effectiveSpeakLang];
    if (!text) return;
    const result = await speak(text, effectiveSpeakLang);
    if (!result.ok) {
      // A card that doesn't speak shouldn't also crash the board the person
      // is relying on — just leave a trail for debugging.
      console.warn('commboard: text-to-speech failed —', result.reason);
    }
  }

  async function copyLink(): Promise<boolean> {
    const url = buildShareURL(board, mode);
    window.history.replaceState(null, '', url);
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      window.prompt('Copy this link to save/share your board:', url);
      return false;
    }
  }

  async function handleShare() {
    trackEvent('share_clicked');
    const copied = await copyLink();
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

  async function handleCopyFromSaveModal() {
    const copied = await copyLink();
    if (copied) {
      setSaveModalCopied(true);
      window.setTimeout(() => setSaveModalCopied(false), 2000);
    }
  }

  async function handleSavePdf() {
    trackEvent('pdf_export_clicked');
    setExportingPdf(true);
    try {
      // Drop any in-progress selection/hover highlighting before capturing,
      // so none of the editor-only chrome ends up baked into the PDF, and
      // give React two paints to actually clear it from the DOM first.
      canvasRef.current?.clearSelection();
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      await exportBoardAsPdf(board);
      setSaveModal({ open: true, reason: 'pdf' });
    } catch (e) {
      console.warn('commboard: PDF export failed', e);
      alert('Could not generate the PDF in this browser. The Print button (which uses your browser\'s own print dialog) is a fallback — look for "Save as PDF" in its destination list.');
    } finally {
      setExportingPdf(false);
    }
  }

  function handlePrint() {
    trackEvent('print_clicked');
    canvasRef.current?.clearSelection();
    window.print();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#eef0f3]">
      {mode === 'edit' && <SaveBanner message={bannerMsg} tone={bannerTone} />}
      {toolbarHidden ? (
        <button
          className="no-print self-center -mb-px mt-1 flex items-center gap-1 rounded-b-md border border-t-0 bg-white px-3 py-1 text-xs font-semibold text-muted-foreground shadow-sm hover:bg-accent"
          onClick={() => setToolbarHidden(false)}
        >
          <ChevronDown className="h-3.5 w-3.5" /> Show toolbar
        </button>
      ) : (
        <Toolbar
          board={board}
          setBoard={setBoard}
          onShare={handleShare}
          mode={mode}
          onToggleMode={toggleMode}
          showShareQR={showShareQR}
          onToggleShareQR={() => setShowShareQR((v) => !v)}
          editorMode={editorMode}
          onEditorModeChange={setEditorMode}
          onHideToolbar={() => setToolbarHidden(true)}
          onSavePdf={handleSavePdf}
          exportingPdf={exportingPdf}
          onPrint={handlePrint}
          speakLang={effectiveSpeakLang}
          onSpeakLangChange={setSpeakLang}
          hasVoiceFor={hasVoiceFor}
        />
      )}
      {mode === 'use' ? (
        <div className="flex-1 flex justify-center overflow-auto p-4 min-w-0">
          <BoardCanvas board={board} speakable onSpeakCard={speakCard} />
        </div>
      ) : editorMode === 'simple' ? (
        <div className="flex-1 flex justify-center overflow-x-auto p-4 min-w-0 max-w-full">
          <BoardCanvas ref={canvasRef} board={board} setBoard={setBoard} showShareQR={showShareQR} editable simple />
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-4 p-4 items-start min-w-0">
          <div className="no-print rounded-lg border bg-white p-3.5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-120px)] overflow-y-auto min-w-0">
            <EditorPanel board={board} setBoard={setBoard} />
          </div>
          <div className="flex justify-center overflow-x-auto min-w-0 max-w-full">
            <BoardCanvas ref={canvasRef} board={board} setBoard={setBoard} showShareQR={showShareQR} editable />
          </div>
        </div>
      )}
      <SaveLinkModal
        open={saveModal.open}
        onOpenChange={(open) => setSaveModal((s) => ({ ...s, open }))}
        reason={saveModal.reason}
        onCopyLink={handleCopyFromSaveModal}
        copied={saveModalCopied}
      />
    </div>
  );
}
