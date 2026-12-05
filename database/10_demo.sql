-- COMP214 - Term Project: Unicon
-- 10_demo.sql - Database demonstration
-- Run as UNICON after 01_tables.sql through 09_triggers.sql.
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 200
SET PAGESIZE 100
SET FEEDBACK ON
WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK

PROMPT === 01. DATABASE OVERVIEW ===
SELECT USER AS connected_as, SYSDATE AS run_on FROM dual;
SELECT 'UNIVERSITIES' AS table_name, COUNT(*) AS row_count FROM Universities
UNION ALL SELECT 'USERS', COUNT(*) FROM Users
UNION ALL SELECT 'EVENTCATEGORY', COUNT(*) FROM EventCategory
UNION ALL SELECT 'EVENTS', COUNT(*) FROM Events
UNION ALL SELECT 'USEREVENTS', COUNT(*) FROM UserEvents
UNION ALL SELECT 'EVENTAUDIT', COUNT(*) FROM EventAudit;
SELECT index_name, table_name FROM user_indexes WHERE index_name LIKE 'IDX_%' ORDER BY index_name;
SELECT sequence_name FROM user_sequences WHERE sequence_name = 'REGISTRATION_SEQ';

PROMPT === 02. FUNCTIONS AND PACKAGE ===
SELECT get_university_by_email('john.smith@my.centennialcollege.ca') AS university_id,
       get_user_by_email('john.smith@my.centennialcollege.ca') AS user_id
FROM dual;
SELECT eventId, title, get_event_status(eventId) AS status,
       get_participant_count(eventId) AS participants,
       get_attendance_count(eventId) AS attended,
       is_event_full(eventId) AS is_full
FROM Events ORDER BY eventId;
SELECT event_management_pkg.get_status(MIN(eventId)) AS package_status FROM Events;

PROMPT === READ-ONLY PROCEDURES (REF CURSORS) ===
VARIABLE demo_user NUMBER
VARIABLE demo_event NUMBER
VARIABLE demo_result REFCURSOR
BEGIN
    :demo_user := get_user_by_email('john.smith@my.centennialcollege.ca');
    SELECT MIN(eventId) INTO :demo_event FROM Events;
END;
/
EXEC get_user(:demo_user, :demo_result);
PRINT demo_result
EXEC get_event_categories(:demo_result);
PRINT demo_result
EXEC get_event(:demo_user, :demo_event, :demo_result);
PRINT demo_result

PROMPT === 03-09. USER, EVENTS, PARTICIPATION, ATTENDANCE, ARCHIVE, AUDIT AND ERRORS ===
DECLARE
    v_owner Users.userId%TYPE;
    v_student Users.userId%TYPE;
    v_identified Users.userId%TYPE;
    v_category EventCategory.categoryId%TYPE;
    v_event Events.eventId%TYPE;
    v_first_number UserEvents.registrationNumber%TYPE;
    v_second_number UserEvents.registrationNumber%TYPE;
    v_count NUMBER;
    v_email Users.email%TYPE := 'demo.' || LOWER(RAWTOHEX(SYS_GUID())) || '@my.centennialcollege.ca';
    v_studentId Users.studentId%TYPE := SUBSTR(RAWTOHEX(SYS_GUID()), 1, 20);
    PROCEDURE check_result(p_ok BOOLEAN, p_label VARCHAR2) IS
    BEGIN
        IF p_ok IS NULL OR NOT p_ok THEN
            RAISE_APPLICATION_ERROR(-20990, 'FAIL: ' || p_label);
        END IF;
        DBMS_OUTPUT.PUT_LINE('PASS: ' || p_label);
    END;
    PROCEDURE check_audit(p_table VARCHAR2, p_action VARCHAR2, p_actor NUMBER, p_expected NUMBER) IS
    BEGIN
        SELECT COUNT(*) INTO v_count FROM EventAudit
        WHERE eventId = v_event AND tableName = p_table
          AND actionType = p_action AND performedBy = p_actor;
        check_result(v_count = p_expected, p_table || ' ' || p_action || ' actor=' || p_actor);
    END;
