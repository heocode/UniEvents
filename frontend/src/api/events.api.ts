import { request } from "./client";

import type { Event, EventCategory } from "../types";

export interface CreateEventInput {
    userId: number;
    title: string;
    categoryId: number;
    description: string | null;
    address: string | null;
    maxCapacity: number | null;
    startDate: string | null;
    endDate: string | null;
}

export function createEvent(input: CreateEventInput): Promise<{ eventId: number }> {
    return request<{ eventId: number }>("/events", {
        method: "POST",
        body: JSON.stringify(input),
    });
}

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
