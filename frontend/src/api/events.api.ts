import { request } from "./client";

import type { Event, EventCategory } from "../types";

export function getFeed(userId: number): Promise<Event[]> {
    return request<Event[]>(`/events?userId=${userId}`);
}

export function joinEvent(eventId: number, userId: number) {
    return request<unknown>(`/events/${eventId}/join`, {
        method: "POST",
        body: JSON.stringify({ userId }),
    });
}

export function leaveEvent(eventId: number, userId: number) {
    return request<unknown>(`/events/${eventId}/leave`, {
        method: "POST",
        body: JSON.stringify({ userId }),
    });
}

export function getCategories(): Promise<EventCategory[]> {
    return request<EventCategory[]>("/events/categories");
}
