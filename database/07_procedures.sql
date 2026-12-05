-- User Management

CREATE OR REPLACE PROCEDURE parse_full_name (
    p_fullname IN VARCHAR2,
    p_firstname OUT Users.firstname%TYPE,
    p_lastname OUT Users.lastname%TYPE
)
IS
    v_fullname VARCHAR2(4000);
    v_firstname VARCHAR2(4000);
    v_lastname VARCHAR2(4000);
    v_spacePosition NUMBER;
BEGIN
    v_fullname := TRIM(
        REGEXP_REPLACE(p_fullname, '[[:space:]]+', ' ')
    );

    IF v_fullname IS NULL THEN
        RAISE_APPLICATION_ERROR(-20001, 'Full name is required.');
    END IF;

    v_spacePosition := INSTR(v_fullname, ' ');

    IF v_spacePosition = 0 THEN
        v_firstname := v_fullname;
        v_lastname := NULL;
    ELSE
        v_firstname := SUBSTR(v_fullname, 1, v_spacePosition - 1);
        v_lastname := SUBSTR(v_fullname, v_spacePosition + 1);
    END IF;

    IF LENGTH(v_firstname) > 50 THEN
        RAISE_APPLICATION_ERROR(-20002, 'First name is too long.');
    END IF;

    IF LENGTH(v_lastname) > 50 THEN
        RAISE_APPLICATION_ERROR(-20003, 'Last name is too long.');
    END IF;

    p_firstname := v_firstname;
    p_lastname := v_lastname;
END;
/

CREATE OR REPLACE PROCEDURE create_user (
    p_fullname IN VARCHAR2,
    p_email IN Users.email%TYPE,
    p_studentId IN Users.studentId%TYPE,
    p_userId OUT Users.userId%TYPE
)
IS
    v_firstname Users.firstname%TYPE;
    v_lastname Users.lastname%TYPE;
    v_email VARCHAR2(32700);
    v_studentId VARCHAR2(32700);
    v_universityId Universities.universityId%TYPE;
BEGIN
    v_email := LOWER(TRIM(p_email));
    v_studentId := TRIM(p_studentId);

    IF v_studentId IS NULL THEN
        RAISE_APPLICATION_ERROR(-20004, 'Student ID is required.');
    END IF;

    IF LENGTHB(v_email) > 255 OR LENGTHB(v_studentId) > 20 THEN
        RAISE_APPLICATION_ERROR(-20009, 'Email or Student ID is too long.');
    END IF;

    v_universityId := get_university_by_email(v_email);

    IF v_universityId IS NULL THEN
        RAISE_APPLICATION_ERROR(-20005, 'Invalid email or unsupported university.');
    END IF;

    IF get_user_by_email(v_email) IS NOT NULL THEN
        RAISE_APPLICATION_ERROR(-20006, 'Email is already registered.');
    END IF;

    IF get_user_by_studentId(v_studentId, v_universityId) IS NOT NULL THEN
        RAISE_APPLICATION_ERROR(-20007, 'Student ID is already registered.');
    END IF;

    parse_full_name(p_fullname, v_firstname, v_lastname);

    INSERT INTO Users (
        studentId,
        email,
        firstname,
        lastname,
        universityId
    ) VALUES (
        v_studentId,
        v_email,
        v_firstname,
        v_lastname,
        v_universityId
    )
    RETURNING userId INTO p_userId;

EXCEPTION
    WHEN DUP_VAL_ON_INDEX THEN
        RAISE_APPLICATION_ERROR(-20008, 'User already exists.');
END;
/

CREATE OR REPLACE PROCEDURE identify_user (
    p_fullname IN VARCHAR2,
    p_email IN Users.email%TYPE,
    p_studentId IN Users.studentId%TYPE,
    p_userId OUT Users.userId%TYPE
)
IS
    v_email VARCHAR2(32700);
    v_studentId VARCHAR2(32700);
    v_universityId Universities.universityId%TYPE;
    v_userByEmail Users.userId%TYPE;
    v_userByStudentId Users.userId%TYPE;
