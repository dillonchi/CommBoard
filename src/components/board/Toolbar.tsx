import { useRef } from 'react';
import type { Board } from '@/lib/types';
import { PRESETS } from '@/lib/presets';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Printer, Share2, Download, Upload, FilePlus2, QrCode, Volume2, Pencil, Minus, Plus } from 'lucide-react';
import { freshFromPreset } from '@/lib/board';
import { trackEvent } from '@/lib/analytics';
import { SIZE_SCALE_MIN, SIZE_SCALE_MAX, SIZE_SCALE_STEP, clampSizeScale } from '@/lib/paper';

export function Toolbar({
  board,
  setBoard,
  onShare,
  mode,
  onToggleMode,
  showShareQR,
  onToggleShareQR,
}: {
  board: Board;
  setBoard: (b: Board) => void;
  onShare: () => void;
  mode: 'edit' | 'use';
  onToggleMode: () => void;
  showShareQR: boolean;
  onToggleShareQR: () => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const sizeScale = board.sizeScale ?? 1;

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

  function exportJSON() {
    trackEvent('export_json_clicked');
    const blob = new Blob([JSON.stringify(board, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'commboard.json';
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
      )}

      <div className="flex-1" />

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
          <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
            <Upload /> Import JSON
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
          <Button variant="outline" size="sm" onClick={exportJSON}>
            <Download /> Export JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              trackEvent('print_clicked');
              window.print();
            }}
          >
            <Printer /> Print / Save PDF
          </Button>
          <Button size="sm" onClick={onShare}>
            <Share2 /> Share link
          </Button>
        </>
      )}
    </div>
  );
}
