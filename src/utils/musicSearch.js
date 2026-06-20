import axios from 'axios';

const MAJNIK_API_BASE = 'https://majnik-api.vercel.app';

/**
 * Check if the input is a URL (YouTube, Spotify, SoundCloud, etc.)
 */
export function isUrl(input) {
  try {
    const url = new URL(input);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Search for music using the Majnik API
 * @param {string} query - Search query
 * @returns {Promise<Array>} - Array of search results
 */
export async function searchMusic(query) {
  try {
    // If it's a URL, return it directly for discord-player to handle
    if (isUrl(query)) {
      return [{ url: query, isUrl: true }];
    }

    // Otherwise, search using the Majnik API
    const response = await axios.post(`${MAJNIK_API_BASE}/yt/search`, null, {
      params: { query },
      timeout: 10000
    });

    if (response.data && Array.isArray(response.data)) {
      return response.data.map(item => ({
        title: item.title,
        url: item.url,
        duration: item.duration,
        thumbnail: item.thumbnail,
        author: item.author,
        isUrl: false
      }));
    }

    return [];
  } catch (error) {
    console.error('Search error:', error.message);
    throw new Error('Failed to search for music. Please try again.');
  }
}

/**
 * Get the first result from search
 */
export async function getFirstResult(query) {
  const results = await searchMusic(query);
  return results[0] || null;
}