BEGIN
    v_email := LOWER(TRIM(p_email));
    v_studentId := TRIM(p_studentId);

    IF TRIM(REGEXP_REPLACE(p_fullname, '[[:space:]]+', ' ')) IS NULL THEN
        RAISE_APPLICATION_ERROR(-20001, 'Full name is required.');
    END IF;

    IF v_studentId IS NULL THEN
        RAISE_APPLICATION_ERROR(-20004, 'Student ID is required.');
    END IF;

    IF LENGTHB(v_email) > 255 OR LENGTHB(v_studentId) > 20 THEN
        RAISE_APPLICATION_ERROR(-20009, 'Email or Student ID is too long.');
    END IF;

    v_universityId := get_university_by_email(v_email);

    IF v_universityId IS NULL THEN
        RAISE_APPLICATION_ERROR(-20005, 'Invalid email or unsupported university.');
    END IF;

    v_userByEmail := get_user_by_email(v_email);

    v_userByStudentId := get_user_by_studentId(
        v_studentId,
        v_universityId
    );

    IF v_userByEmail IS NULL AND v_userByStudentId IS NULL THEN

        create_user(
            p_fullname,
            v_email,
            v_studentId,
            p_userId
        );

    ELSIF v_userByEmail = v_userByStudentId THEN

        p_userId := v_userByEmail;

    ELSE
        RAISE_APPLICATION_ERROR(
            -20010,
            'Email and Student ID do not match.'
        );
    END IF;
END;
/

CREATE OR REPLACE PROCEDURE get_user (
    p_userId IN Users.userId%TYPE,
    p_result OUT SYS_REFCURSOR
)
IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_count
    FROM Users
    WHERE userId = p_userId;

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
    END IF;

    OPEN p_result FOR
        SELECT
            u.userId,
            u.studentId,
            u.email,
            u.firstname,
            u.lastname,
            u.bio,
            u.gender,
            u.dateOfBirth,
            u.universityId,
            un.name AS universityName,
            u.thought,
            u.major,
            u.semester,
            u.createdAt
        FROM Users u
        JOIN Universities un
            ON u.universityId = un.universityId
        WHERE u.userId = p_userId;
END;
/

