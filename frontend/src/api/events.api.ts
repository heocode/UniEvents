import { request } from "./client";

import type { Event, EventCategory, EventDetails, EventParticipant } from "../types";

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

export function getEvent(eventId: number, userId: number): Promise<EventDetails> {
    return request<EventDetails>(`/events/${eventId}?userId=${userId}`);
}

export function updateEvent(eventId: number, input: CreateEventInput) {
    return request<{ message: string }>(`/events/${eventId}`, {
        method: "PUT",
        body: JSON.stringify(input),
    });
}

export function deleteEvent(eventId: number, userId: number) {
    return request<{ message: string }>(`/events/${eventId}?userId=${userId}`, {
        method: "DELETE",
    });
}

export function setEventArchived(eventId: number, userId: number, archived: boolean) {
    return request<{ message: string }>(`/events/${eventId}/${archived ? "archive" : "restore"}`, {
        method: "POST",
        body: JSON.stringify({ userId }),
    });
}

export function getEventParticipants(eventId: number): Promise<EventParticipant[]> {
    return request<EventParticipant[]>(`/events/${eventId}/participants`);
}

export function setParticipantAttendance(
    eventId: number,
    userId: number,
    participantId: number,
    attended: boolean,
) {
    return request<{ message: string }>(`/events/${eventId}/${attended ? "check-in" : "undo-check-in"}`, {
        method: "POST",
        body: JSON.stringify({ userId, participantId }),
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
