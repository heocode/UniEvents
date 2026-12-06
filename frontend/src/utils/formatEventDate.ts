import type { Event } from "../types";

export function formatEventDate(event: Event): string {
    const start = new Date(event.STARTDATE);
    const end = new Date(event.ENDDATE);
    const now = new Date();

    const isSameDay = (a: Date, b: Date) =>
        a.toDateString() === b.toDateString();

    const formatDay = (date: Date) =>
        date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });

    const formatTime = (date: Date) =>
        date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });

    if (event.EVENTSTATUS === "ONGOING") {
        const day = isSameDay(end, now) ? "today" : formatDay(end);

        return `Ends ${day} at ${formatTime(end)}`;
    }

    const day = isSameDay(start, now) ? "Today" : formatDay(start);

    if (!isSameDay(start, end)) {
        return `${day}, ${formatTime(start)} - ${formatDay(end)}, ${formatTime(end)}`;
    }

    const startTime = formatTime(start);
    const endTime = formatTime(end);

    const samePeriod = startTime.slice(-2) === endTime.slice(-2);

    return `${day}, ${
        samePeriod ? startTime.slice(0, -3) : startTime
    } - ${endTime}`;
}
