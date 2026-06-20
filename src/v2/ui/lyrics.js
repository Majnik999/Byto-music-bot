export async function fetchSyncedLyrics({ title, artist, durationMs }) {
  if (!title || !artist) return null;

  try {
    const url = new URL("https://lrclib.net/api/get");
    url.searchParams.set("track_name", title);
    url.searchParams.set("artist_name", artist);
    if (Number.isFinite(durationMs) && durationMs > 0) {
      url.searchParams.set("duration", String(Math.round(durationMs / 1000)));
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const res = await fetch(url, {
      headers: {
        "User-Agent": "MyMusic/2.0 (+https://example.com)"
      },
      signal: controller.signal
    }).catch(() => null);
    
    clearTimeout(timeoutId);
    
    if (!res || !res.ok) return null;

    const json = await res.json().catch(() => null);
    const synced = typeof json?.syncedLyrics === "string" ? json.syncedLyrics : null;
    if (!synced) return null;

    const lines = parseLrc(synced);
    if (!lines.length) return null;
    return lines;
  } catch (error) {
    console.error("[Lyrics] Error fetching synced lyrics:", error);
    return null;
  }
}

export function parseLrc(lrc) {
  if (typeof lrc !== "string") return [];

  const out = [];
  const rows = lrc.split(/\r?\n/);
  const ts = /\[(\d+):(\d{2})(?:\.(\d{1,3}))?\]/g;

  for (const row of rows) {
    if (!row.includes("[")) continue;
    if (/^\s*\[[a-z]{2,}:/i.test(row)) continue;

    const times = [];
    let match;
    while ((match = ts.exec(row))) {
      const min = Number(match[1]);
      const sec = Number(match[2]);
      const frac = match[3] ? Number(match[3].padEnd(3, "0")) : 0;
      if (!Number.isFinite(min) || !Number.isFinite(sec) || !Number.isFinite(frac)) continue;
      times.push(min * 60_000 + sec * 1000 + frac);
    }
    if (!times.length) continue;

    const text = row.replace(ts, "").trim();
    if (!text) continue;

    for (const t of times) out.push({ timeMs: t, text });
  }

  out.sort((a, b) => a.timeMs - b.timeMs);
  return out;
}

export function findActiveLyricIndex(lines, positionMs) {
  if (!lines.length) return -1;
  const pos = Math.max(0, Number(positionMs) || 0);

  let lo = 0;
  let hi = lines.length - 1;
  let best = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].timeMs <= pos) {
      best = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}
