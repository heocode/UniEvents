export const DEFAULT_EVENT_DURATION_MS = 12 * 60 * 60 * 1000;

// Null dates are resolved by Oracle; these values are only a UI preview.
export function getEventDateError(
    startDate: Date | null,
    endDate: Date | null,
    now = Date.now(),
): string | null {
    const start = startDate?.getTime() ?? now;
    const end = endDate?.getTime() ?? start + DEFAULT_EVENT_DURATION_MS;

    if (!Number.isFinite(start) || !Number.isFinite(end)) {
        return "Select a valid date and time.";
    }

    if (end <= start) return "End date must be after start date.";
    if (end <= now) return "End date must be in the future.";

    return null;
}
