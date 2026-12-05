CREATE TABLE IF NOT EXISTS Universities (
    universityId NUMBER(10) GENERATED ALWAYS AS IDENTITY,
    name VARCHAR2(150) NOT NULL,
    emailDomain VARCHAR2(255) NOT NULL,

    CONSTRAINT pk_universities PRIMARY KEY(universityId),
    CONSTRAINT uq_universities_name UNIQUE(name),
    CONSTRAINT uq_universities_domain UNIQUE(emailDomain),
    CONSTRAINT ck_universities_domain_lower 
        CHECK(emailDomain = LOWER(emailDomain))
);

CREATE TABLE IF NOT EXISTS Users(
    userId NUMBER(10) GENERATED ALWAYS AS IDENTITY,
    studentId VARCHAR2(20) NOT NULL,
    email VARCHAR2(255) NOT NULL,
    firstname VARCHAR2(50) NOT NULL,
    lastname VARCHAR2(50),
    bio VARCHAR2(500),
    gender VARCHAR2(30),
    dateOfBirth DATE,
    universityId NUMBER(10) NOT NULL,
    thought VARCHAR2(150),
    major VARCHAR2(150),
    semester NUMBER(2),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT pk_users PRIMARY KEY(userId),
    CONSTRAINT uq_users_studentId UNIQUE(universityId, studentId),
    CONSTRAINT uq_users_email UNIQUE(email),
    CONSTRAINT ck_users_email_lower CHECK(email = LOWER(email)),
    CONSTRAINT ck_users_semester CHECK(semester BETWEEN 1 AND 24),
    CONSTRAINT fk_users_universityId FOREIGN KEY(universityId) REFERENCES Universities(universityId)
);

CREATE TABLE IF NOT EXISTS EventCategory (
    categoryId NUMBER(10) GENERATED ALWAYS AS IDENTITY,
    name VARCHAR2(50) NOT NULL,
    description VARCHAR2(255),
    
    CONSTRAINT pk_eventCategory PRIMARY KEY(categoryId),
    CONSTRAINT uq_eventCategory_name UNIQUE(name)
);

CREATE TABLE IF NOT EXISTS Events (
    eventId NUMBER(10) GENERATED ALWAYS AS IDENTITY,
    title VARCHAR2(150) NOT NULL,
    description VARCHAR2(1000),
    address VARCHAR2(255),
    startDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    endDate TIMESTAMP NOT NULL,
    categoryId NUMBER(10) NOT NULL,
    maxCapacity NUMBER(5),
    createdBy NUMBER(10) NOT NULL,
    
    CONSTRAINT pk_events PRIMARY KEY(eventId),
    CONSTRAINT fk_events_categoryId FOREIGN KEY(categoryId) REFERENCES EventCategory(categoryId),
    CONSTRAINT fk_events_createdBy FOREIGN KEY(createdBy) REFERENCES Users(userId),
    CONSTRAINT ck_events_maxCapacity CHECK(maxCapacity > 0),
    CONSTRAINT ck_events_dates CHECK(endDate > startDate)
);

CREATE TABLE IF NOT EXISTS UserEvents (
    userEventId NUMBER(10) GENERATED ALWAYS AS IDENTITY,
    userId NUMBER(10) NOT NULL,
    eventId NUMBER(10) NOT NULL,
    registeredAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    attendedAt TIMESTAMP,
    cancelledAt TIMESTAMP,
    isVisible NUMBER(1) DEFAULT 1 NOT NULL,
    registrationNumber NUMBER(20) NOT NULL,
    
    CONSTRAINT pk_userEventId PRIMARY KEY(userEventId),
    CONSTRAINT fk_userEvents_userId FOREIGN KEY(userId) REFERENCES Users(userId),
    CONSTRAINT fk_userEvents_eventId FOREIGN KEY(eventId) REFERENCES Events(eventId),
    
    CONSTRAINT ck_userEvents_isVisible CHECK(isVisible IN (0, 1)),
    CONSTRAINT ck_userEvents_attendedAt CHECK(attendedAt >= registeredAt),
    CONSTRAINT ck_userEvents_cancelledAt CHECK(cancelledAt >= registeredAt),
    CONSTRAINT ck_userEvents_status CHECK(cancelledAt IS NULL OR attendedAt IS NULL),
    
    CONSTRAINT uq_userEvents_user_event UNIQUE(userId, eventId),
    CONSTRAINT uq_userEvents_registrationNumber UNIQUE(registrationNumber)
);

CREATE TABLE IF NOT EXISTS EventAudit (
    auditId NUMBER(10) GENERATED ALWAYS AS IDENTITY,
    tableName VARCHAR2(30) NOT NULL,
    targetRecordId NUMBER(10) NOT NULL,
    actionType VARCHAR2(20) NOT NULL,
    performedBy NUMBER(10),
    eventId NUMBER(10) NOT NULL,
    oldValue CLOB,
    newValue CLOB,
    changedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    CONSTRAINT pk_eventAudit PRIMARY KEY(auditId),
    CONSTRAINT ck_eventAudit_actionType
    CHECK(actionType IN (
        'CREATE',
        'UPDATE',
        'DELETE',
        'REGISTER',
        'CANCEL',
        'CHECKIN',
        'UNDO_CHECKIN',
        'REMOVE',
        'HIDE',
        'UNHIDE'
    )),
    CONSTRAINT ck_eventAudit_tableName CHECK(tableName IN ('EVENTS', 'USEREVENTS'))
);