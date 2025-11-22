/**
 * Check if a route intersects with the congestion zone
 * Uses simple ray-casting algorithm to check if any route point is inside zone
 * @param {Array} routeCoordinates - Array of [lng, lat] coordinates
 * @param {Object} zoneGeoJSON - GeoJSON polygon of the congestion zone
 * @returns {boolean} - True if route passes through zone
 */
export function routeIntersectsZone(routeCoordinates, zoneGeoJSON) {
    if (!routeCoordinates || routeCoordinates.length === 0) {
        return false;
    }

    const polygon = zoneGeoJSON.geometry.coordinates[0];

    // Check if any route point is inside the polygon using ray casting
    return routeCoordinates.some(point => {
        return isPointInPolygon(point, polygon);
    });
}

/**
 * Simple check without external dependencies - checks if any route point is inside zone
 * @param {Array} routeCoordinates - Array of [lng, lat] coordinates
 * @param {Object} zoneGeoJSON - GeoJSON polygon of the congestion zone
 * @returns {boolean} - True if route passes through zone
 */
export function simpleRouteCheck(routeCoordinates, zoneGeoJSON) {
    return routeIntersectsZone(routeCoordinates, zoneGeoJSON);
}

/**
 * Ray casting algorithm to check if point is inside polygon
 * @param {Array} point - [lng, lat]
 * @param {Array} polygon - Array of [lng, lat] coordinates
 * @returns {boolean}
 */
function isPointInPolygon(point, polygon) {
    const [x, y] = point;
    let inside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];

        const intersect = ((yi > y) !== (yj > y)) &&
            (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

        if (intersect) inside = !inside;
    }

    return inside;
}

/**
 * Format distance for display
 * @param {number} meters - Distance in meters
 * @returns {string} - Formatted distance
 */
export function formatDistance(meters) {
    if (meters < 1000) {
        return `${Math.round(meters)} m`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
}

/**
 * Format duration for display
 * @param {number} seconds - Duration in seconds
 * @returns {string} - Formatted duration
 */
export function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes} min`;
}