BEGIN
    SAVEPOINT demo_start;
    v_owner := get_user_by_email('john.smith@my.centennialcollege.ca');
    SELECT MIN(categoryId) INTO v_category FROM EventCategory;
    check_result(v_owner IS NOT NULL AND v_category IS NOT NULL, 'Seed data available');

    create_user('Demo Student', v_email, v_studentId, v_student);
    identify_user('Demo Student', v_email, v_studentId, v_identified);
    check_result(v_student = v_identified, 'Create and identify user');
    update_user(v_student, 'Demo Student', 'Demo bio', NULL, NULL, NULL, 'Software Engineering', 3);
    SELECT COUNT(*) INTO v_count FROM Users WHERE userId = v_student AND semester = 3;
    check_result(v_count = 1, 'Update profile');

    create_event(v_owner, 'Demo Event', 'Database demonstration', 'Toronto',
        v_category, 2, LOCALTIMESTAMP - INTERVAL '1' HOUR,
        LOCALTIMESTAMP + INTERVAL '2' HOUR, v_event);
    check_result(get_user_event_status(v_owner, v_event) = 'ORGANIZER'
        AND get_participant_count(v_event) = 1, 'Organizer automatically registered');
    update_event(v_owner, v_event, 'Updated Demo Event', 'Demo', 'Toronto', v_category, 2, NULL, NULL);
    SELECT COUNT(*) INTO v_count FROM Events WHERE eventId = v_event AND title = 'Updated Demo Event';
    check_result(v_count = 1, 'Update event');
    check_result(event_management_pkg.get_status(v_event) = 'ONGOING', 'Event package returns ONGOING');

    register_user(v_student, v_event);
    check_result(get_user_event_status(v_student, v_event) = 'JOINED' AND is_event_full(v_event) = 1,
        'Register participant and capacity check');
    SELECT registrationNumber INTO v_first_number FROM UserEvents WHERE userId = v_student AND eventId = v_event;
    BEGIN
        register_user(v_student, v_event);
        RAISE_APPLICATION_ERROR(-20991, 'Expected duplicate registration error');
    EXCEPTION WHEN OTHERS THEN
        IF SQLCODE <> -20027 THEN RAISE; END IF;
        DBMS_OUTPUT.PUT_LINE('PASS: Duplicate registration rejected: ' || SQLERRM);
    END;
    BEGIN
        update_event(v_student, v_event, 'Unauthorized', NULL, NULL, v_category, 2, NULL, NULL);
        RAISE_APPLICATION_ERROR(-20991, 'Expected organizer permission error');
    EXCEPTION WHEN OTHERS THEN
        IF SQLCODE <> -20019 THEN RAISE; END IF;
        DBMS_OUTPUT.PUT_LINE('PASS: Unauthorized edit rejected: ' || SQLERRM);
    END;

    archive_event(v_student, v_event);
    SELECT COUNT(*) INTO v_count FROM UserEvents WHERE userId = v_student AND eventId = v_event AND isVisible = 0;
    check_result(v_count = 1 AND get_participant_count(v_event) = 2, 'Archive preserves registration');
    unarchive_event(v_student, v_event);
    SELECT COUNT(*) INTO v_count FROM UserEvents WHERE userId = v_student AND eventId = v_event AND isVisible = 1;
    check_result(v_count = 1, 'Restore archived event');
    cancel_registration(v_student, v_event);
    check_result(get_user_event_status(v_student, v_event) = 'CANCELLED', 'Cancel registration');
    register_user(v_student, v_event);
    SELECT registrationNumber INTO v_second_number FROM UserEvents WHERE userId = v_student AND eventId = v_event;
    check_result(v_second_number > v_first_number, 'Sequence used again in UPDATE');
    DBMS_OUTPUT.PUT_LINE('Registration numbers: ' || v_first_number || ' -> ' || v_second_number);
    confirm_attendance(v_owner, v_event, v_student);
    check_result(get_attendance_count(v_event) = 1 AND get_user_event_status(v_student, v_event) = 'ATTENDED', 'Check-in');
    undo_attendance(v_owner, v_event, v_student);
    check_result(get_attendance_count(v_event) = 0, 'Undo check-in');
    remove_participant(v_owner, v_event, v_student);
    check_result(get_user_event_status(v_student, v_event) = 'CANCELLED', 'Organizer removes participant');
    delete_event(v_owner, v_event);
    SELECT COUNT(*) INTO v_count FROM Events WHERE eventId = v_event;
    check_result(v_count = 0, 'Delete event');

    check_audit('EVENTS', 'CREATE', v_owner, 1);
    check_audit('EVENTS', 'UPDATE', v_owner, 1);
    check_audit('EVENTS', 'DELETE', v_owner, 1);
    check_audit('USEREVENTS', 'REGISTER', v_owner, 1);
    check_audit('USEREVENTS', 'REGISTER', v_student, 2);
    check_audit('USEREVENTS', 'HIDE', v_student, 1);
    check_audit('USEREVENTS', 'UNHIDE', v_student, 1);
    check_audit('USEREVENTS', 'CANCEL', v_student, 1);
    check_audit('USEREVENTS', 'CHECKIN', v_owner, 1);
    check_audit('USEREVENTS', 'UNDO_CHECKIN', v_owner, 1);
    check_audit('USEREVENTS', 'REMOVE', v_owner, 1);
    check_audit('USEREVENTS', 'DELETE', v_owner, 2);
    SELECT COUNT(*) INTO v_count FROM EventAudit WHERE eventId = v_event;
    check_result(v_count = 14, 'All 14 audit rows preserved after deletion');
    FOR r IN (SELECT tableName, actionType, performedBy FROM EventAudit WHERE eventId = v_event ORDER BY auditId) LOOP
        DBMS_OUTPUT.PUT_LINE(RPAD(r.tableName, 15) || RPAD(r.actionType, 16) || r.performedBy);
    END LOOP;
    BEGIN
        create_event(v_owner, RPAD('A', 200, 'A'), NULL, NULL, v_category, 10, NULL, NULL, v_event);
        RAISE_APPLICATION_ERROR(-20991, 'Expected oversized title error');
    EXCEPTION WHEN OTHERS THEN
        IF SQLCODE <> -12899 THEN RAISE; END IF;
        DBMS_OUTPUT.PUT_LINE('PASS: Oversized title rejected: ' || SQLERRM);
    END;
    check_result(audit_context_pkg.get_performed_by IS NULL AND audit_context_pkg.get_action_type IS NULL,
        'Audit context cleared after exception');
    ROLLBACK TO demo_start;
    DBMS_OUTPUT.PUT_LINE('Demo changes rolled back.');
