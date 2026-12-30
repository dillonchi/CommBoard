import type { Board } from '@/lib/types';
import { FULL_INCHES } from '@/lib/paper';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ZoneEditor } from './ZoneEditor';
import { useDragReorder } from '@/lib/useDragReorder';
import { nextId } from '@/lib/id';
import { freshZoneFromTemplate } from '@/lib/board';
import { ZONE_TEMPLATES } from '@/lib/presets';
import { LANG_SCALE_STEP, LANG_SCALE_MIN, LANG_SCALE_MAX, langScaleFor } from '@/lib/paper';
import { langDisplayName, LANG_NAMES } from '@/lib/languageNames';
import { X, Minus, Plus } from 'lucide-react';
import { useState } from 'react';

export function EditorPanel({ board, setBoard }: { board: Board; setBoard: (b: Board) => void }) {
  const langName = (code: string) => langDisplayName(board, code);

  function setLangScale(code: string, value: number) {
    const clamped = Math.min(LANG_SCALE_MAX, Math.max(LANG_SCALE_MIN, value));
    setBoard({ ...board, sizeScalePerLang: { ...board.sizeScalePerLang, [code]: clamped } });
  }

  const zoneDrag = useDragReorder(board.zones, (next) => setBoard({ ...board, zones: next }));

  function emptyLangMap() {
    return Object.fromEntries(board.languages.map((l) => [l, '']));
  }

  function updateZone(index: number, next: Board['zones'][number]) {
    const zones = board.zones.slice();
    zones[index] = next;
    setBoard({ ...board, zones });
  }
  function deleteZone(index: number) {
    if (!confirm('Delete this zone and its cards?')) return;
    setBoard({ ...board, zones: board.zones.filter((_, i) => i !== index) });
  }
  function moveZone(index: number, dir: -1 | 1) {
    const zones = board.zones.slice();
    const j = index + dir;
    [zones[index], zones[j]] = [zones[j], zones[index]];
    setBoard({ ...board, zones });
  }

  const [newLangCode, setNewLangCode] = useState('');
  const [newLangName, setNewLangName] = useState('');
  const [langPickerKey, setLangPickerKey] = useState(0);
  const [customLangOpen, setCustomLangOpen] = useState(false);
  const [insertZoneKey, setInsertZoneKey] = useState(0);

  const CUSTOM_LANG = '__custom__';
  const availableLangOptions = Object.entries(LANG_NAMES).filter(([code]) => !board.languages.includes(code));

  function addLanguageByCode(code: string, name?: string) {
    if (!code || board.languages.includes(code)) return;
    const languages = [...board.languages, code];
    const languageNames = { ...board.languageNames };
    if (name?.trim()) languageNames[code] = name.trim();
    setBoard({ ...board, languages, languageNames });
  }
  function onLangPick(value: string) {
    if (value === CUSTOM_LANG) {
      setCustomLangOpen(true);
      return;
    }
    addLanguageByCode(value, LANG_NAMES[value]);
    setLangPickerKey((k) => k + 1); // remount so the trigger shows the placeholder again
  }
  function addCustomLanguage() {
    const code = newLangCode.trim();
    if (!code) return;
    addLanguageByCode(code, newLangName);
    setNewLangCode('');
    setNewLangName('');
    setCustomLangOpen(false);
  }
  function removeLanguage(code: string) {
    if (board.languages.length <= 1) {
      alert('A board needs at least one language.');
      return;
    }
    setBoard({ ...board, languages: board.languages.filter((l) => l !== code) });
  }

  return (
    <div className="space-y-5">
      <section>
        <h3 className="text-sm font-semibold mb-1.5">Board title</h3>
        <div className="space-y-1.5">
          {board.languages.map((l) => (
            <Input
              key={l}
              placeholder={langName(l)}
              value={board.title?.[l] || ''}
              onChange={(e) => setBoard({ ...board, title: { ...board.title, [l]: e.target.value } })}
            />
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold mb-1.5">Paper</h3>
        <div className="flex gap-2">
          <Select value={board.paperSize} onValueChange={(v) => setBoard({ ...board, paperSize: v as Board['paperSize'] })}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(FULL_INCHES).map(([key, v]) => (
                <SelectItem key={key} value={key}>
                  {v.name} ({v.w}×{v.h}in)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={board.orientation} onValueChange={(v) => setBoard({ ...board, orientation: v as Board['orientation'] })}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="landscape">Landscape</SelectItem>
              <SelectItem value="portrait">Portrait</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold mb-1.5">Languages</h3>
        <div className="space-y-1.5 mb-2">
          {board.languages.map((l) => {
            const langScale = langScaleFor(board, l);
            return (
              <div key={l} className="flex items-center gap-1.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold pl-2.5 pr-1 py-1">
                <span className="flex-1 truncate">{langName(l)}</span>
                <div className="flex items-center gap-0.5 rounded border border-indigo-200 bg-white px-0.5" title={`Text size for ${langName(l)} only, on top of the board's overall size`}>
                  <button
                    className="px-1 text-indigo-700 hover:text-indigo-900 disabled:opacity-40"
                    onClick={() => setLangScale(l, langScale - LANG_SCALE_STEP)}
                    disabled={langScale <= LANG_SCALE_MIN}
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-8 text-center tabular-nums">{Math.round(langScale * 100)}%</span>
                  <button
                    className="px-1 text-indigo-700 hover:text-indigo-900 disabled:opacity-40"
                    onClick={() => setLangScale(l, langScale + LANG_SCALE_STEP)}
                    disabled={langScale >= LANG_SCALE_MAX}
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <button onClick={() => removeLanguage(l)} className="text-indigo-600 hover:text-indigo-900 px-0.5" title="Remove language">
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
        <Select key={langPickerKey} onValueChange={onLangPick}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="+ Add a language…" />
          </SelectTrigger>
          <SelectContent>
            {availableLangOptions.map(([code, name]) => (
              <SelectItem key={code} value={code}>
                {name}
              </SelectItem>
            ))}
            <SelectItem value={CUSTOM_LANG}>Other / custom…</SelectItem>
          </SelectContent>
        </Select>
        {customLangOpen && (
          <div className="flex gap-1.5 mt-1.5">
            <Input className="w-24" placeholder="code, e.g. fr" value={newLangCode} onChange={(e) => setNewLangCode(e.target.value)} />
            <Input className="flex-1" placeholder="name, e.g. French" value={newLangName} onChange={(e) => setNewLangName(e.target.value)} />
            <Button size="sm" onClick={addCustomLanguage}>+ Add</Button>
            <Button size="sm" variant="ghost" onClick={() => setCustomLangOpen(false)}>Cancel</Button>
          </div>
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold mb-1.5">Zones</h3>
        {board.zones.map((zone, zi) => (
          <ZoneEditor
            key={zone.id}
            zone={zone}
            languages={board.languages}
            langName={langName}
            onChange={(next) => updateZone(zi, next)}
            onDelete={() => deleteZone(zi)}
            onMoveUp={() => moveZone(zi, -1)}
            onMoveDown={() => moveZone(zi, 1)}
            canMoveUp={zi > 0}
            canMoveDown={zi < board.zones.length - 1}
            isDragOver={zoneDrag.overIndex === zi}
            dragProps={{
              draggable: true,
              onDragStart: () => zoneDrag.onDragStart(zi),
              onDragOver: (e) => zoneDrag.onDragOver(zi, e),
              onDragLeave: () => zoneDrag.onDragLeave(zi),
              onDrop: (e) => zoneDrag.onDrop(zi, e),
            }}
          />
        ))}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setBoard({
                ...board,
                zones: [...board.zones, { id: nextId(), label: emptyLangMap(), color: '#111111', cards: [] }],
              })
            }
          >
            + Add zone
          </Button>
          <Select
            key={insertZoneKey}
            onValueChange={(templateId) => {
              const template = ZONE_TEMPLATES.find((t) => t.id === templateId);
              if (!template) return;
              setBoard({ ...board, zones: [...board.zones, freshZoneFromTemplate(template.zone, board.languages)] });
              setInsertZoneKey((k) => k + 1); // remount so the trigger shows the placeholder again, not the last pick
            }}
          >
            <SelectTrigger className="w-[220px] h-9">
              <SelectValue placeholder="+ Insert zone from library…" />
            </SelectTrigger>
            <SelectContent>
              {ZONE_TEMPLATES.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>
    </div>
  );
}
