import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import type { DragEvent } from 'react';
import type { Card, Board, Zone } from '@/lib/types';
import { canvasPx, fitForCount, textColorFor, langScaleFor } from '@/lib/paper';
import { langDisplayName } from '@/lib/languageNames';
import { IconGlyph } from './IconGlyph';
import { buildShareURL } from '@/lib/share';
import { qrDataUrl } from '@/lib/qr';
import { freshCard } from './CardEditorRow';
import { CardEditModal } from './CardEditModal';
import { ZoneQuickCreateModal } from './ZoneQuickCreateModal';
import { Pencil, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface BoardCanvasHandle {
  /** Clears any in-progress selection/hover/inline-editing chrome — call
   * this right before rasterizing the board for PDF export so none of the
   * editor-only highlighting ends up baked into the exported image. */
  clearSelection: () => void;
}

export const BoardCanvas = forwardRef<BoardCanvasHandle, {
  board: Board;
  /** Required when `editable` is true. */
  setBoard?: (b: Board) => void;
  /** Use-mode: cards become tap targets instead of a static print preview. */
  speakable?: boolean;
  onSpeakCard?: (card: Card) => void;
  /** Print a QR code + the raw link in a footer strip (no backend involved — see src/lib/qr.ts). */
  showShareQR?: boolean;
  /** Edit-mode: select/hover a card to reveal a pencil that opens an edit
   * modal; drag cards to reorder or move between zones; "+" tiles add
   * cards/zones directly on the board. */
  editable?: boolean;
  /** Simple mode hides color pickers in the card modal (zone/language
   * management already lives only in the Advanced sidebar). */
  simple?: boolean;
  langName?: (code: string) => string;
}>(function BoardCanvas(
  { board, setBoard, speakable = false, onSpeakCard, showShareQR = false, editable = false, simple = false, langName },
  ref,
) {
  const { w, h, pageSizeStr } = canvasPx(board.paperSize, board.orientation);

  const zoneCols = Math.min(2, board.zones.length) || 1;
  const scale = board.sizeScale ?? 1;
  const name = langName || ((l: string) => langDisplayName(board, l));

  // --- editor chrome state (only meaningful when editable) ---
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ zi: number; ci: number } | null>(null);
  const [zoneCreateOpen, setZoneCreateOpen] = useState(false);
  const [titleEditing, setTitleEditing] = useState(false);
  const dragFrom = useRef<{ zi: number; ci: number } | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<string | null>(null);
  const [dragOverZoneEnd, setDragOverZoneEnd] = useState<number | null>(null);

  useImperativeHandle(ref, () => ({
    clearSelection: () => {
      setHoveredCardId(null);
      setSelectedCardId(null);
      setTitleEditing(false);
      setDragOverCardId(null);
      setDragOverZoneEnd(null);
    },
  }));

  function updateCard(zi: number, ci: number, next: Card) {
    if (!setBoard) return;
    const zones = board.zones.slice();
    const cards = zones[zi].cards.slice();
    cards[ci] = next;
    zones[zi] = { ...zones[zi], cards };
    setBoard({ ...board, zones });
  }
  function deleteCard(zi: number, ci: number) {
    if (!setBoard) return;
    const zones = board.zones.slice();
    zones[zi] = { ...zones[zi], cards: zones[zi].cards.filter((_, i) => i !== ci) };
    setBoard({ ...board, zones });
    setEditing(null);
  }
  function addCardToZone(zi: number) {
    if (!setBoard) return;
    const card = freshCard(board.languages);
    const zones = board.zones.slice();
    zones[zi] = { ...zones[zi], cards: [...zones[zi].cards, card] };
    setBoard({ ...board, zones });
    setSelectedCardId(card.id);
    setEditing({ zi, ci: zones[zi].cards.length - 1 });
  }
  function addZone(zone: Zone) {
    if (!setBoard) return;
    setBoard({ ...board, zones: [...board.zones, zone] });
  }
  function updateTitle(lang: string, value: string) {
    if (!setBoard) return;
    setBoard({ ...board, title: { ...board.title, [lang]: value } });
  }

  function moveCard(fromZi: number, fromCi: number, toZi: number, toCi: number) {
    if (!setBoard) return;
    if (fromZi === toZi && (fromCi === toCi || fromCi === toCi - 1)) return;
    const zones = board.zones.map((z) => ({ ...z, cards: z.cards.slice() }));
    const [moved] = zones[fromZi].cards.splice(fromCi, 1);
    let insertAt = toCi;
    if (fromZi === toZi && fromCi < toCi) insertAt -= 1;
    zones[toZi].cards.splice(insertAt, 0, moved);
    setBoard({ ...board, zones });
  }

  function onCardDragStart(zi: number, ci: number) {
    dragFrom.current = { zi, ci };
  }
  function onCardDragOver(e: DragEvent, card: Card) {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCardId(card.id);
    setDragOverZoneEnd(null);
  }
  function onCardDrop(e: DragEvent, zi: number, ci: number) {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCardId(null);
    const from = dragFrom.current;
    dragFrom.current = null;
    if (from) moveCard(from.zi, from.ci, zi, ci);
  }
  function onZoneEndDragOver(e: DragEvent, zi: number) {
    e.preventDefault();
    setDragOverZoneEnd(zi);
    setDragOverCardId(null);
  }
  function onZoneEndDrop(e: DragEvent, zi: number) {
    e.preventDefault();
    e.stopPropagation();
    setDragOverZoneEnd(null);
    const from = dragFrom.current;
    dragFrom.current = null;
    if (from) moveCard(from.zi, from.ci, zi, board.zones[zi].cards.length);
  }
  function onDragEnd() {
    dragFrom.current = null;
    setDragOverCardId(null);
    setDragOverZoneEnd(null);
  }

  const editingCard = editing ? board.zones[editing.zi]?.cards[editing.ci] : null;

  // Everything about this board — including a large one — is encoded in the
  // URL itself (no backend, by design). A big board can make a QR code that
  // genuinely doesn't fit: QR codes have a hard data ceiling, not just a
  // "gets harder to scan" soft limit. When that happens we still show the
  // raw link as plain text, since that always works no matter how long it is.
  const [shareLink, setShareLink] = useState<{ url: string; qrDataUrl: string | null } | null>(null);
  useEffect(() => {
    if (!showShareQR) {
      setShareLink(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      // Always 'use' mode: scanning the printed QR should open straight
      // into the big tap-to-hear view, not dump the scanner into the editor.
      const url = buildShareURL(board, 'use');
      try {
        // Lowest error-correction level = maximum data capacity, since a
        // scannable code at all matters more here than resilience to a torn
        // corner — and big caregiving boards need every byte of headroom.
        const dataUrl = await qrDataUrl(url, 'L');
        if (!cancelled) setShareLink({ url, qrDataUrl: dataUrl });
      } catch (e) {
        // Most likely "too big for a QR code" on a large board — expected
        // sometimes with this project's no-backend design. Still show the
        // link as text below; just log instead of staying silent.
        console.warn('commboard: board link is too large for a QR code; showing text link only', e);
        if (!cancelled) setShareLink({ url, qrDataUrl: null });
      }
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [board, showShareQR]);

  return (
    <div id="print-root">
      <style>{`@page { size: ${pageSizeStr}; margin: 0.35in; }`}</style>
      <div
        id="board-canvas-surface"
        className="flex flex-col gap-2.5 p-8 shadow-xl"
        style={{ width: w, minHeight: h, background: '#FAF9F6' }}
      >
        <div className="flex flex-col gap-0.5 mb-0.5 relative group/title">
          {board.languages.map((l, i) => {
            const text = board.title?.[l] || '';
            if (!editable && !text) return null;
            const fontSize = Math.round((i === 0 ? 30 : 16) * scale * langScaleFor(board, l));
            if (editable && titleEditing) {
              return (
                <input
                  key={l}
                  value={text}
                  placeholder={name(l)}
                  onChange={(e) => updateTitle(l, e.target.value)}
                  className={cn(
                    'canvas-chrome no-print bg-transparent border-b border-dashed border-gray-400 focus:outline-none focus:border-primary',
                    i === 0 ? 'font-black' : 'font-semibold text-gray-700',
                  )}
                  style={{ fontSize }}
                />
              );
            }
            return (
              <div key={l} className={i === 0 ? 'font-black leading-tight' : 'font-semibold text-gray-700 leading-tight'} style={{ fontSize }}>
                {text || (editable ? name(l) : '')}
              </div>
            );
          })}
          {editable && (
            <button
              className="canvas-chrome no-print absolute -right-1 -top-1 h-7 w-7 rounded-full border bg-white shadow flex items-center justify-center opacity-0 group-hover/title:opacity-100 hover:bg-accent transition-opacity"
              title={titleEditing ? 'Done editing title' : 'Edit board title'}
              onClick={() => setTitleEditing((v) => !v)}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div
          className="flex-1 grid gap-3"
          style={{ gridTemplateColumns: `repeat(${zoneCols}, 1fr)`, gridTemplateRows: `repeat(${Math.ceil(board.zones.length / zoneCols) || 1}, 1fr)` }}
        >
          {board.zones.map((zone, zi) => {
            const n = zone.cards.length || 1;
            const fit = fitForCount(n, scale);
            return (
              <div
                key={zone.id}
                className="flex flex-col overflow-hidden rounded-2xl border-[3px] border-black bg-white"
                style={{ minHeight: 'min-content' }}
              >
                <div
                  className="flex-none border-b-[3px] border-black px-3.5 py-1.5"
                  style={{ background: zone.color || '#111', color: textColorFor(zone.color) }}
                >
                  {(board.languages || []).map((l, i) =>
                    zone.label?.[l] ? (
                      <div
                        key={l}
                        className={i === 0 ? 'font-black leading-tight' : 'font-bold opacity-85 leading-tight'}
                        style={{ fontSize: Math.round((i === 0 ? 20 : 14) * scale * langScaleFor(board, l)) }}
                      >
                        {zone.label[l]}
                      </div>
                    ) : null,
                  )}
                </div>
                <div
                  className={cn(
                    'flex-1 grid gap-1.5 p-2',
                    editable && dragOverZoneEnd === zi && 'bg-primary/5 ring-2 ring-inset ring-primary/40',
                  )}
                  style={{ gridTemplateColumns: `repeat(${fit.cols}, 1fr)`, minHeight: 'min-content' }}
                  onDragOver={editable ? (e) => onZoneEndDragOver(e, zi) : undefined}
                  onDrop={editable ? (e) => onZoneEndDrop(e, zi) : undefined}
                >
                  {zone.cards.map((card, ci) => {
                    const hovered = editable && (hoveredCardId === card.id || selectedCardId === card.id);
                    const dragOver = editable && dragOverCardId === card.id;
                    // A blank card has nothing to speak — keep it inert (not
                    // tappable/focusable) in Use mode, same as before. In
                    // edit mode it's still selectable so it can be turned
                    // into a real card via the modal.
                    const speakableCard = speakable && !card.blank;
                    const clickable = editable || speakableCard;
                    return (
                      <div
                        key={card.id}
                        role={speakableCard ? 'button' : undefined}
                        tabIndex={speakableCard ? 0 : undefined}
                        draggable={editable}
                        onDragStart={editable ? () => onCardDragStart(zi, ci) : undefined}
                        onDragOver={editable ? (e) => onCardDragOver(e, card) : undefined}
                        onDrop={editable ? (e) => onCardDrop(e, zi, ci) : undefined}
                        onDragEnd={editable ? onDragEnd : undefined}
                        onMouseEnter={editable ? () => setHoveredCardId(card.id) : undefined}
                        onMouseLeave={editable ? () => setHoveredCardId((c) => (c === card.id ? null : c)) : undefined}
                        onClick={
                          editable
                            ? () => setSelectedCardId((c) => (c === card.id ? null : card.id))
                            : speakableCard
                              ? () => onSpeakCard?.(card)
                              : undefined
                        }
                        onKeyDown={
                          speakableCard
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onSpeakCard?.(card);
                                }
                              }
                            : undefined
                        }
                        className={cn(
                          'relative flex flex-col items-center justify-center gap-1 rounded-xl border-[2.5px] p-1 text-center min-w-0 min-h-0',
                          card.blank ? 'border-dashed border-gray-400' : 'border-black',
                          clickable && 'cursor-pointer select-none',
                          speakableCard && 'active:scale-95 transition-transform',
                          hovered && 'ring-2 ring-primary',
                          dragOver && 'ring-2 ring-dashed ring-primary',
                        )}
                        style={{ background: card.blank ? undefined : card.bg || '#fff' }}
                      >
                        {!card.blank && (
                          <>
                            <IconGlyph icon={card.icon} size={fit.iconPx} color={card.fg || '#111'} />
                            {(board.languages || []).map((l, i) =>
                              card.text?.[l] ? (
                                <div
                                  key={l}
                                  className={i === 0 ? 'font-black leading-tight' : 'font-bold leading-tight'}
                                  style={{
                                    fontSize: Math.round((i === 0 ? fit.font1 : fit.font2) * langScaleFor(board, l)),
                                    color: card.fg || '#111',
                                  }}
                                >
                                  {card.text[l]}
                                </div>
                              ) : null,
                            )}
                          </>
                        )}
                        {hovered && (
                          <button
                            className="canvas-chrome no-print absolute top-1 right-1 h-6 w-6 rounded-full border bg-white shadow flex items-center justify-center hover:bg-accent"
                            title="Edit card"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditing({ zi, ci });
                            }}
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {editable && (
                    <button
                      className="canvas-chrome no-print flex flex-col items-center justify-center gap-1 rounded-xl border-[2.5px] border-dashed border-gray-300 text-gray-400 hover:border-primary hover:text-primary transition-colors min-h-[3rem]"
                      onClick={() => addCardToZone(zi)}
                      onDragOver={(e) => onZoneEndDragOver(e, zi)}
                      onDrop={(e) => onZoneEndDrop(e, zi)}
                      title="Add a new card to this zone"
                    >
                      <Plus className="h-5 w-5" />
                      <span className="text-xs font-semibold">Add</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {editable && (
            <button
              className="canvas-chrome no-print flex flex-col items-center justify-center gap-1.5 rounded-2xl border-[3px] border-dashed border-gray-300 text-gray-400 hover:border-primary hover:text-primary transition-colors min-h-[6rem]"
              onClick={() => setZoneCreateOpen(true)}
              title="Add a new zone"
            >
              <Plus className="h-6 w-6" />
              <span className="text-sm font-semibold">New zone</span>
            </button>
          )}
        </div>
        {shareLink && (
          <div className="flex-none flex items-center gap-2 pt-1">
            {shareLink.qrDataUrl && (
              <img src={shareLink.qrDataUrl} alt="QR code linking to the live, speakable version of this board" width={54} height={54} />
            )}
            <div className="text-[9px] leading-tight text-gray-600 break-all">
              {shareLink.qrDataUrl
                ? 'Scan for the live, tap-to-hear version — or type:'
                : "This board is too large for a QR code — type this link instead:"}
              <br />
              <span className="font-mono">{shareLink.url}</span>
            </div>
          </div>
        )}
      </div>

      {editable && editingCard && editing && (
        <CardEditModal
          open
          onOpenChange={(open) => !open && setEditing(null)}
          card={editingCard}
          languages={board.languages}
          langName={name}
          simple={simple}
          onChange={(next) => updateCard(editing.zi, editing.ci, next)}
          onDelete={() => deleteCard(editing.zi, editing.ci)}
        />
      )}
      {editable && (
        <ZoneQuickCreateModal
          open={zoneCreateOpen}
          onOpenChange={setZoneCreateOpen}
          languages={board.languages}
          langName={name}
          zoneCount={board.zones.length}
          onCreate={addZone}
        />
      )}
    </div>
  );
});
