import type { DragEvent } from 'react';
import type { Zone } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CardEditorRow, blankCard, freshCard } from './CardEditorRow';
import { useDragReorder } from '@/lib/useDragReorder';
import { ArrowUp, ArrowDown, X, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ZoneEditor({
  zone,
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
  zone: Zone;
  languages: string[];
  langName: (code: string) => string;
  onChange: (next: Zone) => void;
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
  const cardDrag = useDragReorder(zone.cards, (next) => onChange({ ...zone, cards: next }));

  function updateCard(index: number, next: typeof zone.cards[number]) {
    const cards = zone.cards.slice();
    cards[index] = next;
    onChange({ ...zone, cards });
  }
  function deleteCard(index: number) {
    onChange({ ...zone, cards: zone.cards.filter((_, i) => i !== index) });
  }
  function moveCard(index: number, dir: -1 | 1) {
    const cards = zone.cards.slice();
    const j = index + dir;
    [cards[index], cards[j]] = [cards[j], cards[index]];
    onChange({ ...zone, cards });
  }

  return (
    <div
      {...dragProps}
      className={cn('rounded-lg border mb-3 overflow-hidden bg-white', isDragOver && 'ring-2 ring-primary')}
    >
      <div className="flex items-center gap-1.5 bg-muted/40 border-b p-2">
        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 cursor-grab" />
        <input
          type="color"
          className="h-7 w-7 shrink-0 border-0 bg-transparent p-0"
          value={zone.color || '#111111'}
          onChange={(e) => onChange({ ...zone, color: e.target.value })}
        />
        <div className="flex-1 flex flex-col gap-1 min-w-0">
          {languages.map((l) => (
            <Input
              key={l}
              className="h-7 text-xs"
              placeholder={`Zone name (${langName(l)})`}
              value={zone.label?.[l] || ''}
              onChange={(e) => onChange({ ...zone, label: { ...zone.label, [l]: e.target.value } })}
            />
          ))}
        </div>
        <div className="flex flex-col shrink-0">
          <Button variant="ghost" size="icon" className="h-5 w-6" disabled={!canMoveUp} onClick={onMoveUp}>
            <ArrowUp className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-5 w-6" disabled={!canMoveDown} onClick={onMoveDown}>
            <ArrowDown className="h-3 w-3" />
          </Button>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 text-destructive" title="Delete zone" onClick={onDelete}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="p-2">
        {zone.cards.map((card, ci) => (
          <CardEditorRow
            key={card.id}
            card={card}
            languages={languages}
            langName={langName}
            onChange={(next) => updateCard(ci, next)}
            onDelete={() => deleteCard(ci)}
            onMoveUp={() => moveCard(ci, -1)}
            onMoveDown={() => moveCard(ci, 1)}
            canMoveUp={ci > 0}
            canMoveDown={ci < zone.cards.length - 1}
            isDragOver={cardDrag.overIndex === ci}
            dragProps={{
              draggable: true,
              onDragStart: () => cardDrag.onDragStart(ci),
              onDragOver: (e) => cardDrag.onDragOver(ci, e),
              onDragLeave: () => cardDrag.onDragLeave(ci),
              onDrop: (e) => cardDrag.onDrop(ci, e),
            }}
          />
        ))}
        <div className="flex gap-1.5 mt-1">
          <Button size="sm" variant="outline" onClick={() => onChange({ ...zone, cards: [...zone.cards, freshCard(languages)] })}>
            + Add card
          </Button>
          <Button size="sm" variant="outline" onClick={() => onChange({ ...zone, cards: [...zone.cards, blankCard()] })}>
            + Add blank
          </Button>
        </div>
      </div>
    </div>
  );
}
