-- user_management_pkg

CREATE OR REPLACE PACKAGE user_management_pkg IS

    -- Public constants
    c_max_semester CONSTANT NUMBER := 24;

    -- Functions
    FUNCTION find_by_email (
        p_email IN Users.email%TYPE
    ) RETURN Users.userId%TYPE;

    FUNCTION find_university (
        p_email IN Users.email%TYPE
    ) RETURN Universities.universityId%TYPE;

    -- Procedures
    PROCEDURE identify (
        p_fullname IN VARCHAR2,
        p_email IN Users.email%TYPE,
        p_studentId IN Users.studentId%TYPE,
        p_userId OUT Users.userId%TYPE
    );

    PROCEDURE get_profile (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE update_profile (
        p_userId IN Users.userId%TYPE,
        p_fullname IN VARCHAR2,
        p_bio IN Users.bio%TYPE,
        p_gender IN Users.gender%TYPE,
        p_dateOfBirth IN Users.dateOfBirth%TYPE,
        p_thought IN Users.thought%TYPE,
        p_major IN Users.major%TYPE,
        p_semester IN Users.semester%TYPE
    );

END user_management_pkg;
/

CREATE OR REPLACE PACKAGE BODY user_management_pkg IS

    e_user_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_user_not_found, -20011);

    e_identity_mismatch EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_identity_mismatch, -20010);

    e_invalid_semester EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_invalid_semester, -20012);

    -- Private procedure
    PROCEDURE validate_semester (
        p_semester IN Users.semester%TYPE
    )
    IS
    BEGIN
        IF p_semester IS NOT NULL AND
            (p_semester NOT BETWEEN 1 AND c_max_semester
             OR p_semester <> TRUNC(p_semester)) THEN
            RAISE_APPLICATION_ERROR(-20012, 'Invalid semester.');
        END IF;
    END validate_semester;


    -- Public functions
    FUNCTION find_by_email (
        p_email IN Users.email%TYPE
    ) RETURN Users.userId%TYPE
    IS
    BEGIN
        RETURN get_user_by_email(p_email);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END find_by_email;


    FUNCTION find_university (
        p_email IN Users.email%TYPE
    ) RETURN Universities.universityId%TYPE
    IS
    BEGIN
        RETURN get_university_by_email(p_email);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END find_university;


    -- Public procedures
    PROCEDURE identify (
        p_fullname IN VARCHAR2,
        p_email IN Users.email%TYPE,
        p_studentId IN Users.studentId%TYPE,
        p_userId OUT Users.userId%TYPE
    )
    IS
    BEGIN
        identify_user(
            p_fullname,
            p_email,
            p_studentId,
            p_userId
        );
    EXCEPTION
        WHEN e_identity_mismatch THEN
            RAISE;
    END identify;

    PROCEDURE get_profile (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_user(p_userId, p_result);
    EXCEPTION
        WHEN e_user_not_found THEN
            RAISE;
    END get_profile;

    PROCEDURE update_profile (
        p_userId IN Users.userId%TYPE,
        p_fullname IN VARCHAR2,
        p_bio IN Users.bio%TYPE,
        p_gender IN Users.gender%TYPE,
        p_dateOfBirth IN Users.dateOfBirth%TYPE,
        p_thought IN Users.thought%TYPE,
        p_major IN Users.major%TYPE,
        p_semester IN Users.semester%TYPE
    )
    IS
    BEGIN
        validate_semester(p_semester);

        update_user(
            p_userId,
            p_fullname,
            p_bio,
            p_gender,
            p_dateOfBirth,
            p_thought,
            p_major,
            p_semester
        );
    EXCEPTION
        WHEN e_user_not_found OR e_invalid_semester THEN
            RAISE;
    END update_profile;

END user_management_pkg;
/

-- event_management_pkg

CREATE OR REPLACE PACKAGE event_management_pkg IS

    -- Functions
    FUNCTION get_status (
        p_eventId IN Events.eventId%TYPE
    ) RETURN VARCHAR2;

    FUNCTION get_capacity_count (
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER;

    FUNCTION is_full (
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER;

    -- Procedures
    PROCEDURE create_new_event (
        p_createdBy IN Events.createdBy%TYPE,
        p_title IN Events.title%TYPE,
        p_description IN Events.description%TYPE,
        p_address IN Events.address%TYPE,
        p_categoryId IN Events.categoryId%TYPE,
        p_maxCapacity IN Events.maxCapacity%TYPE,
        p_startDate IN Events.startDate%TYPE,
        p_endDate IN Events.endDate%TYPE,
        p_eventId OUT Events.eventId%TYPE
    );

    PROCEDURE edit_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_title IN Events.title%TYPE,
        p_description IN Events.description%TYPE,
        p_address IN Events.address%TYPE,
        p_categoryId IN Events.categoryId%TYPE,
        p_maxCapacity IN Events.maxCapacity%TYPE,
        p_startDate IN Events.startDate%TYPE,
        p_endDate IN Events.endDate%TYPE
    );

    PROCEDURE remove_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    );

    PROCEDURE get_details (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE get_feed (
        p_userId IN Users.userId%TYPE,
        p_search IN VARCHAR2,
        p_categoryId IN Events.categoryId%TYPE,
        p_eventStatus IN VARCHAR2,
        p_availableOnly IN NUMBER,
        p_userStatus IN VARCHAR2,
        p_sortBy IN VARCHAR2,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE get_categories (
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE get_created (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE get_joined (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE get_archived (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    );

END event_management_pkg;
/

CREATE OR REPLACE PACKAGE BODY event_management_pkg IS
    e_user_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_user_not_found, -20011);

    e_invalid_capacity EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_invalid_capacity, -20015);

    e_category_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_category_not_found, -20016);

    e_event_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_event_not_found, -20023);

    e_edit_not_allowed EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_edit_not_allowed, -20019);

    e_delete_not_allowed EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_delete_not_allowed, -20024);

    -- Functions
    FUNCTION get_status (
        p_eventId IN Events.eventId%TYPE
    ) RETURN VARCHAR2
    IS
    BEGIN
        RETURN get_event_status(p_eventId);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END get_status;

    FUNCTION get_capacity_count (
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER
    IS
    BEGIN
        RETURN get_participant_count(p_eventId);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END get_capacity_count;

    FUNCTION is_full (
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER
    IS
    BEGIN
        RETURN is_event_full(p_eventId);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END is_full;

    -- Procedures
    PROCEDURE create_new_event (
        p_createdBy IN Events.createdBy%TYPE,
        p_title IN Events.title%TYPE,
        p_description IN Events.description%TYPE,
        p_address IN Events.address%TYPE,
        p_categoryId IN Events.categoryId%TYPE,
        p_maxCapacity IN Events.maxCapacity%TYPE,
        p_startDate IN Events.startDate%TYPE,
        p_endDate IN Events.endDate%TYPE,
        p_eventId OUT Events.eventId%TYPE
    )
    IS
    BEGIN
        create_event(
            p_createdBy,
            p_title,
            p_description,
            p_address,
            p_categoryId,
            p_maxCapacity,
            p_startDate,
            p_endDate,
            p_eventId
        );
    EXCEPTION
        WHEN e_user_not_found
            OR e_invalid_capacity
            OR e_category_not_found THEN
            RAISE;
    END create_new_event;

    PROCEDURE edit_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_title IN Events.title%TYPE,
        p_description IN Events.description%TYPE,
        p_address IN Events.address%TYPE,
        p_categoryId IN Events.categoryId%TYPE,
        p_maxCapacity IN Events.maxCapacity%TYPE,
        p_startDate IN Events.startDate%TYPE,
        p_endDate IN Events.endDate%TYPE
    )
    IS
    BEGIN
        update_event(
            p_userId,
            p_eventId,
            p_title,
            p_description,
            p_address,
            p_categoryId,
            p_maxCapacity,
            p_startDate,
            p_endDate
        );
    EXCEPTION
        WHEN e_event_not_found
            OR e_edit_not_allowed
            OR e_invalid_capacity
            OR e_category_not_found THEN
            RAISE;
    END edit_event;

    PROCEDURE remove_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    )
    IS
    BEGIN
        delete_event(p_userId, p_eventId);
    EXCEPTION
        WHEN e_event_not_found
            OR e_delete_not_allowed THEN
            RAISE;
    END remove_event;

    PROCEDURE get_details (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_event(p_userId, p_eventId, p_result);
    EXCEPTION
        WHEN e_event_not_found THEN
            RAISE;
    END get_details;

    PROCEDURE get_feed (
        p_userId IN Users.userId%TYPE,
        p_search IN VARCHAR2,
        p_categoryId IN Events.categoryId%TYPE,
        p_eventStatus IN VARCHAR2,
        p_availableOnly IN NUMBER,
        p_userStatus IN VARCHAR2,
        p_sortBy IN VARCHAR2,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_events(
            p_userId,
            p_search,
            p_categoryId,
            p_eventStatus,
            p_availableOnly,
            p_userStatus,
            p_sortBy,
            p_result
        );
    EXCEPTION
        WHEN e_user_not_found THEN
            RAISE;
    END get_feed;

    PROCEDURE get_categories (
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_event_categories(p_result);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END get_categories;

    PROCEDURE get_created (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_created_events(p_userId, p_result);
    EXCEPTION
        WHEN e_user_not_found THEN
            RAISE;
    END get_created;

    PROCEDURE get_joined (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_joined_events(p_userId, p_result);
    EXCEPTION
        WHEN e_user_not_found THEN
            RAISE;
    END get_joined;

    PROCEDURE get_archived (
        p_userId IN Users.userId%TYPE,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_archived_events(p_userId, p_result);
    EXCEPTION
        WHEN e_user_not_found THEN
            RAISE;
    END get_archived;

END event_management_pkg;
/

-- participation_management_pkg

CREATE OR REPLACE PACKAGE participation_pkg IS

    -- Functions
    FUNCTION get_status (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    ) RETURN VARCHAR2;

    FUNCTION is_organizer (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER;

    FUNCTION get_attended_count (
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER;

    -- Procedures
    PROCEDURE join_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    );

    PROCEDURE leave_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    );

    PROCEDURE remove_user (
        p_organizerId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_participantId IN Users.userId%TYPE
    );

    PROCEDURE get_participants (
        p_eventId IN Events.eventId%TYPE,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE check_in (
        p_organizerId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_participantId IN Users.userId%TYPE
    );

    PROCEDURE undo_check_in (
        p_organizerId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_participantId IN Users.userId%TYPE
    );

    PROCEDURE archive (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    );

    PROCEDURE restore (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    );

END participation_pkg;
/

CREATE OR REPLACE PACKAGE BODY participation_pkg IS
    e_user_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_user_not_found, -20011);

    e_event_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_event_not_found, -20023);

    e_event_ended EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_event_ended, -20026);

    e_already_registered EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_already_registered, -20027);

    e_event_full EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_event_full, -20028);

    e_registration_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_registration_not_found, -20031);

    e_checkin_not_available EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_checkin_not_available, -20037);

    e_already_attended EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_already_attended, -20038);

    e_not_attended EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_not_attended, -20040);

    e_already_archived EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_already_archived, -20041);

    e_not_archived EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_not_archived, -20042);

    -- Functions
    FUNCTION get_status (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    ) RETURN VARCHAR2
    IS
    BEGIN
        RETURN get_user_event_status(p_userId, p_eventId);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END get_status;

    FUNCTION is_organizer (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER
    IS
    BEGIN
        RETURN is_event_organizer(p_userId, p_eventId);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END is_organizer;

    FUNCTION get_attended_count (
        p_eventId IN Events.eventId%TYPE
    ) RETURN NUMBER
    IS
    BEGIN
        RETURN get_attendance_count(p_eventId);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END get_attended_count;

    -- Procedures
    PROCEDURE join_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    )
    IS
    BEGIN
        register_user(p_userId, p_eventId);
    EXCEPTION
        WHEN e_user_not_found
            OR e_event_not_found
            OR e_event_ended
            OR e_already_registered
            OR e_event_full THEN
            RAISE;
    END join_event;

    PROCEDURE leave_event (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    )
    IS
    BEGIN
        cancel_registration(p_userId, p_eventId);
    EXCEPTION
        WHEN e_event_not_found
            OR e_event_ended
            OR e_registration_not_found THEN
            RAISE;
    END leave_event;

    PROCEDURE remove_user (
        p_organizerId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_participantId IN Users.userId%TYPE
    )
    IS
    BEGIN
        remove_participant(
            p_organizerId,
            p_eventId,
            p_participantId
        );
    EXCEPTION
        WHEN e_event_not_found
            OR e_event_ended
            OR e_registration_not_found THEN
            RAISE;
    END remove_user;

    PROCEDURE get_participants (
        p_eventId IN Events.eventId%TYPE,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_event_participants(p_eventId, p_result);
    EXCEPTION
        WHEN e_event_not_found THEN
            RAISE;
    END get_participants;

    PROCEDURE check_in (
        p_organizerId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_participantId IN Users.userId%TYPE
    )
    IS
    BEGIN
        confirm_attendance(
            p_organizerId,
            p_eventId,
            p_participantId
        );
    EXCEPTION
        WHEN e_event_not_found
            OR e_checkin_not_available
            OR e_already_attended
            OR e_registration_not_found THEN
            RAISE;
    END check_in;

    PROCEDURE undo_check_in (
        p_organizerId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE,
        p_participantId IN Users.userId%TYPE
    )
    IS
    BEGIN
        undo_attendance(
            p_organizerId,
            p_eventId,
            p_participantId
        );
    EXCEPTION
        WHEN e_event_not_found
            OR e_checkin_not_available
            OR e_not_attended THEN
            RAISE;
    END undo_check_in;

    PROCEDURE archive (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    )
    IS
    BEGIN
        archive_event(p_userId, p_eventId);
    EXCEPTION
        WHEN e_registration_not_found
            OR e_already_archived THEN
            RAISE;
    END archive;

    PROCEDURE restore (
        p_userId IN Users.userId%TYPE,
        p_eventId IN Events.eventId%TYPE
    )
    IS
    BEGIN
        unarchive_event(p_userId, p_eventId);
    EXCEPTION
        WHEN e_registration_not_found
            OR e_not_archived THEN
            RAISE;
    END restore;

END participation_pkg;
/

-- reporting_pkg

CREATE OR REPLACE PACKAGE reporting_pkg IS

    PROCEDURE get_history (
        p_eventId IN EventAudit.eventId%TYPE,
        p_result OUT SYS_REFCURSOR
    );

    PROCEDURE attendance_report (
        p_eventId IN Events.eventId%TYPE
    );

END reporting_pkg;
/

CREATE OR REPLACE PACKAGE BODY reporting_pkg IS

    e_event_not_found EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_event_not_found, -20023);

    e_report_not_available EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_report_not_available, -20043);

    PROCEDURE get_history (
        p_eventId IN EventAudit.eventId%TYPE,
        p_result OUT SYS_REFCURSOR
    )
    IS
    BEGIN
        get_event_history(p_eventId, p_result);
    EXCEPTION
        WHEN OTHERS THEN
            RAISE;
    END get_history;

    PROCEDURE attendance_report (
        p_eventId IN Events.eventId%TYPE
    )
    IS
    BEGIN
        generate_attendance_report(p_eventId);
    EXCEPTION
        WHEN e_event_not_found
            OR e_report_not_available THEN
            RAISE;
    END attendance_report;

END reporting_pkg;
/