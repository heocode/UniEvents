-- ==========================================
-- DROP TRIGGERS
-- ==========================================

DROP TRIGGER IF EXISTS trg_events_auto_register;
DROP TRIGGER IF EXISTS trg_events_prevent_delete;
DROP TRIGGER IF EXISTS trg_events_audit;
DROP TRIGGER IF EXISTS trg_userEvents_audit;

-- ==========================================
-- DROP PACKAGES
-- ==========================================

DROP PACKAGE IF EXISTS reporting_pkg;
DROP PACKAGE IF EXISTS participation_pkg;
DROP PACKAGE IF EXISTS event_management_pkg;
DROP PACKAGE IF EXISTS user_management_pkg;

-- ==========================================
-- DROP PROCEDURES
-- ==========================================

-- Audit & Reporting

DROP PROCEDURE IF EXISTS generate_attendance_report;
DROP PROCEDURE IF EXISTS get_event_history;

-- Participation Management

DROP PROCEDURE IF EXISTS unarchive_event;
DROP PROCEDURE IF EXISTS archive_event;
DROP PROCEDURE IF EXISTS undo_attendance;
DROP PROCEDURE IF EXISTS confirm_attendance;
DROP PROCEDURE IF EXISTS get_event_participants;
DROP PROCEDURE IF EXISTS remove_participant;
DROP PROCEDURE IF EXISTS cancel_registration;
DROP PROCEDURE IF EXISTS register_user;

-- Event Management

DROP PROCEDURE IF EXISTS get_archived_events;
DROP PROCEDURE IF EXISTS get_joined_events;
DROP PROCEDURE IF EXISTS get_created_events;
DROP PROCEDURE IF EXISTS get_event_categories;
DROP PROCEDURE IF EXISTS get_events;
DROP PROCEDURE IF EXISTS get_event;
DROP PROCEDURE IF EXISTS delete_event;
DROP PROCEDURE IF EXISTS update_event;
DROP PROCEDURE IF EXISTS create_event;

-- User Management

DROP PROCEDURE IF EXISTS update_user;
DROP PROCEDURE IF EXISTS get_user;
DROP PROCEDURE IF EXISTS identify_user;
DROP PROCEDURE IF EXISTS create_user;
DROP PROCEDURE IF EXISTS parse_full_name;

-- ==========================================
-- DROP AUDIT CONTEXT PACKAGE
-- ==========================================

DROP PACKAGE IF EXISTS audit_context_pkg;

-- ==========================================
-- DROP FUNCTIONS
-- ==========================================

DROP FUNCTION IF EXISTS is_event_organizer;
DROP FUNCTION IF EXISTS get_user_event_status;
DROP FUNCTION IF EXISTS is_event_full;
DROP FUNCTION IF EXISTS get_attendance_count;
DROP FUNCTION IF EXISTS get_participant_count;
DROP FUNCTION IF EXISTS get_event_status;
DROP FUNCTION IF EXISTS get_user_by_studentId;
DROP FUNCTION IF EXISTS get_user_by_email;
DROP FUNCTION IF EXISTS get_university_by_email;

-- ==========================================
-- DROP TABLES
-- ==========================================

DROP TABLE IF EXISTS EventAudit PURGE;
DROP TABLE IF EXISTS UserEvents PURGE;
DROP TABLE IF EXISTS Events PURGE;
DROP TABLE IF EXISTS EventCategory PURGE;
DROP TABLE IF EXISTS Users PURGE;
DROP TABLE IF EXISTS Universities PURGE;

-- ==========================================
-- DROP SEQUENCES
-- ==========================================

DROP SEQUENCE IF EXISTS registration_seq;