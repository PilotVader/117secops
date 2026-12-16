export const MODES = ["soc-console", "studio", "terminal", "reader", "classic"] as const
export type SiteMode = (typeof MODES)[number]
export const DEFAULT_MODE: SiteMode = "classic"

// A new document starts in Classic unless the URL explicitly selects a mode.
export const modeBoot = `(() => {
  const allowed = ${JSON.stringify(MODES)};
  const query = new URLSearchParams(location.search).get('mode');
  document.documentElement.dataset.mode = allowed.includes(query) ? query : '${DEFAULT_MODE}';
})()`
