import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import type { Board } from './types';
import { FULL_INCHES, PRINT_MARGIN_IN } from './paper';

// Generates a PDF directly in the browser and triggers a download — no
// native print dialog involved at all.
//
// Why: window.print() + @media print CSS *can* produce a correct PDF, but
// getting there reliably needs the browser's print dialog set a specific
// way every single time — "Background graphics" on (otherwise all the
// zone/card colors vanish), the right paper size picked (easy to miss for
// less common sizes like Tabloid), and "Margins" not double-applying on top
// of the page's own margin. None of that is something a web page can set on
// the user's behalf — it's deliberately locked down by the browser. So
// instead of fighting that dialog, this rasterizes the exact on-screen
// board and lays it into a correctly-sized PDF page itself: one click, no
// settings to get right.
//
// Pagination: a board's content isn't capped to the chosen paper size — add
// enough zones or cards and the on-screen board (and this export) simply
// grows taller than one page's worth. Rather than squeezing that into a
// single page (which would squash/distort everything) or silently clipping
// it, this slices the full-height capture into page-sized chunks and adds
// one PDF page per chunk, at the real selected paper size.
export async function exportBoardAsPdf(board: Board): Promise<void> {
  const surface = document.getElementById('board-canvas-surface');
  if (!surface) throw new Error('Could not find the board to export.');

  const canvas = await html2canvas(surface, {
    scale: Math.min(2, window.devicePixelRatio || 1.5),
    backgroundColor: '#FAF9F6',
    useCORS: true,
  });

  const full = FULL_INCHES[board.paperSize] || FULL_INCHES.letter;
  let pageW = full.w;
  let pageH = full.h;
  if (board.orientation === 'landscape') [pageW, pageH] = [pageH, pageW];
  const contentW = pageW - PRINT_MARGIN_IN * 2;
  const contentH = pageH - PRINT_MARGIN_IN * 2;

  const doc = new jsPDF({
    orientation: board.orientation === 'landscape' ? 'landscape' : 'portrait',
    unit: 'in',
    format: [pageW, pageH],
  });

  // The captured canvas is exactly `contentW` inches wide (the board's CSS
  // width is fixed to the paper's content width), whatever its height came
  // out to — so this ratio gives us pixels-per-inch without needing to know
  // the capture's device-pixel scale factor.
  const pxPerIn = canvas.width / contentW;
  const pageSlicePx = Math.round(contentH * pxPerIn);
  const pageCount = Math.max(1, Math.ceil(canvas.height / pageSlicePx));

  for (let page = 0; page < pageCount; page++) {
    const sliceTop = page * pageSlicePx;
    const sliceHeightPx = Math.min(pageSlicePx, canvas.height - sliceTop);
    if (sliceHeightPx <= 0) break;

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceHeightPx;
    const ctx = sliceCanvas.getContext('2d');
    if (!ctx) throw new Error('Could not prepare the PDF page.');
    // Keep unfilled area (a shorter last page) matching the board's own
    // background instead of defaulting to transparent-turned-black in the PDF.
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    ctx.drawImage(canvas, 0, sliceTop, canvas.width, sliceHeightPx, 0, 0, canvas.width, sliceHeightPx);

    if (page > 0) doc.addPage([pageW, pageH], board.orientation === 'landscape' ? 'landscape' : 'portrait');
    const imgData = sliceCanvas.toDataURL('image/jpeg', 0.92);
    const imgHeightIn = sliceHeightPx / pxPerIn;
    doc.addImage(imgData, 'JPEG', PRINT_MARGIN_IN, PRINT_MARGIN_IN, contentW, imgHeightIn, undefined, 'FAST');
  }

  const title = board.title?.[Object.keys(board.title || {})[0]] || 'commboard';
  const filename = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'commboard';
  doc.save(`${filename || 'commboard'}.pdf`);
}
