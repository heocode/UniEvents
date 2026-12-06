export interface User {
    USERID: number;
    FIRSTNAME: string;
    LASTNAME: string | null;
    EMAIL: string;
    STUDENTID: string;
}

export interface UserProfile extends User {
    BIO: string | null;
    GENDER: string | null;
    DATEOFBIRTH: string | null;
    UNIVERSITYID: number;
    UNIVERSITYNAME: string;
    THOUGHT: string | null;
    MAJOR: string | null;
    SEMESTER: number | null;
    CREATEDAT: string;
}

export type EventStatus = "UPCOMING" | "ONGOING" | "COMPLETED";

export type UserEventStatus =
    | "ORGANIZER"
    | "NOT_REGISTERED"
    | "JOINED"
    | "ATTENDED"
    | "MISSED"
    | "CANCELLED";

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

export interface EventDetails extends Event {
    ISVISIBLE: 0 | 1 | null;
    ATTENDANCECOUNT: number;
}

export interface EventParticipant {
    USERID: number;
    FIRSTNAME: string;
    LASTNAME: string | null;
    UNIVERSITYNAME: string;
    REGISTRATIONNUMBER: number;
    REGISTEREDAT: string;
    ATTENDEDAT: string | null;
    USERSTATUS: UserEventStatus;
}
