/**
 * Geocoding utility using OpenStreetMap Nominatim API
 */

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/search';

/**
 * Search for a location string and return coordinates
 * @param {string} query - The address or place to search for
 * @returns {Promise<Array>} - Array of results with lat/lon
 */
export async function searchLocation(query) {
    if (!query || query.length < 3) return [];

    try {
        const params = new URLSearchParams({
            q: query,
            format: 'json',
            limit: 5,
            viewbox: '-0.510375,51.286760,0.334015,51.691874', // Bounding box for London approx
            bounded: 1,
            addressdetails: 1
        });

        const response = await fetch(`${NOMINATIM_BASE_URL}?${params.toString()}`, {
            headers: {
                'Accept-Language': 'en-US,en;q=0.9',
                // It's good practice to identify your app
                'User-Agent': 'LondonRoutePlanner/1.0'
            }
        });

        if (!response.ok) {
            throw new Error('Geocoding service unavailable');
        }

        const data = await response.json();
        return data.map(item => ({
            label: item.display_name,
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            type: item.type,
            importance: item.importance
        }));
    } catch (error) {
        console.error('Geocoding error:', error);
        return [];
    }
}
