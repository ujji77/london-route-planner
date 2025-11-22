// London Congestion Charge Zone boundary (approximate)
// Based on the central London zone covering Westminster, City of London, etc.
export const congestionZoneBoundary = {
    type: "Feature",
    properties: {
        name: "London Congestion Charge Zone",
        description: "Central London congestion charging zone"
    },
    geometry: {
        type: "Polygon",
        coordinates: [[
            [-0.1782, 51.5244], // Northwest corner (near Marylebone)
            [-0.1782, 51.5120], // Southwest corner (near Victoria)
            [-0.1650, 51.5020], // South (near Vauxhall)
            [-0.1200, 51.5000], // Southeast (near Elephant & Castle)
            [-0.0650, 51.5080], // East (near Tower Bridge)
            [-0.0600, 51.5200], // Northeast (near Shoreditch)
            [-0.0750, 51.5280], // North (near Old Street)
            [-0.1200, 51.5320], // North central (near King's Cross)
            [-0.1500, 51.5300], // Northwest (near Regent's Park)
            [-0.1782, 51.5244]  // Close the polygon
        ]]
    }
};

// Congestion charge operating hours
export const chargingSchedule = {
    // Monday to Friday
    weekday: {
        start: 7, // 7:00 AM
        end: 18,  // 6:00 PM
    },
    // Saturday, Sunday, and bank holidays
    weekend: {
        start: 12, // 12:00 PM (noon)
        end: 18,   // 6:00 PM
    },
    // Daily charge amount
    charge: 15, // £15
};

// Bank holidays and exempt dates (2025)
export const exemptDates = [
    // Christmas to New Year period
    '2025-12-25',
    '2025-12-26',
    '2025-12-27',
    '2025-12-28',
    '2025-12-29',
    '2025-12-30',
    '2025-12-31',
    '2026-01-01',
];

/**
 * Check if a given date/time falls within charging hours
 * @param {Date} dateTime - The date and time to check
 * @returns {boolean} - True if charging applies
 */
export function isChargingTime(dateTime) {
    const date = dateTime ? new Date(dateTime) : new Date();
    if (isNaN(date.getTime())) return false;
    const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
    const hour = date.getHours();

    // Check if date is exempt
    const dateString = date.toISOString().split('T')[0];
    if (exemptDates.includes(dateString)) {
        return false;
    }

    // Weekend (Saturday = 6, Sunday = 0)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        return hour >= chargingSchedule.weekend.start && hour < chargingSchedule.weekend.end;
    }

    // Weekday (Monday-Friday)
    return hour >= chargingSchedule.weekday.start && hour < chargingSchedule.weekday.end;
}

/**
 * Get the charging hours description for a given date
 * @param {Date} dateTime - The date to check
 * @returns {string} - Description of charging hours
 */
export function getChargingHours(dateTime) {
    const date = dateTime ? new Date(dateTime) : new Date();
    if (isNaN(date.getTime())) return 'Invalid Date';
    const dayOfWeek = date.getDay();

    // Check if date is exempt
    const dateString = date.toISOString().split('T')[0];
    if (exemptDates.includes(dateString)) {
        return 'No charge (exempt date)';
    }

    // Weekend
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        return `12:00 PM - 6:00 PM (£${chargingSchedule.charge})`;
    }

    // Weekday
    return `7:00 AM - 6:00 PM (£${chargingSchedule.charge})`;
}
