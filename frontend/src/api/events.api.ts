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

export type ProfileEventTab = "created" | "joined" | "archived";
export type ProfileEventGroups = Record<ProfileEventTab, Event[]>;

export async function getProfileEvents(profileUserId: number, viewerId: number): Promise<ProfileEventGroups> {
    const ownProfile = profileUserId === viewerId;
    const [created, joined, archived, viewerFeed] = await Promise.all([
        request<Event[]>(`/events/created?userId=${profileUserId}`),
        request<Event[]>(`/events/joined?userId=${profileUserId}`),
        ownProfile ? request<Event[]>(`/events/archived?userId=${profileUserId}`) : Promise.resolve([]),
        ownProfile ? Promise.resolve(null) : getFeed(viewerId),
    ]);

    // Profile lists describe the profile owner's registration. Card actions must
    // use Oracle's status for the viewer, supplied by the viewer's feed.
    const viewerEvents = viewerFeed && new Map(viewerFeed.map((event) => [event.EVENTID, event]));
    const forViewer = (events: Event[]) => viewerEvents
        ? events.flatMap((event) => {
            const current = viewerEvents.get(event.EVENTID);
            return current ? [current] : [];
        })
        : events;

    return { created: forViewer(created), joined: forViewer(joined), archived };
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
