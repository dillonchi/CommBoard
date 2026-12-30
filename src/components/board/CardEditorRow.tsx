import { useState } from 'react';
import type { DragEvent } from 'react';
import type { Card } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconGlyph } from './IconGlyph';
import { IconPicker } from './IconPicker';
import { nextId } from '@/lib/id';
import { ArrowUp, ArrowDown, X, Pencil, Square, GripVertical, Languages, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { suggestTranslation } from '@/lib/translate';

export function CardEditorRow({
  card,
  languages,
  langName,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  dragProps,
  isDragOver,
}: {
  card: Card;
  languages: string[];
  langName: (code: string) => string;
  onChange: (next: Card) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  dragProps: {
    draggable: boolean;
    onDragStart: () => void;
    onDragOver: (e: DragEvent) => void;
    onDragLeave: () => void;
    onDrop: (e: DragEvent) => void;
  };
  isDragOver: boolean;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [translating, setTranslating] = useState<string | null>(null);
  const [suggested, setSuggested] = useState<Record<string, 'on-device' | 'mymemory'>>({});

  const primaryLang = languages[0];
  const primaryText = card.text?.[primaryLang] || '';

  async function suggest(targetLang: string) {
    setTranslating(targetLang);
    try {
      const result = await suggestTranslation(primaryText, primaryLang, targetLang);
      if (result) {
        onChange({ ...card, text: { ...card.text, [targetLang]: result.text } });
        setSuggested((s) => ({ ...s, [targetLang]: result.source }));
      }
    } finally {
      setTranslating(null);
    }
  }

  function toggleBlank() {
    if (card.blank) {
      onChange({
        id: card.id,
        blank: false,
        icon: 'question-mark',
        bg: '#ffffff',
        fg: '#111111',
        text: Object.fromEntries(languages.map((l) => [l, ''])),
      });
    } else {
      onChange({ id: card.id, blank: true });
    }
  }

  return (
    <div
      {...dragProps}
      className={cn(
        'flex items-center gap-1.5 rounded-md border border-dashed p-1.5 mb-1.5 bg-white',
        card.blank && 'bg-muted/50',
        isDragOver && 'ring-2 ring-primary',
      )}
    >
      <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 cursor-grab" />

      {card.blank ? (
        <div className="flex-1 text-xs italic text-muted-foreground">Blank card (for writing in later)</div>
      ) : (
        <>
          <button
            className="h-8 w-8 shrink-0 rounded-md border flex items-center justify-center bg-white hover:bg-accent"
            onClick={() => setPickerOpen(true)}
            title="Change icon"
          >
            <IconGlyph icon={card.icon} size={18} color={card.fg || '#111'} />
          </button>
          <IconPicker open={pickerOpen} onOpenChange={setPickerOpen} onPick={(icon) => onChange({ ...card, icon })} />

          <div className="flex-1 flex flex-col gap-1 min-w-0">
            {languages.map((l) => (
              <div key={l} className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1">
                  <Input
                    className="h-7 text-xs"
                    placeholder={langName(l)}
                    value={card.text?.[l] || ''}
                    onChange={(e) => {
                      onChange({ ...card, text: { ...card.text, [l]: e.target.value } });
                      setSuggested((s) => {
                        if (!(l in s)) return s;
                        const next = { ...s };
                        delete next[l];
                        return next;
                      });
                    }}
                  />
                  {l !== primaryLang && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0"
                      title={`Suggest a translation from ${langName(primaryLang)}`}
                      disabled={!primaryText.trim() || translating === l}
                      onClick={() => suggest(l)}
                    >
                      {translating === l ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Languages className="h-3 w-3" />
                      )}
                    </Button>
                  )}
                </div>
                {suggested[l] && (
                  <p className="text-[10px] leading-tight text-muted-foreground pl-0.5">
                    Machine-suggested ({suggested[l] === 'on-device' ? 'on-device, offline' : 'MyMemory'}) — please verify
                  </p>
                )}
              </div>
            ))}
          </div>

          <input
            type="color"
            title="Background"
            className="h-6 w-6 shrink-0 border-0 bg-transparent p-0"
            value={card.bg || '#ffffff'}
            onChange={(e) => onChange({ ...card, bg: e.target.value })}
          />
          <input
            type="color"
            title="Icon / text color"
            className="h-6 w-6 shrink-0 border-0 bg-transparent p-0"
            value={card.fg || '#111111'}
            onChange={(e) => onChange({ ...card, fg: e.target.value })}
          />
        </>
      )}

      <div className="flex flex-col shrink-0">
        <Button variant="ghost" size="icon" className="h-5 w-6" disabled={!canMoveUp} onClick={onMoveUp}>
          <ArrowUp className="h-3 w-3" />
        </Button>
        <Button variant="ghost" size="icon" className="h-5 w-6" disabled={!canMoveDown} onClick={onMoveDown}>
          <ArrowDown className="h-3 w-3" />
        </Button>
      </div>
      <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" title={card.blank ? 'Make a real card' : 'Make blank'} onClick={toggleBlank}>
        {card.blank ? <Pencil className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
      </Button>
      <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-destructive" title="Delete card" onClick={onDelete}>
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

export function blankCard(): Card {
  return { id: nextId(), blank: true };
}
export function freshCard(languages: string[]): Card {
  return {
    id: nextId(),
    icon: 'question-mark',
    bg: '#ffffff',
    fg: '#111111',
    text: Object.fromEntries(languages.map((l) => [l, ''])),
  };
}
