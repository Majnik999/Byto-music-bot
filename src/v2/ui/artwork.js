export function getTrackThumbnailUrl(track) {
  const info = track?.info ?? {};

  const direct =
    firstHttpUrl(
      info.artworkUrl,
      info.artworkURL,
      info.artwork,
      info.thumbnail,
      info.image,
      info.uri
    ) ?? null;

  if (direct && direct !== info.uri) return direct;

  const uri = typeof info.uri === "string" ? info.uri : "";
  const youtubeId = extractYouTubeId(uri);
  if (youtubeId) {
    return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
  }

  return direct;
}

function firstHttpUrl(...values) {
  for (const v of values) {
    if (typeof v !== "string") continue;
    const s = v.trim();
    if (s.startsWith("http://") || s.startsWith("https://")) return s;
  }
  return null;
}

function extractYouTubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") {
      const id = u.pathname.replace("/", "").trim();
      return id || null;
    }
    if (u.hostname.endsWith("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      const idx = parts.indexOf("shorts");
      if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];
      const embedIdx = parts.indexOf("embed");
      if (embedIdx >= 0 && parts[embedIdx + 1]) return parts[embedIdx + 1];
    }
  } catch {
    return null;
  }
  return null;
}
