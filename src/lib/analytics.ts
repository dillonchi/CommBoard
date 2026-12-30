// Analytics, kept deliberately minimal and privacy-respecting:
//
// - Page views: Cloudflare Web Analytics (cookieless, no IP/UA fingerprinting,
//   free on every plan). It's just a <script> tag with a per-site token —
//   see README "Analytics" for how to get your own token. With no token set
//   (e.g. local dev), initAnalytics() does nothing.
//
// - Feature-click events ("share clicked", "preset loaded"): Cloudflare Web
//   Analytics' own beacon has no event API — it only auto-reports page
//   views. trackEvent() below is written against that gap on purpose: it
//   looks for *either* Cloudflare Zaraz's `zaraz.track()` (if you later
//   enable Zaraz for this zone and wire a rule to it) or GoatCounter's
//   `goatcounter.count()` (if you swap to GoatCounter, which supports custom
//   events natively in one script). If neither is present, it's a no-op. So
//   turning on real event tracking is a dashboard/config change, not a code
//   change.
//
// Never pass board content (titles, card text, zone names) into trackEvent —
// only structural metadata like a preset id or button name.

declare global {
  interface Window {
    zaraz?: { track: (name: string, props?: Record<string, unknown>) => void };
    goatcounter?: { count: (opts: { path: string; title?: string; event?: boolean }) => void };
  }
}

let initialized = false;

export function initAnalytics() {
  if (initialized) return;
  initialized = true;

  const token = import.meta.env.VITE_CF_BEACON_TOKEN as string | undefined;
  if (!token) return; // no token configured (e.g. local dev) — skip silently

  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
  document.head.appendChild(script);
}

export function trackEvent(name: string, props?: Record<string, unknown>) {
  try {
    if (window.zaraz?.track) {
      window.zaraz.track(name, props);
    } else if (window.goatcounter?.count) {
      window.goatcounter.count({ path: name, title: name, event: true });
    } else if (import.meta.env.DEV) {
      console.debug('[analytics:noop]', name, props);
    }
  } catch {
    /* analytics must never break the app */
  }
}
