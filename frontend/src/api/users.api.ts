import { request } from "./client";
import type { User } from "../types";

export function login(fullname: string, email: string, studentId: string) {
    return request<User>("/users/login", {
        method: "POST",
        body: JSON.stringify({
            fullname,
            email,
            studentId,
        }),
    });
}

export function getUser(userId: number) {
    return request<User>(`/users/${userId}`);
}
