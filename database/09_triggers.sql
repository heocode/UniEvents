CREATE OR REPLACE TRIGGER trg_events_auto_register
AFTER INSERT ON Events
FOR EACH ROW
BEGIN
    INSERT INTO UserEvents (
        userId,
        eventId,
        registrationNumber
    ) VALUES (
        :NEW.createdBy,
        :NEW.eventId,
        registration_seq.NEXTVAL
    );
END;
/

CREATE OR REPLACE TRIGGER trg_events_prevent_delete
BEFORE DELETE ON Events
FOR EACH ROW
BEGIN
    IF :OLD.endDate <= LOCALTIMESTAMP THEN
        RAISE_APPLICATION_ERROR(
            -20025,
            'Cannot delete a completed event.'
        );
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_events_audit
AFTER INSERT OR UPDATE OR DELETE ON Events
FOR EACH ROW
DECLARE
    v_actionType EventAudit.actionType%TYPE;
    v_eventId Events.eventId%TYPE;
    v_performedBy Users.userId%TYPE;
    v_oldValue CLOB;
    v_newValue CLOB;
BEGIN
    IF INSERTING THEN
        v_actionType := 'CREATE';
        v_eventId := :NEW.eventId;


    ELSIF UPDATING THEN
        v_actionType := 'UPDATE';
        v_eventId := :NEW.eventId;


    ELSIF DELETING THEN
        v_actionType := 'DELETE';
        v_eventId := :OLD.eventId;

    END IF;

    v_performedBy := audit_context_pkg.get_performed_by;

    IF UPDATING OR DELETING THEN
        SELECT JSON_OBJECT(
            'title' VALUE :OLD.title,
            'description' VALUE :OLD.description,
            'address' VALUE :OLD.address,
            'startDate' VALUE :OLD.startDate,
            'endDate' VALUE :OLD.endDate,
            'categoryId' VALUE :OLD.categoryId,
            'maxCapacity' VALUE :OLD.maxCapacity,
            'createdBy' VALUE :OLD.createdBy
            RETURNING CLOB
        )
        INTO v_oldValue
        FROM dual;
    END IF;

    IF INSERTING OR UPDATING THEN
        SELECT JSON_OBJECT(
            'title' VALUE :NEW.title,
            'description' VALUE :NEW.description,
            'address' VALUE :NEW.address,
            'startDate' VALUE :NEW.startDate,
            'endDate' VALUE :NEW.endDate,
            'categoryId' VALUE :NEW.categoryId,
            'maxCapacity' VALUE :NEW.maxCapacity,
            'createdBy' VALUE :NEW.createdBy
            RETURNING CLOB
        )
        INTO v_newValue
        FROM dual;
    END IF;

    INSERT INTO EventAudit (
        tableName,
        targetRecordId,
        actionType,
        performedBy,
        eventId,
        oldValue,
        newValue
    ) VALUES (
        'EVENTS',
        v_eventId,
        v_actionType,
        v_performedBy,
        v_eventId,
        v_oldValue,
        v_newValue
    );
END;
/

CREATE OR REPLACE TRIGGER trg_userEvents_audit
AFTER INSERT OR UPDATE OR DELETE ON UserEvents
FOR EACH ROW
DECLARE
    v_actionType EventAudit.actionType%TYPE;
    v_targetRecordId UserEvents.userEventId%TYPE;
    v_eventId Events.eventId%TYPE;
    v_performedBy Users.userId%TYPE;
    v_oldValue CLOB;
    v_newValue CLOB;
BEGIN
    IF INSERTING THEN
        v_actionType := 'REGISTER';
        v_targetRecordId := :NEW.userEventId;
        v_eventId := :NEW.eventId;


    ELSIF DELETING THEN
        v_actionType := 'DELETE';
        v_targetRecordId := :OLD.userEventId;
        v_eventId := :OLD.eventId;

    ELSIF UPDATING THEN
        v_targetRecordId := :NEW.userEventId;
        v_eventId := :NEW.eventId;

        IF :OLD.cancelledAt IS NOT NULL
            AND :NEW.cancelledAt IS NULL THEN

            v_actionType := 'REGISTER';


        ELSIF :OLD.cancelledAt IS NULL
            AND :NEW.cancelledAt IS NOT NULL THEN

            v_actionType := 'CANCEL';

        ELSIF :OLD.attendedAt IS NULL
            AND :NEW.attendedAt IS NOT NULL THEN

            v_actionType := 'CHECKIN';

        ELSIF :OLD.attendedAt IS NOT NULL
            AND :NEW.attendedAt IS NULL THEN

            v_actionType := 'UNDO_CHECKIN';

        ELSIF :OLD.isVisible = 1
            AND :NEW.isVisible = 0 THEN

            v_actionType := 'HIDE';


        ELSIF :OLD.isVisible = 0
            AND :NEW.isVisible = 1 THEN

            v_actionType := 'UNHIDE';


        ELSE
            v_actionType := 'UPDATE';
        END IF;
    END IF;

    -- A removal is a cancellation initiated by the organizer.
    IF v_actionType = 'CANCEL'
        AND audit_context_pkg.get_action_type = 'REMOVE' THEN
        v_actionType := 'REMOVE';
    END IF;

    v_performedBy := audit_context_pkg.get_performed_by;

    IF UPDATING OR DELETING THEN
        SELECT JSON_OBJECT(
            'userId' VALUE :OLD.userId,
            'eventId' VALUE :OLD.eventId,
            'registrationNumber' VALUE :OLD.registrationNumber,
            'registeredAt' VALUE :OLD.registeredAt,
            'attendedAt' VALUE :OLD.attendedAt,
            'cancelledAt' VALUE :OLD.cancelledAt,
            'isVisible' VALUE :OLD.isVisible
            RETURNING CLOB
        )
        INTO v_oldValue
        FROM dual;
    END IF;

    IF INSERTING OR UPDATING THEN
        SELECT JSON_OBJECT(
            'userId' VALUE :NEW.userId,
            'eventId' VALUE :NEW.eventId,
            'registrationNumber' VALUE :NEW.registrationNumber,
            'registeredAt' VALUE :NEW.registeredAt,
            'attendedAt' VALUE :NEW.attendedAt,
            'cancelledAt' VALUE :NEW.cancelledAt,
            'isVisible' VALUE :NEW.isVisible
            RETURNING CLOB
        )
        INTO v_newValue
        FROM dual;
    END IF;

    INSERT INTO EventAudit (
        tableName,
        targetRecordId,
        actionType,
        performedBy,
        eventId,
        oldValue,
        newValue
    ) VALUES (
        'USEREVENTS',
        v_targetRecordId,
        v_actionType,
        v_performedBy,
        v_eventId,
        v_oldValue,
        v_newValue
    );
END;
/