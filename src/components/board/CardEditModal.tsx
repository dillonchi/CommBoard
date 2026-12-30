import { useState } from 'react';
import type { Card } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconGlyph } from './IconGlyph';
import { IconPicker } from './IconPicker';
import { suggestTranslation } from '@/lib/translate';
import { Languages, Loader2, Square, Pencil, Trash2 } from 'lucide-react';

/**
 * The "select a card, hover shows a pencil, click opens a modal" editor —
 * the direct-manipulation alternative to the sidebar's always-open fields.
 * Used from BoardCanvas in editable mode, in both Simple and Advanced.
 */
export function CardEditModal({
  open,
  onOpenChange,
  card,
  languages,
  langName,
  simple,
  onChange,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: Card;
  languages: string[];
  langName: (code: string) => string;
  simple: boolean;
  onChange: (next: Card) => void;
  onDelete: () => void;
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
      // Keep the same id (not freshCard()'s own) so the modal/selection
      // stays pinned to this card instead of appearing to swap to a new one.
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit card</DialogTitle>
        </DialogHeader>

        {card.blank ? (
          <div className="py-2">
            <p className="text-sm text-muted-foreground mb-3">
              This is a blank card, left empty for writing in later.
            </p>
            <Button variant="outline" size="sm" onClick={toggleBlank}>
              <Pencil className="h-3.5 w-3.5" /> Make it a real card
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <button
                className="h-14 w-14 shrink-0 rounded-lg border-2 flex items-center justify-center bg-white hover:bg-accent"
                onClick={() => setPickerOpen(true)}
                title="Change icon"
              >
                <IconGlyph icon={card.icon} size={32} color={card.fg || '#111'} />
              </button>
              <IconPicker open={pickerOpen} onOpenChange={setPickerOpen} onPick={(icon) => onChange({ ...card, icon })} />
              <div className="text-sm text-muted-foreground">Tap the icon to change it.</div>
            </div>

            <div className="space-y-2.5">
              {languages.map((l) => (
                <div key={l}>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">{langName(l)}</label>
                  <div className="flex items-center gap-1">
                    <Input
                      autoFocus={l === primaryLang}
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
                        className="h-8 w-8 shrink-0"
                        title={`Suggest a translation from ${langName(primaryLang)}`}
                        disabled={!primaryText.trim() || translating === l}
                        onClick={() => suggest(l)}
                      >
                        {translating === l ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
                      </Button>
                    )}
                  </div>
                  {suggested[l] && (
                    <p className="text-[10px] leading-tight text-muted-foreground pl-0.5 mt-0.5">
                      Machine-suggested ({suggested[l] === 'on-device' ? 'on-device, offline' : 'MyMemory'}) — please verify
                    </p>
                  )}
                </div>
              ))}
            </div>

            {!simple && (
              <div className="flex items-center gap-4 pt-1 border-t mt-1">
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3">
                  <input
                    type="color"
                    className="h-6 w-6 border-0 bg-transparent p-0"
                    value={card.bg || '#ffffff'}
                    onChange={(e) => onChange({ ...card, bg: e.target.value })}
                  />
                  Background
                </label>
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3">
                  <input
                    type="color"
                    className="h-6 w-6 border-0 bg-transparent p-0"
                    value={card.fg || '#111111'}
                    onChange={(e) => onChange({ ...card, fg: e.target.value })}
                  />
                  Icon / text color
                </label>
              </div>
            )}

            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={toggleBlank}>
              <Square className="h-3.5 w-3.5" /> Make this a blank (write-in) card instead
            </Button>
          </div>
        )}

        <DialogFooter className="sm:justify-between pt-2">
          <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={onDelete}>
            <Trash2 className="h-3.5 w-3.5" /> Delete card
          </Button>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
