CREATE INDEX IF NOT EXISTS idx_users_university_major ON Users(universityId, major);

CREATE INDEX IF NOT EXISTS idx_events_createdBy ON Events(createdBy);

CREATE INDEX IF NOT EXISTS idx_events_categoryId ON Events(categoryId);

CREATE INDEX IF NOT EXISTS idx_events_startDate ON Events(startDate);

CREATE INDEX IF NOT EXISTS idx_userEvents_eventId ON UserEvents(eventId);

CREATE INDEX IF NOT EXISTS idx_eventAudit_eventId ON EventAudit(eventId);