EXCEPTION WHEN OTHERS THEN
    ROLLBACK TO demo_start;
    RAISE;
END;
/

PROMPT === 10. ATTENDANCE REPORT AND DELETE PROTECTION ===
DECLARE
    v_event Events.eventId%TYPE;
BEGIN
    SELECT MIN(e.eventId) INTO v_event FROM Events e
    WHERE e.endDate <= LOCALTIMESTAMP
      AND EXISTS (SELECT 1 FROM UserEvents ue
                  WHERE ue.eventId = e.eventId AND ue.userId <> e.createdBy
                    AND ue.cancelledAt IS NULL);
    IF v_event IS NULL THEN
        RAISE_APPLICATION_ERROR(-20990, 'No completed seed event found.');
    END IF;
    generate_attendance_report(v_event);
    BEGIN
        -- A direct DELETE tests the business-rule trigger, not the procedure.
        SAVEPOINT demo_delete;
        DELETE FROM UserEvents WHERE eventId = v_event;
        DELETE FROM Events WHERE eventId = v_event;
        RAISE_APPLICATION_ERROR(-20991, 'Expected completed event deletion error');
    EXCEPTION WHEN OTHERS THEN
        ROLLBACK TO demo_delete;
        IF SQLCODE <> -20025 THEN RAISE; END IF;
        DBMS_OUTPUT.PUT_LINE('PASS: Completed event deletion blocked by trigger: ' || SQLERRM);
    END;
END;
/

PROMPT === 11. FINAL VALIDATION ===
SELECT object_type, COUNT(*) AS object_count FROM user_objects
WHERE object_type IN ('TABLE','SEQUENCE','FUNCTION','PROCEDURE','PACKAGE','PACKAGE BODY','TRIGGER')
GROUP BY object_type ORDER BY object_type;
SELECT object_name, object_type, status FROM user_objects WHERE status = 'INVALID';
SELECT name, type, line, position, text FROM user_errors WHERE attribute = 'ERROR' ORDER BY name, sequence;
DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM user_objects WHERE status = 'INVALID';
    IF v_count <> 0 THEN RAISE_APPLICATION_ERROR(-20990, 'Invalid database objects remain.'); END IF;
    DBMS_OUTPUT.PUT_LINE('PASS: All database objects valid.');
END;
/
PROMPT === DEMO COMPLETE ===
WHENEVER SQLERROR CONTINUE NONE
