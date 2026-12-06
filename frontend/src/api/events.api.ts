import { request } from "./client";

import type { Event } from "../types";

export function getFeed(userId: number): Promise<Event[]> {
    return request<Event[]>(`/events?userId=${userId}`);
}
