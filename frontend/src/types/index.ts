export interface User {
    USERID: number;
    FIRSTNAME: string;
    LASTNAME: string | null;
    EMAIL: string;
    STUDENTID: string;
}

export type EventStatus = "UPCOMING" | "ONGOING" | "COMPLETED";

export type UserEventStatus =
    | "ORGANIZER"
    | "NOT_REGISTERED"
    | "JOINED"
    | "ATTENDED";

export interface Event {
    EVENTID: number;
    TITLE: string;
    DESCRIPTION: string | null;
    ADDRESS: string | null;

    STARTDATE: string;
    ENDDATE: string;
    CREATEDAT: string;

    CATEGORYID: number;
    CATEGORYNAME: string;

    MAXCAPACITY: number | null;
    CREATEDBY: number;

    ORGANIZERFIRSTNAME: string;
    ORGANIZERLASTNAME: string | null;

    EVENTSTATUS: EventStatus;

    PARTICIPANTCOUNT: number;
    ISFULL: 0 | 1;

    USERSTATUS: UserEventStatus;
}

export interface EventCategory {
    CATEGORYID: number;
    NAME: string;
    DESCRIPTION: string | null;
}
