import { useEffect, useRef, useState } from 'react';
import type { Board } from '@/lib/types';
import { PRESETS } from '@/lib/presets';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Printer, Share2, Save, Download, FilePlus2, QrCode, Volume2, Pencil, Minus, Plus,
  Loader2, ChevronUp, TriangleAlert,
} from 'lucide-react';
import { freshFromPreset } from '@/lib/board';
import { trackEvent } from '@/lib/analytics';
import { SIZE_SCALE_MIN, SIZE_SCALE_MAX, SIZE_SCALE_STEP, clampSizeScale } from '@/lib/paper';
import { langDisplayName } from '@/lib/languageNames';
import { cn } from '@/lib/utils';
import { BackupModal } from './BackupModal';

export type EditorMode = 'simple' | 'advanced';

export function Toolbar({
  board,
  setBoard,
  onShare,
  mode,
  onToggleMode,
  showShareQR,
  onToggleShareQR,
  editorMode,
  onEditorModeChange,
  onHideToolbar,
  onSavePdf,
  exportingPdf,
  onPrint,
  speakLang,
  onSpeakLangChange,
  hasVoiceFor,
}: {
  board: Board;
  setBoard: (b: Board) => void;
  onShare: () => void;
  mode: 'edit' | 'use';
  onToggleMode: () => void;
  showShareQR: boolean;
  onToggleShareQR: () => void;
  editorMode: EditorMode;
  onEditorModeChange: (m: EditorMode) => void;
  onHideToolbar: () => void;
  onSavePdf: () => void;
  exportingPdf: boolean;
  onPrint: () => void;
  speakLang: string;
  onSpeakLangChange: (lang: string) => void;
  hasVoiceFor: (lang: string) => Promise<boolean>;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const sizeScale = board.sizeScale ?? 1;
  const [voiceMissing, setVoiceMissing] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    hasVoiceFor(speakLang).then((ok) => {
      if (!cancelled) setVoiceMissing(!ok);
    });
    return () => {
      cancelled = true;
    };
  }, [speakLang, hasVoiceFor]);

  function adjustSize(delta: number) {
    const next = clampSizeScale(sizeScale + delta);
    if (next === sizeScale) return;
    trackEvent('size_scale_changed', { scale: next });
    setBoard({ ...board, sizeScale: next });
  }

  function loadPreset(id: string) {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    if (!confirm(`Replace the current board with "${preset.name}"? This can't be undone (but an old share link, if you saved one, still works).`)) {
      return;
    }
    trackEvent('preset_loaded', { preset: id });
    setBoard(freshFromPreset(preset));
  }

  function saveBackup() {
    trackEvent('export_json_clicked');
    const blob = new Blob([JSON.stringify(board, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'commboard-backup.json';
    a.click();
  }

  function importJSON(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.zones)) throw new Error('not a board file');
        trackEvent('import_json_clicked');
        setBoard(parsed);
      } catch {
        alert("That doesn't look like a commboard JSON file.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2 border-b bg-white px-4 py-2.5">
      <div className="font-extrabold text-lg mr-2">🗣️ commboard</div>

      {mode === 'edit' && (
        <>
          <Select onValueChange={loadPreset}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Load a template…" />
            </SelectTrigger>
            <SelectContent>
              {PRESETS.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center rounded-md border p-0.5" title="Simple: edit cards right on the board. Advanced: adds the full sidebar (zone colors, zone management, languages).">
            {(['simple', 'advanced'] as const).map((m) => (
              <button
                key={m}
                className={cn(
                  'px-2.5 py-1 rounded text-xs font-semibold capitalize transition-colors',
                  editorMode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent',
                )}
                onClick={() => onEditorModeChange(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="flex-1" />

      {mode === 'use' && board.languages.length > 1 && (
        <div className="flex items-center gap-1" title="Which configured language this board speaks aloud">
          <Volume2 className="h-3.5 w-3.5 text-muted-foreground" />
          <Select value={speakLang} onValueChange={onSpeakLangChange}>
            <SelectTrigger className="w-[160px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {board.languages.map((l) => (
                <SelectItem key={l} value={l}>
                  {langDisplayName(board, l)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {voiceMissing && (
            <span title={`This device doesn't seem to have a voice installed for ${langDisplayName(board, speakLang)} — try a different language above.`}>
              <TriangleAlert className="h-3.5 w-3.5 text-amber-600" />
            </span>
          )}
        </div>
      )}

      <div className="flex items-center gap-0.5 rounded-md border px-1" title="Make the board's text and icons bigger or smaller">
        <Button
          variant="ghost"
          size="sm"
          className="px-1.5"
          onClick={() => adjustSize(-SIZE_SCALE_STEP)}
          disabled={sizeScale <= SIZE_SCALE_MIN}
          aria-label="Smaller text and icons"
        >
          <Minus />
        </Button>
        <span className="w-10 text-center text-xs font-semibold tabular-nums text-gray-600">
          {Math.round(sizeScale * 100)}%
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="px-1.5"
          onClick={() => adjustSize(SIZE_SCALE_STEP)}
          disabled={sizeScale >= SIZE_SCALE_MAX}
          aria-label="Bigger text and icons"
        >
          <Plus />
        </Button>
      </div>

      <Button
        variant={mode === 'use' ? 'default' : 'outline'}
        size="sm"
        onClick={onToggleMode}
        title={mode === 'use' ? 'Switch back to editing' : 'Switch to a simple tap-to-hear view for the board user'}
      >
        {mode === 'use' ? <Pencil /> : <Volume2 />}
        {mode === 'use' ? 'Edit this board' : 'Use this board'}
      </Button>

      {mode === 'edit' && (
        <>
          <Button
            variant={showShareQR ? 'default' : 'outline'}
            size="sm"
            onClick={onToggleShareQR}
            title="Show a QR code (and the link) on the printed board, so it can be scanned open as a live, speakable page"
          >
            <QrCode /> QR + link
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (!confirm('Start a new blank board? This replaces what you see now.')) return;
              setBoard(freshFromPreset(PRESETS.find((p) => p.id === 'blank')!));
            }}
          >
            <FilePlus2 /> New blank
          </Button>
          <Button variant="outline" size="sm" onClick={() => setBackupModalOpen(true)}>
            <Save /> Backup
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJSON(f);
              e.target.value = '';
            }}
          />
          <BackupModal
            open={backupModalOpen}
            onOpenChange={setBackupModalOpen}
            onSaveBackup={saveBackup}
            onImportBackup={() => fileInput.current?.click()}
          />
          <Button
            variant="outline"
            size="sm"
            className="px-2"
            onClick={onPrint}
            title={'Open your browser\'s own print dialog (for sending to a physical printer). For a PDF file, use "Save PDF" instead — it needs no dialog settings.'}
          >
            <Printer />
          </Button>
          <Button size="sm" onClick={onSavePdf} disabled={exportingPdf} title="Generates the PDF directly — no print-dialog settings to get right">
            {exportingPdf ? <Loader2 className="animate-spin" /> : <Download />}
            {exportingPdf ? 'Saving…' : 'Save PDF'}
          </Button>
          <Button size="sm" onClick={onShare}>
            <Share2 /> Share link
          </Button>
        </>
      )}

      <Button variant="ghost" size="sm" className="px-1.5 text-muted-foreground" onClick={onHideToolbar} title="Hide this toolbar">
        <ChevronUp />
      </Button>
    </div>
  );
}
