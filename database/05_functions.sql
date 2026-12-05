CREATE OR REPLACE FUNCTION get_university_by_email (
    p_email IN Users.email%TYPE
) RETURN Universities.universityId%TYPE
IS
    v_email Users.email%TYPE;
    v_domain Universities.emailDomain%TYPE;
    v_universityId Universities.universityId%TYPE;
BEGIN
    v_email := LOWER(TRIM(p_email));
    
    IF v_email IS NULL OR NOT REGEXP_LIKE (
        v_email, '^[^@[:space:]]+@[^@[:space:]]+$'
    ) THEN
        RETURN NULL;
    END IF;
    
    v_domain := SUBSTR(v_email, INSTR(v_email, '@') + 1);
    
    SELECT universityId
    INTO v_universityId
    FROM Universities
    WHERE emailDomain = v_domain;
    
    RETURN v_universityId;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
END;
/

CREATE OR REPLACE FUNCTION get_user_by_email (
    p_email IN Users.email%TYPE
) RETURN Users.userId%TYPE
IS
    v_userId Users.userId%TYPE;
    v_email Users.email%TYPE;
BEGIN
    v_email := LOWER(TRIM(p_email));
    
    SELECT userId
    INTO v_userId
    FROM Users
    WHERE email = v_email;
    
    RETURN v_userId;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
END;
/

CREATE OR REPLACE FUNCTION get_user_by_studentId (
    p_studentId IN Users.studentId%TYPE,
    p_universityId IN Users.universityId%TYPE
) RETURN Users.userId%TYPE
IS
    v_studentId Users.studentId%TYPE;
    v_userId Users.userId%TYPE;
BEGIN
    v_studentId := TRIM(p_studentId);
    
    SELECT userId
    INTO v_userId
    FROM Users
    WHERE studentId = v_studentId
    AND universityId = p_universityId;
    
    RETURN v_userId;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
END;
/

CREATE OR REPLACE FUNCTION get_event_status (
    p_eventId IN Events.eventId%TYPE
) RETURN VARCHAR2
IS
    v_start Events.startDate%TYPE;
    v_end Events.endDate%TYPE;
BEGIN
    SELECT startDate, endDate
    INTO v_start, v_end
    FROM Events
    WHERE eventId = p_eventId;
    
    IF LOCALTIMESTAMP < v_start THEN
        RETURN 'UPCOMING';
    ELSIF LOCALTIMESTAMP >= v_start AND LOCALTIMESTAMP < v_end THEN
        RETURN 'ONGOING';
    ELSE
        RETURN 'COMPLETED';
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
END;
/

CREATE OR REPLACE FUNCTION get_participant_count (
    p_eventId IN Events.eventId%TYPE
) RETURN NUMBER
IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_count
    FROM UserEvents
    WHERE eventId = p_eventId AND cancelledAt IS NULL;
    
    RETURN v_count;
EXCEPTION
    WHEN OTHERS THEN
        RAISE;
END;
/

CREATE OR REPLACE FUNCTION get_attendance_count (
    p_eventId IN Events.eventId%TYPE
) RETURN NUMBER
IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_count
    FROM UserEvents ue
    JOIN Events e ON ue.eventId = e.eventId
    WHERE ue.eventId = p_eventId
    AND ue.attendedAt IS NOT NULL
    AND ue.cancelledAt IS NULL
    AND ue.userId <> e.createdBy;
    
    RETURN v_count;
EXCEPTION
    WHEN OTHERS THEN
        RAISE;
END;
/

CREATE OR REPLACE FUNCTION is_event_full (
    p_eventId IN Events.eventId%TYPE
) RETURN NUMBER
IS
    v_participant_count NUMBER;
    v_capacity Events.maxCapacity%TYPE;
BEGIN
    SELECT maxCapacity
    INTO v_capacity
    FROM Events
    WHERE eventId = p_eventId;

    IF v_capacity IS NULL THEN
        RETURN 0;
    END IF;

    v_participant_count := get_participant_count(p_eventId);

    IF v_participant_count >= v_capacity THEN
        RETURN 1;
    ELSE
        RETURN 0;
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
END;
/

CREATE OR REPLACE FUNCTION get_user_event_status (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE
) RETURN VARCHAR2
IS
    v_createdBy Events.createdBy%TYPE;
    v_attendedAt UserEvents.attendedAt%TYPE;
    v_cancelledAt UserEvents.cancelledAt%TYPE;
    v_event_status VARCHAR2(20);
BEGIN
    SELECT createdBy
    INTO v_createdBy
    FROM Events
    WHERE eventId = p_eventId;
    
    IF v_createdBy = p_userId THEN
        RETURN 'ORGANIZER';
    END IF;
    BEGIN
        SELECT attendedAt, cancelledAt
        INTO v_attendedAt, v_cancelledAt
        FROM UserEvents
        WHERE userId = p_userId
        AND eventId = p_eventId;
        
        IF v_cancelledAt IS NOT NULL THEN
            RETURN 'CANCELLED';
        END IF;
        IF v_attendedAt IS NOT NULL THEN
            RETURN 'ATTENDED';
        END IF;
        
        v_event_status := get_event_status(p_eventId);
        
        IF v_event_status = 'COMPLETED' THEN
            RETURN 'MISSED';
        END IF;
        
        RETURN 'JOINED';
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RETURN 'NOT_REGISTERED';
    END;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
END;
/

CREATE OR REPLACE FUNCTION is_event_organizer (
    p_userId IN Users.userId%TYPE,
    p_eventId IN Events.eventId%TYPE
) RETURN NUMBER
IS
    v_createdBy Events.createdBy%TYPE;
BEGIN
    SELECT createdBy
    INTO v_createdBy
    FROM Events
    WHERE eventId = p_eventId;
    
    IF v_createdBy = p_userId THEN
        RETURN 1;
    ELSE
        RETURN 0;
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN NULL;
END;
/