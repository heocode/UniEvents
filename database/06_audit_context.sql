CREATE OR REPLACE PACKAGE audit_context_pkg IS

    PROCEDURE set_context (
        p_performedBy IN Users.userId%TYPE,
        p_actionType IN EventAudit.actionType%TYPE
    );

    PROCEDURE clear_context;

    FUNCTION get_performed_by
        RETURN Users.userId%TYPE;

    FUNCTION get_action_type
        RETURN EventAudit.actionType%TYPE;

END audit_context_pkg;
/

CREATE OR REPLACE PACKAGE BODY audit_context_pkg IS

    -- Private variables

    v_performedBy Users.userId%TYPE;
    v_actionType EventAudit.actionType%TYPE;


    PROCEDURE set_context (
        p_performedBy IN Users.userId%TYPE,
        p_actionType IN EventAudit.actionType%TYPE
    )
    IS
    BEGIN
        v_performedBy := p_performedBy;
        v_actionType := p_actionType;
    END set_context;


    PROCEDURE clear_context
    IS
    BEGIN
        v_performedBy := NULL;
        v_actionType := NULL;
    END clear_context;


    FUNCTION get_performed_by
        RETURN Users.userId%TYPE
    IS
    BEGIN
        RETURN v_performedBy;
    END get_performed_by;


    FUNCTION get_action_type
        RETURN EventAudit.actionType%TYPE
    IS
    BEGIN
        RETURN v_actionType;
    END get_action_type;

END audit_context_pkg;
/