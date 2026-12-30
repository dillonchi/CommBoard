import { useEffect, useState } from 'react';
import type { Card, Board } from '@/lib/types';
import { canvasPx, fitForCount, textColorFor } from '@/lib/paper';
import { IconGlyph } from './IconGlyph';
import { buildShareURL } from '@/lib/share';
import { qrDataUrl } from '@/lib/qr';

export function BoardCanvas({
  board,
  speakable = false,
  onSpeakCard,
  showShareQR = false,
}: {
  board: Board;
  /** Use-mode: cards become tap targets instead of a static print preview. */
  speakable?: boolean;
  onSpeakCard?: (card: Card) => void;
  /** Print a QR code + the raw link in a footer strip (no backend involved — see src/lib/qr.ts). */
  showShareQR?: boolean;
}) {
  const { w, h, pageSizeStr } = canvasPx(board.paperSize, board.orientation);
  const titleLines = (board.languages || [])
    .map((l) => board.title?.[l])
    .filter(Boolean) as string[];

  const zoneCols = Math.min(2, board.zones.length) || 1;
  const scale = board.sizeScale ?? 1;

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
        className="flex flex-col gap-2.5 p-8 shadow-xl"
        style={{ width: w, height: h, background: '#FAF9F6' }}
      >
        <div className="flex flex-col gap-0.5 mb-0.5">
          {titleLines.map((t, i) => (
            <div
              key={i}
              className={i === 0 ? 'font-black leading-tight' : 'font-semibold text-gray-700 leading-tight'}
              style={{ fontSize: Math.round((i === 0 ? 30 : 16) * scale) }}
            >
              {t}
            </div>
          ))}
        </div>
        <div
          className="flex-1 grid gap-3 min-h-0"
          style={{ gridTemplateColumns: `repeat(${zoneCols}, 1fr)`, gridTemplateRows: `repeat(${Math.ceil(board.zones.length / zoneCols) || 1}, 1fr)` }}
        >
          {board.zones.map((zone) => {
            const n = zone.cards.length || 1;
            const fit = fitForCount(n, scale);
            return (
              <div key={zone.id} className="flex flex-col overflow-hidden rounded-2xl border-[3px] border-black bg-white">
                <div
                  className="flex-none border-b-[3px] border-black px-3.5 py-1.5"
                  style={{ background: zone.color || '#111', color: textColorFor(zone.color) }}
                >
                  {(board.languages || []).map((l, i) =>
                    zone.label?.[l] ? (
                      <div key={l} className={i === 0 ? 'font-black leading-tight' : 'font-bold opacity-85 leading-tight'} style={{ fontSize: Math.round((i === 0 ? 20 : 14) * scale) }}>
                        {zone.label[l]}
                      </div>
                    ) : null,
                  )}
                </div>
                <div
                  className="flex-1 grid gap-1.5 p-2 min-h-0"
                  style={{ gridTemplateColumns: `repeat(${fit.cols}, 1fr)` }}
                >
                  {zone.cards.map((card) =>
                    card.blank ? (
                      <div key={card.id} className="rounded-xl border-[3px] border-dashed border-gray-400 bg-white" />
                    ) : (
                      <div
                        key={card.id}
                        role={speakable ? 'button' : undefined}
                        tabIndex={speakable ? 0 : undefined}
                        onClick={speakable ? () => onSpeakCard?.(card) : undefined}
                        onKeyDown={
                          speakable
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onSpeakCard?.(card);
                                }
                              }
                            : undefined
                        }
                        className={
                          'flex flex-col items-center justify-center gap-1 rounded-xl border-[2.5px] border-black p-1 text-center min-w-0 min-h-0' +
                          (speakable ? ' cursor-pointer active:scale-95 transition-transform select-none' : '')
                        }
                        style={{ background: card.bg || '#fff' }}
                      >
                        <IconGlyph icon={card.icon} size={fit.iconPx} color={card.fg || '#111'} />
                        {(board.languages || []).map((l, i) =>
                          card.text?.[l] ? (
                            <div
                              key={l}
                              className={i === 0 ? 'font-black leading-tight' : 'font-bold leading-tight'}
                              style={{ fontSize: i === 0 ? fit.font1 : fit.font2, color: card.fg || '#111' }}
                            >
                              {card.text[l]}
                            </div>
                          ) : null,
                        )}
                      </div>
                    ),
                  )}
                </div>
              </div>
            );
          })}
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
    </div>
  );
}
