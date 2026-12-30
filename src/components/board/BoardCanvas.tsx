import type { Board } from '@/lib/types';
import { canvasPx, fitForCount, textColorFor } from '@/lib/paper';
import { IconGlyph } from './IconGlyph';

export function BoardCanvas({ board }: { board: Board }) {
  const { w, h, pageSizeStr } = canvasPx(board.paperSize, board.orientation);
  const titleLines = (board.languages || [])
    .map((l) => board.title?.[l])
    .filter(Boolean) as string[];

  const zoneCols = Math.min(2, board.zones.length) || 1;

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
              style={{ fontSize: i === 0 ? 30 : 16 }}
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
            const fit = fitForCount(n);
            return (
              <div key={zone.id} className="flex flex-col overflow-hidden rounded-2xl border-[3px] border-black bg-white">
                <div
                  className="flex-none border-b-[3px] border-black px-3.5 py-1.5"
                  style={{ background: zone.color || '#111', color: textColorFor(zone.color) }}
                >
                  {(board.languages || []).map((l, i) =>
                    zone.label?.[l] ? (
                      <div key={l} className={i === 0 ? 'font-black leading-tight' : 'font-bold opacity-85 leading-tight'} style={{ fontSize: i === 0 ? 20 : 14 }}>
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
                        className="flex flex-col items-center justify-center gap-1 rounded-xl border-[2.5px] border-black p-1 text-center min-w-0 min-h-0"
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
      </div>
    </div>
  );
}
