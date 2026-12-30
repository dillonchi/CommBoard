import QRCode from 'qrcode';

// Generates a QR code entirely client-side (the `qrcode` package does no
// network calls) — this is why we encode the *full* share URL directly
// instead of standing up a short-link backend: no server ever sees, stores,
// or logs the board's content, even in a "just for shortening" capacity.
//
// QR codes have a hard capacity ceiling (a few thousand characters even at
// the lowest error-correction level), and a board with many zones/cards and
// several languages can exceed it — this throws in that case, and the
// caller falls back to showing the link as plain text instead.
export async function qrDataUrl(text: string, errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H' = 'M'): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 1,
    width: 300,
    errorCorrectionLevel,
    color: { dark: '#000000', light: '#ffffff' },
  });
}
