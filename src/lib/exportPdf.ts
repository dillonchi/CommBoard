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

  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  doc.addImage(imgData, 'JPEG', PRINT_MARGIN_IN, PRINT_MARGIN_IN, contentW, contentH, undefined, 'FAST');

  const title = board.title?.[Object.keys(board.title || {})[0]] || 'commboard';
  const filename = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'commboard';
  doc.save(`${filename || 'commboard'}.pdf`);
}
