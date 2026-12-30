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
import { X } from 'lucide-react';
import { useState } from 'react';

const LANG_NAMES: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian',
  pt: 'Portuguese', ru: 'Russian', ar: 'Arabic', hi: 'Hindi', th: 'Thai',
  vi: 'Vietnamese', tl: 'Tagalog', ja: 'Japanese', ko: 'Korean',
  'zh-Hant': 'Chinese (Traditional)', 'zh-Hans': 'Chinese (Simplified)', id: 'Indonesian',
};

export function EditorPanel({ board, setBoard }: { board: Board; setBoard: (b: Board) => void }) {
  const langName = (code: string) => board.languageNames?.[code] || LANG_NAMES[code] || code;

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
  const [insertZoneKey, setInsertZoneKey] = useState(0);

  function addLanguage() {
    const code = newLangCode.trim();
    if (!code) return;
    const languages = board.languages.includes(code) ? board.languages : [...board.languages, code];
    const languageNames = { ...board.languageNames };
    if (newLangName.trim()) languageNames[code] = newLangName.trim();
    setBoard({ ...board, languages, languageNames });
    setNewLangCode('');
    setNewLangName('');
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
        <div className="flex flex-wrap gap-1.5 mb-2">
          {board.languages.map((l) => (
            <span key={l} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold pl-2.5 pr-1 py-1">
              {langName(l)}
              <button onClick={() => removeLanguage(l)} className="text-indigo-600 hover:text-indigo-900 px-0.5">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-1.5">
          <Input className="w-24" placeholder="code, e.g. fr" value={newLangCode} onChange={(e) => setNewLangCode(e.target.value)} />
          <Input className="flex-1" placeholder="name, e.g. French" value={newLangName} onChange={(e) => setNewLangName(e.target.value)} />
          <Button size="sm" onClick={addLanguage}>+ Add</Button>
        </div>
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