CREATE OR REPLACE PROCEDURE update_user (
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
    v_firstname Users.firstname%TYPE;
    v_lastname Users.lastname%TYPE;
BEGIN
    parse_full_name(p_fullname, v_firstname, v_lastname);

    IF p_semester IS NOT NULL AND
        (p_semester NOT BETWEEN 1 AND 24
         OR p_semester <> TRUNC(p_semester)) THEN
        RAISE_APPLICATION_ERROR(-20012, 'Invalid semester.');
    END IF;

    IF p_dateOfBirth > TRUNC(SYSDATE) THEN
        RAISE_APPLICATION_ERROR(-20013, 'Invalid date of birth.');
    END IF;

    UPDATE Users
    SET
        firstname = v_firstname,
        lastname = v_lastname,
        bio = TRIM(p_bio),
        gender = TRIM(p_gender),
        dateOfBirth = p_dateOfBirth,
        thought = TRIM(p_thought),
        major = TRIM(p_major),
        semester = p_semester
    WHERE userId = p_userId;

    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
    END IF;
END;
/

-- Event Management

CREATE OR REPLACE PROCEDURE create_event (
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
    v_startDate Events.startDate%TYPE;
    v_endDate Events.endDate%TYPE;
    v_count NUMBER;
BEGIN
    IF TRIM(p_title) IS NULL THEN
        RAISE_APPLICATION_ERROR(-20014, 'Event title is required.');
    END IF;

    IF p_maxCapacity IS NOT NULL AND
        (p_maxCapacity <= 0
         OR p_maxCapacity > 99999
         OR p_maxCapacity <> TRUNC(p_maxCapacity)) THEN
        RAISE_APPLICATION_ERROR(-20015, 'Invalid event capacity.');
    END IF;

    SELECT COUNT(*)
    INTO v_count
    FROM Users
    WHERE userId = p_createdBy;

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
    END IF;

    SELECT COUNT(*)
    INTO v_count
    FROM EventCategory
    WHERE categoryId = p_categoryId;

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20016, 'Event category not found.');
    END IF;

    v_startDate := NVL(p_startDate, LOCALTIMESTAMP);

    v_endDate := NVL(
        p_endDate,
        v_startDate + INTERVAL '12' HOUR
    );

    IF v_endDate <= v_startDate THEN
        RAISE_APPLICATION_ERROR(
            -20017,
            'End date must be after start date.'
        );
    END IF;

    IF v_endDate <= LOCALTIMESTAMP THEN
        RAISE_APPLICATION_ERROR(
            -20018,
            'Cannot create a completed event.'
        );
    END IF;

    audit_context_pkg.set_context(p_createdBy, 'CREATE');

    BEGIN
        INSERT INTO Events (
            title,
            description,
            address,
            startDate,
            endDate,
            categoryId,
            maxCapacity,
            createdBy
        ) VALUES (
            TRIM(p_title),
            TRIM(p_description),
            TRIM(p_address),
            v_startDate,
            v_endDate,
            p_categoryId,
            p_maxCapacity,
            p_createdBy
        )
        RETURNING eventId INTO p_eventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;
END;
/

CREATE OR REPLACE PROCEDURE update_event (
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
    v_event Events%ROWTYPE;
    v_count NUMBER;
    v_participantCount NUMBER;
    v_startDate Events.startDate%TYPE;
    v_endDate Events.endDate%TYPE;
BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId
    FOR UPDATE;

    IF NVL(is_event_organizer(p_userId, p_eventId), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20019, 'Only the organizer can edit this event.');
    END IF;

    IF get_event_status(p_eventId) = 'COMPLETED' THEN
        RAISE_APPLICATION_ERROR(-20020, 'Cannot edit a completed event.');
    END IF;

    IF TRIM(p_title) IS NULL THEN
        RAISE_APPLICATION_ERROR(-20014, 'Event title is required.');
    END IF;

    SELECT COUNT(*)
    INTO v_count
    FROM EventCategory
    WHERE categoryId = p_categoryId;

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20016, 'Event category not found.');
    END IF;

    IF p_maxCapacity IS NOT NULL AND
        (p_maxCapacity <= 0
         OR p_maxCapacity > 99999
         OR p_maxCapacity <> TRUNC(p_maxCapacity)) THEN
        RAISE_APPLICATION_ERROR(-20015, 'Invalid event capacity.');
    END IF;

    v_participantCount := get_participant_count(p_eventId);

    IF p_maxCapacity IS NOT NULL AND
        p_maxCapacity < v_participantCount THEN
        RAISE_APPLICATION_ERROR(
            -20021,
            'Capacity cannot be lower than the current participant count.'
        );
    END IF;

    v_startDate := NVL(p_startDate, v_event.startDate);
    v_endDate := NVL(p_endDate, v_event.endDate);

    IF v_endDate <= v_startDate THEN
        RAISE_APPLICATION_ERROR(-20017, 'End date must be after start date.');
    END IF;

    IF v_endDate <= LOCALTIMESTAMP THEN
        RAISE_APPLICATION_ERROR(-20022, 'End date must be in the future.');
    END IF;

    audit_context_pkg.set_context(p_userId, 'UPDATE');

    BEGIN
        UPDATE Events
        SET
            title = TRIM(p_title),
            description = TRIM(p_description),
            address = TRIM(p_address),
            categoryId = p_categoryId,
            maxCapacity = p_maxCapacity,
            startDate = v_startDate,
            endDate = v_endDate
        WHERE eventId = p_eventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
END;
/

CREATE OR REPLACE PROCEDURE delete_event (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE
)
IS
    v_event Events%ROWTYPE;
BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId
    FOR UPDATE;

    IF NVL(is_event_organizer(p_userId, p_eventId), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(
            -20024,
            'Only the organizer can delete this event.'
        );
    END IF;

    IF get_event_status(p_eventId) = 'COMPLETED' THEN
        RAISE_APPLICATION_ERROR(
            -20025,
            'Cannot delete a completed event.'
        );
    END IF;

    SAVEPOINT sp_delete_event_audit;
    audit_context_pkg.set_context(p_userId, 'DELETE');

    BEGIN
        DELETE FROM UserEvents
        WHERE eventId = p_eventId;

        DELETE FROM Events
        WHERE eventId = p_eventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            ROLLBACK TO sp_delete_event_audit;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
END;
/

CREATE OR REPLACE PROCEDURE get_event (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE,
    p_result OUT SYS_REFCURSOR
)
IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_count
    FROM Events
    WHERE eventId = p_eventId;

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
    END IF;

    OPEN p_result FOR
        SELECT
            e.eventId,
            e.title,
            e.description,
            e.address,
            e.startDate,
            e.endDate,
            e.createdAt,
            e.categoryId,
            c.name AS categoryName,
            e.maxCapacity,
            e.createdBy,
            u.firstname AS organizerFirstname,
            u.lastname AS organizerLastname,
            get_event_status(e.eventId) AS eventStatus,
            get_participant_count(e.eventId) AS participantCount,
            get_attendance_count(e.eventId) AS attendanceCount,
            is_event_full(e.eventId) AS isFull,
            get_user_event_status(p_userId, e.eventId) AS userStatus,
            ue.registrationNumber,
            ue.registeredAt,
            ue.attendedAt,
            ue.cancelledAt,
            ue.isVisible
        FROM Events e
        JOIN EventCategory c
            ON e.categoryId = c.categoryId
        JOIN Users u
            ON e.createdBy = u.userId
        LEFT JOIN UserEvents ue
            ON e.eventId = ue.eventId
            AND ue.userId = p_userId
        WHERE e.eventId = p_eventId;
END;
/

CREATE OR REPLACE PROCEDURE get_events (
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
    v_userId Users.userId%TYPE;
BEGIN
    SELECT userId
    INTO v_userId
    FROM Users
    WHERE userId = p_userId;
    
    OPEN p_result FOR
        SELECT *
        FROM (
            SELECT
                e.eventId,
                e.title,
                e.description,
                e.address,
                e.startDate,
                e.endDate,
                e.createdAt,
                e.categoryId,
                c.name AS categoryName,
                e.maxCapacity,
                e.createdBy,
                u.firstname AS organizerFirstname,
                u.lastname AS organizerLastname,
                get_event_status(e.eventId) AS eventStatus,
                get_participant_count(e.eventId) AS participantCount,
                is_event_full(e.eventId) AS isFull,
                get_user_event_status(
                    p_userId, e.eventId
                ) AS userStatus
            FROM Events e
            JOIN EventCategory c
                ON e.categoryId = c.categoryId
            JOIN Users u
                ON e.createdBy = u.userId
            WHERE
                (p_search IS NULL OR
                 LOWER(e.title) LIKE
                 '%' || LOWER(TRIM(p_search)) || '%')
            AND
                (p_categoryId IS NULL OR
                 e.categoryId = p_categoryId)
        ) ev
        WHERE
            (p_eventStatus IS NULL OR
             ev.eventStatus = UPPER(p_eventStatus))
        AND
            (NVL(p_availableOnly, 0) = 0 OR
             (ev.isFull = 0 AND
              ev.eventStatus <> 'COMPLETED'))
        AND
            (p_userStatus IS NULL OR
             ev.userStatus = UPPER(p_userStatus))
        ORDER BY
            CASE
                WHEN p_sortBy = 'START_DATE'
                THEN ev.startDate
            END ASC,
            ev.createdAt DESC,
            ev.eventId DESC;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
END;
/

CREATE OR REPLACE PROCEDURE get_event_categories (
    p_result OUT SYS_REFCURSOR
)
IS
BEGIN
    OPEN p_result FOR
        SELECT
            categoryId,
            name,
            description
        FROM EventCategory
        ORDER BY name ASC;
END;
/

CREATE OR REPLACE PROCEDURE get_created_events (
    p_userId IN Users.userId%TYPE,
    p_result OUT SYS_REFCURSOR
)
IS
    v_userId Users.userId%TYPE;
BEGIN
    SELECT userId
    INTO v_userId
    FROM Users
    WHERE userId = p_userId;
    
    OPEN p_result FOR
        SELECT
            e.eventId,
            e.title,
            e.description,
            e.address,
            e.startDate,
            e.endDate,
            e.createdAt,
            e.categoryId,
            c.name AS categoryName,
            e.maxCapacity,
            e.createdBy,
            u.firstname AS organizerFirstname,
            u.lastname AS organizerLastname,
            get_event_status(e.eventId) AS eventStatus,
            get_participant_count(e.eventId) AS participantCount,
            is_event_full(e.eventId) AS isFull,
            'ORGANIZER' AS userStatus
        FROM Events e
        JOIN EventCategory c
            ON e.categoryId = c.categoryId
        JOIN Users u
            ON e.createdBy = u.userId
        JOIN UserEvents ue
            ON e.eventId = ue.eventId
            AND ue.userId = p_userId
        WHERE e.createdBy = p_userId
            AND ue.isVisible = 1
            AND ue.cancelledAt IS NULL
        ORDER BY e.createdAt DESC, e.eventId DESC;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
END;
/

CREATE OR REPLACE PROCEDURE get_joined_events (
    p_userId IN Users.userId%TYPE,
    p_result OUT SYS_REFCURSOR
)
IS
    v_userId Users.userId%TYPE;
BEGIN
    SELECT userId
    INTO v_userId
    FROM Users
    WHERE userId = p_userId;
    
    OPEN p_result FOR
        SELECT
            e.eventId,
            e.title,
            e.description,
            e.address,
            e.startDate,
            e.endDate,
            e.createdAt,
            e.categoryId,
            c.name AS categoryName,
            e.maxCapacity,
            e.createdBy,
            u.firstname AS organizerFirstname,
            u.lastname AS organizerLastname,
            get_event_status(e.eventId) AS eventStatus,
            get_participant_count(e.eventId) AS participantCount,
            is_event_full(e.eventId) AS isFull,
            get_user_event_status(p_userId, e.eventId) AS userStatus
        FROM Events e
        JOIN EventCategory c
            ON e.categoryId = c.categoryId
        JOIN Users u
            ON e.createdBy = u.userId
        JOIN UserEvents ue
            ON e.eventId = ue.eventId
            AND ue.userId = p_userId
        WHERE e.createdBy <> p_userId
            AND ue.isVisible = 1
            AND ue.cancelledAt IS NULL
        ORDER BY e.createdAt DESC, e.eventId DESC;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
END;
/

CREATE OR REPLACE PROCEDURE get_archived_events (
    p_userId IN Users.userId%TYPE,
    p_result OUT SYS_REFCURSOR
)
IS
    v_userId Users.userId%TYPE;
BEGIN
    SELECT userId
    INTO v_userId
    FROM Users
    WHERE userId = p_userId;
    
    OPEN p_result FOR
        SELECT
            e.eventId,
            e.title,
            e.description,
            e.address,
            e.startDate,
            e.endDate,
            e.createdAt,
            e.categoryId,
            c.name AS categoryName,
            e.maxCapacity,
            e.createdBy,
            u.firstname AS organizerFirstname,
            u.lastname AS organizerLastname,
            get_event_status(e.eventId) AS eventStatus,
            get_participant_count(e.eventId) AS participantCount,
            is_event_full(e.eventId) AS isFull,
            get_user_event_status(p_userId, e.eventId) AS userStatus
        FROM Events e
        JOIN EventCategory c
            ON e.categoryId = c.categoryId
        JOIN Users u
            ON e.createdBy = u.userId
        JOIN UserEvents ue
            ON e.eventId = ue.eventId
            AND ue.userId = p_userId
        WHERE ue.isVisible = 0
            AND ue.cancelledAt IS NULL
        ORDER BY e.createdAt DESC, e.eventId DESC;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
END;
/

-- Participation Management

CREATE OR REPLACE PROCEDURE register_user (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE
)
IS
    v_event Events%ROWTYPE;
    v_userStatus VARCHAR2(30);
    v_count NUMBER;
BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId
    FOR UPDATE;

    SELECT COUNT(*)
    INTO v_count
    FROM Users
    WHERE userId = p_userId;

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20011, 'User not found.');
    END IF;

    IF get_event_status(p_eventId) = 'COMPLETED' THEN
        RAISE_APPLICATION_ERROR(-20026, 'Event has already ended.');
    END IF;

    v_userStatus := get_user_event_status(
        p_userId,
        p_eventId
    );

    IF v_userStatus IN ('ORGANIZER', 'JOINED', 'ATTENDED') THEN
        RAISE_APPLICATION_ERROR(-20027, 'User is already registered.');
    END IF;

    IF is_event_full(p_eventId) = 1 THEN
        RAISE_APPLICATION_ERROR(-20028, 'Event is full.');
    END IF;

    audit_context_pkg.set_context(p_userId, 'REGISTER');

    BEGIN
        IF v_userStatus = 'CANCELLED' THEN

            UPDATE UserEvents
            SET
                registeredAt = CURRENT_TIMESTAMP,
                cancelledAt = NULL,
                attendedAt = NULL,
                isVisible = 1,
                registrationNumber = registration_seq.NEXTVAL
            WHERE userId = p_userId
                AND eventId = p_eventId;

        ELSE

            INSERT INTO UserEvents (
                userId,
                eventId,
                registrationNumber
            ) VALUES (
                p_userId,
                p_eventId,
                registration_seq.NEXTVAL
            );

        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');

    WHEN DUP_VAL_ON_INDEX THEN
        RAISE_APPLICATION_ERROR(-20027, 'User is already registered.');
END;
/

CREATE OR REPLACE PROCEDURE cancel_registration (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE
)
IS
    v_event Events%ROWTYPE;
    v_userStatus VARCHAR2(30);
BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId
    FOR UPDATE;

    v_userStatus := get_user_event_status(
        p_userId,
        p_eventId
    );

    IF v_userStatus = 'ORGANIZER' THEN
        RAISE_APPLICATION_ERROR(
            -20029,
            'Organizer cannot cancel registration.'
        );
    END IF;

    IF get_event_status(p_eventId) = 'COMPLETED' THEN
        RAISE_APPLICATION_ERROR(
            -20026,
            'Event has already ended.'
        );
    END IF;

    IF v_userStatus = 'ATTENDED' THEN
        RAISE_APPLICATION_ERROR(
            -20030,
            'Cannot cancel registration after check-in.'
        );
    END IF;

    IF NVL(v_userStatus, 'NOT_REGISTERED') <> 'JOINED' THEN
        RAISE_APPLICATION_ERROR(
            -20031,
            'Active registration not found.'
        );
    END IF;

    audit_context_pkg.set_context(p_userId, 'CANCEL');

    BEGIN
        UPDATE UserEvents
        SET cancelledAt = CURRENT_TIMESTAMP
        WHERE userId = p_userId
            AND eventId = p_eventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
END;
/

CREATE OR REPLACE PROCEDURE remove_participant (
    p_organizerId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE,
    p_participantId IN Users.userId%TYPE
)
IS
    v_event Events%ROWTYPE;
    v_userStatus VARCHAR2(30);
BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId
    FOR UPDATE;

    IF NVL(is_event_organizer(p_organizerId, p_eventId), 0) <> 1 THEN
        RAISE_APPLICATION_ERROR(
            -20032,
            'Only the organizer can remove participants.'
        );
    END IF;

    IF p_participantId = p_organizerId THEN
        RAISE_APPLICATION_ERROR(
            -20033,
            'Organizer cannot remove themselves.'
        );
    END IF;

    IF get_event_status(p_eventId) = 'COMPLETED' THEN
        RAISE_APPLICATION_ERROR(-20026, 'Event has already ended.');
    END IF;

    v_userStatus := get_user_event_status(
        p_participantId,
        p_eventId
    );

    IF v_userStatus = 'ATTENDED' THEN
        RAISE_APPLICATION_ERROR(
            -20034,
            'Cannot remove a participant after check-in.'
        );
    END IF;

    IF NVL(v_userStatus, 'NOT_REGISTERED') <> 'JOINED' THEN
        RAISE_APPLICATION_ERROR(
            -20031,
            'Active registration not found.'
        );
    END IF;

    audit_context_pkg.set_context(p_organizerId, 'REMOVE');

    BEGIN
        UPDATE UserEvents
        SET cancelledAt = CURRENT_TIMESTAMP
        WHERE userId = p_participantId
            AND eventId = p_eventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
END;
/

CREATE OR REPLACE PROCEDURE get_event_participants (
    p_eventId IN Events.eventId%TYPE,
    p_result OUT SYS_REFCURSOR
)
IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_count
    FROM Events
    WHERE eventId = p_eventId;

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
    END IF;

    OPEN p_result FOR
        SELECT
            u.userId,
            u.firstname,
            u.lastname,
            un.name AS universityName,
            ue.registrationNumber,
            ue.registeredAt,
            ue.attendedAt,
            get_user_event_status(
                u.userId, e.eventId
            ) AS userStatus
        FROM UserEvents ue
        JOIN Users u
            ON ue.userId = u.userId
        JOIN Universities un
            ON u.universityId = un.universityId
        JOIN Events e
            ON ue.eventId = e.eventId
        WHERE ue.eventId = p_eventId
            AND ue.cancelledAt IS NULL
        ORDER BY
            CASE
                WHEN u.userId = e.createdBy THEN 0
                ELSE 1
            END,
            u.firstname ASC,
            u.lastname ASC,
            u.userId ASC;
END;
/

CREATE OR REPLACE PROCEDURE confirm_attendance (
    p_organizerId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE,
    p_participantId IN Users.userId%TYPE
)
IS
    v_event Events%ROWTYPE;
    v_userStatus VARCHAR2(30);
BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId
    FOR UPDATE;

    IF NVL(is_event_organizer(p_organizerId, p_eventId), 0) <> 1 THEN
        RAISE_APPLICATION_ERROR(
            -20035,
            'Only the organizer can confirm attendance.'
        );
    END IF;

    IF p_participantId = p_organizerId THEN
        RAISE_APPLICATION_ERROR(
            -20036,
            'Organizer cannot check in themselves.'
        );
    END IF;

    IF get_event_status(p_eventId) <> 'ONGOING' THEN
        RAISE_APPLICATION_ERROR(
            -20037,
            'Check-in is only available during the event.'
        );
    END IF;

    v_userStatus := get_user_event_status(
        p_participantId,
        p_eventId
    );

    IF v_userStatus = 'ATTENDED' THEN
        RAISE_APPLICATION_ERROR(
            -20038,
            'Participant is already checked in.'
        );
    END IF;

    IF NVL(v_userStatus, 'NOT_REGISTERED') <> 'JOINED' THEN
        RAISE_APPLICATION_ERROR(
            -20031,
            'Active registration not found.'
        );
    END IF;

    audit_context_pkg.set_context(p_organizerId, 'CHECKIN');

    BEGIN
        UPDATE UserEvents
        SET attendedAt = CURRENT_TIMESTAMP
        WHERE userId = p_participantId
            AND eventId = p_eventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
END;
/

CREATE OR REPLACE PROCEDURE undo_attendance (
    p_organizerId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE,
    p_participantId IN Users.userId%TYPE
)
IS
    v_event Events%ROWTYPE;
    v_userStatus VARCHAR2(30);
BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId
    FOR UPDATE;

    IF NVL(is_event_organizer(p_organizerId, p_eventId), 0) <> 1 THEN
        RAISE_APPLICATION_ERROR(
            -20039,
            'Only the organizer can undo attendance.'
        );
    END IF;

    IF get_event_status(p_eventId) <> 'ONGOING' THEN
        RAISE_APPLICATION_ERROR(
            -20037,
            'Attendance can only be changed during the event.'
        );
    END IF;

    v_userStatus := get_user_event_status(
        p_participantId,
        p_eventId
    );

    IF NVL(v_userStatus, 'NOT_REGISTERED') <> 'ATTENDED' THEN
        RAISE_APPLICATION_ERROR(
            -20040,
            'Participant is not checked in.'
        );
    END IF;

    audit_context_pkg.set_context(p_organizerId, 'UNDO_CHECKIN');

    BEGIN
        UPDATE UserEvents
        SET attendedAt = NULL
        WHERE userId = p_participantId
            AND eventId = p_eventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
END;
/

CREATE OR REPLACE PROCEDURE archive_event (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE
)
IS
    v_registration UserEvents%ROWTYPE;
BEGIN
    SELECT *
    INTO v_registration
    FROM UserEvents
    WHERE userId = p_userId
        AND eventId = p_eventId
        AND cancelledAt IS NULL
    FOR UPDATE;

    IF v_registration.isVisible = 0 THEN
        RAISE_APPLICATION_ERROR(
            -20041,
            'Event is already archived.'
        );
    END IF;

    audit_context_pkg.set_context(p_userId, 'HIDE');

    BEGIN
        UPDATE UserEvents
        SET isVisible = 0
        WHERE userEventId = v_registration.userEventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(
            -20031,
            'Active registration not found.'
        );
END;
/

CREATE OR REPLACE PROCEDURE unarchive_event (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE
)
IS
    v_registration UserEvents%ROWTYPE;
BEGIN
    SELECT *
    INTO v_registration
    FROM UserEvents
    WHERE userId = p_userId
        AND eventId = p_eventId
        AND cancelledAt IS NULL
    FOR UPDATE;

    IF v_registration.isVisible = 1 THEN
        RAISE_APPLICATION_ERROR(
            -20042,
            'Event is not archived.'
        );
    END IF;

    audit_context_pkg.set_context(p_userId, 'UNHIDE');

    BEGIN
        UPDATE UserEvents
        SET isVisible = 1
        WHERE userEventId = v_registration.userEventId;
    EXCEPTION
        WHEN OTHERS THEN
            audit_context_pkg.clear_context;
            RAISE;
    END;

    audit_context_pkg.clear_context;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(
            -20031,
            'Active registration not found.'
        );
END;
/

-- Audit & Reporting

CREATE OR REPLACE PROCEDURE get_event_history (
    p_eventId IN EventAudit.eventId%TYPE,
    p_result OUT SYS_REFCURSOR
)
IS
BEGIN
    OPEN p_result FOR
        SELECT
            a.auditId,
            a.tableName,
            a.targetRecordId,
            a.actionType,
            a.eventId,
            a.performedBy,
            u.firstname AS performedByFirstname,
            u.lastname AS performedByLastname,
            a.oldValue,
            a.newValue,
            a.changedAt
        FROM EventAudit a
        LEFT JOIN Users u
            ON a.performedBy = u.userId
        WHERE a.eventId = p_eventId
        ORDER BY a.changedAt DESC, a.auditId DESC;
END;
/

CREATE OR REPLACE PROCEDURE generate_attendance_report (
    p_eventId IN Events.eventId%TYPE
)
IS
    v_event Events%ROWTYPE;

    v_total NUMBER := 0;
    v_attended NUMBER := 0;
    v_notAttended NUMBER := 0;
    v_attendanceRate NUMBER := 0;

    CURSOR c_participants IS
        SELECT
            u.firstname,
            u.lastname,
            ue.registrationNumber,
            ue.attendedAt
        FROM UserEvents ue
        JOIN Users u
            ON ue.userId = u.userId
        WHERE ue.eventId = p_eventId
            AND ue.cancelledAt IS NULL
            AND ue.userId <> v_event.createdBy
        ORDER BY u.firstname, u.lastname;

BEGIN
    SELECT *
    INTO v_event
    FROM Events
    WHERE eventId = p_eventId;

    IF get_event_status(p_eventId) <> 'COMPLETED' THEN
        RAISE_APPLICATION_ERROR(
            -20043,
            'Attendance report is only available for completed events.'
        );
    END IF;

    DBMS_OUTPUT.PUT_LINE('ATTENDANCE REPORT');
    DBMS_OUTPUT.PUT_LINE('Event: ' || v_event.title);
    DBMS_OUTPUT.PUT_LINE('------------------------------');

    FOR participant IN c_participants LOOP

        v_total := v_total + 1;

        IF participant.attendedAt IS NOT NULL THEN
            v_attended := v_attended + 1;

            DBMS_OUTPUT.PUT_LINE(
                participant.firstname || ' ' ||
                participant.lastname || ' - ATTENDED'
            );
        ELSE
            v_notAttended := v_notAttended + 1;

            DBMS_OUTPUT.PUT_LINE(
                participant.firstname || ' ' ||
                participant.lastname || ' - MISSED'
            );
        END IF;

    END LOOP;

    IF v_total > 0 THEN
        v_attendanceRate := ROUND(
            v_attended / v_total * 100, 2
        );
    END IF;

    DBMS_OUTPUT.PUT_LINE('------------------------------');
    DBMS_OUTPUT.PUT_LINE('Total participants: ' || v_total);
    DBMS_OUTPUT.PUT_LINE('Attended: ' || v_attended);
    DBMS_OUTPUT.PUT_LINE('Missed: ' || v_notAttended);
    DBMS_OUTPUT.PUT_LINE('Attendance rate: ' ||
        v_attendanceRate || '%');

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20023, 'Event not found.');
END;
/