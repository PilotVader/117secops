export const MODES = ["soc-console", "studio", "terminal", "reader", "classic"] as const
export type SiteMode = (typeof MODES)[number]
export const DEFAULT_MODE: SiteMode = "soc-console"
export const MODE_KEY = "117secops-mode"

// Runs before the body is parsed. Storage may be disabled in private windows.
export const modeBoot = `(() => {
  const allowed = ${JSON.stringify(MODES)};
  const query = new URLSearchParams(location.search).get('mode');
  let saved;
  try { saved = localStorage.getItem('${MODE_KEY}') } catch {}
  document.documentElement.dataset.mode = allowed.includes(query) ? query :
    allowed.includes(saved) ? saved : '${DEFAULT_MODE}';
})()`
