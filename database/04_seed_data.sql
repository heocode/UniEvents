-- ==========================================
-- UNIVERSITIES
-- ==========================================

INSERT INTO Universities (name, emailDomain)
VALUES ('Centennial College', 'my.centennialcollege.ca');

INSERT INTO Universities (name, emailDomain)
VALUES ('Seneca Polytechnic', 'myseneca.ca');

INSERT INTO Universities (name, emailDomain)
VALUES ('Toronto Metropolitan University', 'torontomu.ca');

INSERT INTO Universities (name, emailDomain)
VALUES ('University of Toronto', 'mail.utoronto.ca');

INSERT INTO Universities (name, emailDomain)
VALUES ('York University', 'my.yorku.ca');

COMMIT;

-- ==========================================
-- USERS
-- ==========================================

-- Centennial College (10 users)

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000001', 'john.smith@my.centennialcollege.ca', 'John', 'Smith',
    'Interested in programming and sports', 'Male',
    DATE '2004-05-15', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    'Looking for new friends', 'Software Engineering Technology', 3
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000002', 'alex.brown@my.centennialcollege.ca', 'Alex', 'Brown',
    'I enjoy developing mobile applications', 'Male',
    DATE '2005-08-20', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    NULL, 'Software Engineering Technology', 3
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000003', 'emily.wilson@my.centennialcollege.ca', 'Emily', 'Wilson',
    'Passionate about design and technology', 'Female',
    DATE '2004-03-12', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    'Looking for a study partner', 'Software Engineering Technology', 2
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000004', 'daniel.lee@my.centennialcollege.ca', 'Daniel', 'Lee',
    NULL, 'Male',
    DATE '2003-11-25', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    NULL, 'Computer Systems Technology', 4
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000005', 'sarah.chen@my.centennialcollege.ca', 'Sarah', 'Chen',
    'Interested in cybersecurity', 'Female',
    DATE '2005-02-10', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    'Anyone interested in a hackathon?', 'Computer Systems Technology', 2
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000006', 'michael.patel@my.centennialcollege.ca', 'Michael', 'Patel',
    'Future entrepreneur', 'Male',
    DATE '2004-07-18', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    NULL, 'Business Administration', 3
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000007', 'jessica.kim@my.centennialcollege.ca', 'Jessica', 'Kim',
    'Love photography and travelling', 'Female',
    DATE '2005-01-23', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    NULL, 'Business Administration', 1
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000008', 'alex.miller@my.centennialcollege.ca', 'Alex', 'Miller',
    'Basketball and software development', 'Male',
    DATE '2004-09-14', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    'Looking for a basketball team', 'Software Engineering Technology', 4
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000009', 'olivia.martin@my.centennialcollege.ca', 'Olivia', 'Martin',
    NULL, 'Female',
    DATE '2006-04-08', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    NULL, 'Graphic Design', 1
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '301000010', 'david.nguyen@my.centennialcollege.ca', 'David', 'Nguyen',
    'Interested in artificial intelligence', 'Male',
    DATE '2003-12-19', (SELECT universityId FROM Universities WHERE emailDomain = 'my.centennialcollege.ca'),
    'Building my first AI project', 'Software Engineering Technology', 5
);


-- ==========================================
-- Seneca Polytechnic (5 users)
-- ==========================================

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '302000001', 'james.taylor@myseneca.ca', 'James', 'Taylor',
    'Web developer and gamer', 'Male',
    DATE '2004-06-11', (SELECT universityId FROM Universities WHERE emailDomain = 'myseneca.ca'),
    NULL, 'Computer Programming', 3
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '302000002', 'sophia.anderson@myseneca.ca', 'Sophia', 'Anderson',
    'Interested in marketing', 'Female',
    DATE '2005-09-03', (SELECT universityId FROM Universities WHERE emailDomain = 'myseneca.ca'),
    NULL, 'Business Administration', 2
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '302000003', 'ryan.thomas@myseneca.ca', 'Ryan', 'Thomas',
    NULL, 'Male',
    DATE '2004-01-17', (SELECT universityId FROM Universities WHERE emailDomain = 'myseneca.ca'),
    'Looking for a study group', 'Computer Programming', 3
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '302000004', 'mia.jackson@myseneca.ca', 'Mia', 'Jackson',
    'Passionate about visual design', 'Female',
    DATE '2005-05-22', (SELECT universityId FROM Universities WHERE emailDomain = 'myseneca.ca'),
    NULL, 'Graphic Design', 2
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '302000005', 'ethan.white@myseneca.ca', 'Ethan', 'White',
    'Interested in networking and security', 'Male',
    DATE '2003-10-15', (SELECT universityId FROM Universities WHERE emailDomain = 'myseneca.ca'),
    NULL, 'Computer Systems Technology', 5
);


-- ==========================================
-- Toronto Metropolitan University (3 users)
-- ==========================================

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '303000001', 'noah.harris@torontomu.ca', 'Noah', 'Harris',
    'Software development enthusiast', 'Male',
    DATE '2004-02-28', (SELECT universityId FROM Universities WHERE emailDomain = 'torontomu.ca'),
    NULL, 'Computer Science', 5
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '303000002', 'ava.clark@torontomu.ca', 'Ava', 'Clark',
    'Interested in entrepreneurship', 'Female',
    DATE '2005-07-09', (SELECT universityId FROM Universities WHERE emailDomain = 'torontomu.ca'),
    'Looking for startup events', 'Business Management', 3
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '303000003', 'liam.lewis@torontomu.ca', 'Liam', 'Lewis',
    NULL, 'Male',
    DATE '2004-11-06', (SELECT universityId FROM Universities WHERE emailDomain = 'torontomu.ca'),
    NULL, 'Computer Science', 3
);


-- ==========================================
-- University of Toronto (2 users)
-- ==========================================

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '304000001', 'william.walker@mail.utoronto.ca', 'William', 'Walker',
    'Interested in machine learning', 'Male',
    DATE '2003-08-24', (SELECT universityId FROM Universities WHERE emailDomain = 'mail.utoronto.ca'),
    'Looking for research opportunities', 'Computer Science', 7
);

INSERT INTO Users (
    studentId, email, firstname, lastname, bio, gender,
    dateOfBirth, universityId, thought, major, semester
) VALUES (
    '304000002', 'isabella.young@mail.utoronto.ca', 'Isabella', 'Young',
    'Enjoy mathematics and physics', 'Female',
    DATE '2005-03-16', (SELECT universityId FROM Universities WHERE emailDomain = 'mail.utoronto.ca'),
    NULL, 'Mechanical Engineering', 3
);

COMMIT;

-- ==========================================
-- EVENT CATEGORIES
-- ==========================================

INSERT INTO EventCategory (name, description)
VALUES ('Academic', 'Academic and educational events');

INSERT INTO EventCategory (name, description)
VALUES ('Sports', 'Sports and fitness activities');

INSERT INTO EventCategory (name, description)
VALUES ('Networking', 'Professional and social networking events');

INSERT INTO EventCategory (name, description)
VALUES ('Entertainment', 'Social and entertainment activities');

INSERT INTO EventCategory (name, description)
VALUES ('Workshop', 'Practical workshops and training sessions');

INSERT INTO EventCategory (name, description)
VALUES ('Career', 'Career development and employment opportunities');

COMMIT;



-- ==========================================
-- EVENTS
-- ==========================================

-- ==========================================
-- UPCOMING EVENTS (8)
-- ==========================================

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Student Football Tournament',
    'Friendly football tournament for students',
    'Centennial College Progress Campus',
    CURRENT_TIMESTAMP + INTERVAL '3' DAY,
    CURRENT_TIMESTAMP + INTERVAL '3' DAY + INTERVAL '2' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Sports'),
    20,
    (SELECT userId FROM Users WHERE email = 'john.smith@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Java Programming Workshop',
    'Learn object-oriented programming and Java fundamentals',
    'Centennial College Progress Campus',
    CURRENT_TIMESTAMP + INTERVAL '5' DAY,
    CURRENT_TIMESTAMP + INTERVAL '5' DAY + INTERVAL '3' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Workshop'),
    15,
    (SELECT userId FROM Users WHERE email = 'alex.brown@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'UX Design Meetup',
    'Discuss user experience and interface design principles',
    'Toronto Downtown',
    CURRENT_TIMESTAMP + INTERVAL '7' DAY,
    CURRENT_TIMESTAMP + INTERVAL '7' DAY + INTERVAL '2' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Networking'),
    25,
    (SELECT userId FROM Users WHERE email = 'emily.wilson@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Database Study Group',
    'Preparation for the advanced database concepts exam',
    'Centennial College Library',
    CURRENT_TIMESTAMP + INTERVAL '1' DAY,
    CURRENT_TIMESTAMP + INTERVAL '1' DAY + INTERVAL '3' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Academic'),
    8,
    (SELECT userId FROM Users WHERE email = 'daniel.lee@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Cybersecurity Hackathon',
    'Solve cybersecurity challenges in teams',
    'Centennial College Progress Campus',
    CURRENT_TIMESTAMP + INTERVAL '10' DAY,
    CURRENT_TIMESTAMP + INTERVAL '10' DAY + INTERVAL '8' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Workshop'),
    40,
    (SELECT userId FROM Users WHERE email = 'sarah.chen@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Startup Networking Night',
    'Meet student entrepreneurs and discuss startup ideas',
    'Toronto Downtown',
    CURRENT_TIMESTAMP + INTERVAL '14' DAY,
    CURRENT_TIMESTAMP + INTERVAL '14' DAY + INTERVAL '3' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Networking'),
    NULL,
    (SELECT userId FROM Users WHERE email = 'michael.patel@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Student Movie Night',
    'Watch a movie and meet other students',
    'Seneca Polytechnic Newnham Campus',
    CURRENT_TIMESTAMP + INTERVAL '4' DAY,
    CURRENT_TIMESTAMP + INTERVAL '4' DAY + INTERVAL '3' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Entertainment'),
    30,
    (SELECT userId FROM Users WHERE email = 'james.taylor@myseneca.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Co-op Career Preparation',
    'Resume preparation and technical interview practice',
    NULL,
    CURRENT_TIMESTAMP + INTERVAL '6' DAY,
    CURRENT_TIMESTAMP + INTERVAL '6' DAY + INTERVAL '2' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Career'),
    NULL,
    (SELECT userId FROM Users WHERE email = 'noah.harris@torontomu.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);


-- ==========================================
-- ONGOING EVENTS (2)
-- ==========================================

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Campus Basketball Game',
    'Friendly basketball game for college students',
    'Centennial College Athletic Centre',
    CURRENT_TIMESTAMP - INTERVAL '1' HOUR,
    CURRENT_TIMESTAMP + INTERVAL '2' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Sports'),
    12,
    (SELECT userId FROM Users WHERE email = 'alex.miller@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'AI Development Workshop',
    'Introduction to generative AI and AI-assisted development',
    'Centennial College Progress Campus',
    CURRENT_TIMESTAMP - INTERVAL '2' HOUR,
    CURRENT_TIMESTAMP + INTERVAL '3' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Workshop'),
    25,
    (SELECT userId FROM Users WHERE email = 'david.nguyen@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);


-- ==========================================
-- COMPLETED EVENTS (5)
-- ==========================================

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Completed Workshop',
    'Introduction to web application development',
    'Centennial College Progress Campus',
    CURRENT_TIMESTAMP - INTERVAL '3' DAY,
    CURRENT_TIMESTAMP - INTERVAL '3' DAY + INTERVAL '3' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Workshop'),
    15,
    (SELECT userId FROM Users WHERE email = 'alex.brown@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'University Chess Tournament',
    NULL,
    'University of Toronto St. George Campus',
    CURRENT_TIMESTAMP - INTERVAL '5' DAY,
    CURRENT_TIMESTAMP - INTERVAL '5' DAY + INTERVAL '4' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Sports'),
    16,
    (SELECT userId FROM Users WHERE email = 'william.walker@mail.utoronto.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Student Photography Meetup',
    'Outdoor photography session for students',
    'High Park, Toronto',
    CURRENT_TIMESTAMP - INTERVAL '7' DAY,
    CURRENT_TIMESTAMP - INTERVAL '7' DAY + INTERVAL '2' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Entertainment'),
    NULL,
    (SELECT userId FROM Users WHERE email = 'jessica.kim@my.centennialcollege.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Computer Science Study Session',
    'Group preparation for programming exams',
    'Toronto Metropolitan University',
    CURRENT_TIMESTAMP - INTERVAL '2' DAY,
    CURRENT_TIMESTAMP - INTERVAL '2' DAY + INTERVAL '3' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Academic'),
    10,
    (SELECT userId FROM Users WHERE email = 'liam.lewis@torontomu.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

INSERT INTO Events (
    title, description, address, startDate, endDate,
    categoryId, maxCapacity, createdBy, createdAt
) VALUES (
    'Student Career Fair',
    'Meet employers and explore career opportunities',
    'Seneca Polytechnic Newnham Campus',
    CURRENT_TIMESTAMP - INTERVAL '12' DAY,
    CURRENT_TIMESTAMP - INTERVAL '12' DAY + INTERVAL '5' HOUR,
    (SELECT categoryId FROM EventCategory WHERE name = 'Career'),
    100,
    (SELECT userId FROM Users WHERE email = 'sophia.anderson@myseneca.ca'),
    CURRENT_TIMESTAMP - INTERVAL '30' DAY
);

COMMIT;

-- ==========================================
-- USER EVENTS
-- ==========================================

-- Register all event organizers

INSERT INTO UserEvents (
    userId,
    eventId,
    registeredAt, registrationNumber
)
SELECT
    createdBy,
    eventId,
    createdAt,
    registration_seq.NEXTVAL
FROM Events;

-- ==========================================
-- REGULAR REGISTRATIONS
-- ==========================================

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'alex.brown@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Student Football Tournament'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'emily.wilson@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Student Football Tournament'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'daniel.lee@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Student Football Tournament'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'alex.miller@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Student Football Tournament'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'john.smith@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Java Programming Workshop'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'emily.wilson@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Java Programming Workshop'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'david.nguyen@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Java Programming Workshop'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'olivia.martin@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'UX Design Meetup'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'mia.jackson@myseneca.ca'),
    (SELECT eventId FROM Events WHERE title = 'UX Design Meetup'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'john.smith@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Database Study Group'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'alex.brown@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Database Study Group'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'david.nguyen@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Database Study Group'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'ethan.white@myseneca.ca'),
    (SELECT eventId FROM Events WHERE title = 'Cybersecurity Hackathon'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'daniel.lee@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Cybersecurity Hackathon'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'ava.clark@torontomu.ca'),
    (SELECT eventId FROM Events WHERE title = 'Startup Networking Night'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'jessica.kim@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Startup Networking Night'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'sophia.anderson@myseneca.ca'),
    (SELECT eventId FROM Events WHERE title = 'Student Movie Night'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'ryan.thomas@myseneca.ca'),
    (SELECT eventId FROM Events WHERE title = 'Student Movie Night'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'michael.patel@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Co-op Career Preparation'),
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (userId, eventId, registrationNumber)
VALUES (
    (SELECT userId FROM Users WHERE email = 'william.walker@mail.utoronto.ca'),
    (SELECT eventId FROM Events WHERE title = 'Co-op Career Preparation'),
    registration_seq.NEXTVAL
);

-- ==========================================
-- ATTENDED EVENTS
-- ==========================================

INSERT INTO UserEvents (
    userId, eventId, registeredAt, attendedAt, registrationNumber
)
SELECT
    u.userId,
    e.eventId,
    e.startDate - INTERVAL '2' DAY,
    e.startDate + INTERVAL '15' MINUTE,
    registration_seq.NEXTVAL
FROM Users u
CROSS JOIN Events e
WHERE u.email IN ('john.smith@my.centennialcollege.ca', 'emily.wilson@my.centennialcollege.ca')
AND e.title = 'Completed Workshop';


INSERT INTO UserEvents (
    userId, eventId, registeredAt, attendedAt, registrationNumber
)
SELECT
    u.userId,
    e.eventId,
    e.startDate - INTERVAL '2' DAY,
    e.startDate + INTERVAL '15' MINUTE,
    registration_seq.NEXTVAL
FROM Users u
CROSS JOIN Events e
WHERE u.email IN ('isabella.young@mail.utoronto.ca', 'noah.harris@torontomu.ca')
AND e.title = 'University Chess Tournament';


INSERT INTO UserEvents (
    userId, eventId, registeredAt, attendedAt, registrationNumber
)
SELECT
    u.userId,
    e.eventId,
    e.startDate - INTERVAL '2' DAY,
    e.startDate + INTERVAL '15' MINUTE,
    registration_seq.NEXTVAL
FROM Users u
CROSS JOIN Events e
WHERE u.email IN ('olivia.martin@my.centennialcollege.ca', 'mia.jackson@myseneca.ca')
AND e.title = 'Student Photography Meetup';


INSERT INTO UserEvents (
    userId, eventId, registeredAt, attendedAt, registrationNumber
)
SELECT
    u.userId,
    e.eventId,
    e.startDate - INTERVAL '2' DAY,
    e.startDate + INTERVAL '15' MINUTE,
    registration_seq.NEXTVAL
FROM Users u
CROSS JOIN Events e
WHERE u.email IN ('noah.harris@torontomu.ca', 'david.nguyen@my.centennialcollege.ca')
AND e.title = 'Computer Science Study Session';


INSERT INTO UserEvents (
    userId, eventId, registeredAt, attendedAt, registrationNumber
)
SELECT
    u.userId,
    e.eventId,
    e.startDate - INTERVAL '2' DAY,
    e.startDate + INTERVAL '15' MINUTE,
    registration_seq.NEXTVAL
FROM Users u
CROSS JOIN Events e
WHERE u.email IN ('james.taylor@myseneca.ca', 'ethan.white@myseneca.ca')
AND e.title = 'Student Career Fair';

-- ==========================================
-- CANCELLED REGISTRATIONS
-- ==========================================

INSERT INTO UserEvents (
    userId, eventId, registeredAt, cancelledAt, registrationNumber
)
VALUES (
    (SELECT userId FROM Users WHERE email = 'sarah.chen@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Student Football Tournament'),
    CURRENT_TIMESTAMP - INTERVAL '2' DAY,
    CURRENT_TIMESTAMP - INTERVAL '1' DAY,
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (
    userId, eventId, registeredAt, cancelledAt, registrationNumber
)
VALUES (
    (SELECT userId FROM Users WHERE email = 'michael.patel@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Java Programming Workshop'),
    CURRENT_TIMESTAMP - INTERVAL '2' DAY,
    CURRENT_TIMESTAMP - INTERVAL '1' DAY,
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (
    userId, eventId, registeredAt, cancelledAt, registrationNumber
)
VALUES (
    (SELECT userId FROM Users WHERE email = 'jessica.kim@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'UX Design Meetup'),
    CURRENT_TIMESTAMP - INTERVAL '2' DAY,
    CURRENT_TIMESTAMP - INTERVAL '1' DAY,
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (
    userId, eventId, registeredAt, cancelledAt, registrationNumber
)
VALUES (
    (SELECT userId FROM Users WHERE email = 'alex.miller@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Database Study Group'),
    CURRENT_TIMESTAMP - INTERVAL '2' DAY,
    CURRENT_TIMESTAMP - INTERVAL '1' DAY,
    registration_seq.NEXTVAL
);

INSERT INTO UserEvents (
    userId, eventId, registeredAt, cancelledAt, registrationNumber
)
VALUES (
    (SELECT userId FROM Users WHERE email = 'olivia.martin@my.centennialcollege.ca'),
    (SELECT eventId FROM Events WHERE title = 'Cybersecurity Hackathon'),
    CURRENT_TIMESTAMP - INTERVAL '2' DAY,
    CURRENT_TIMESTAMP - INTERVAL '1' DAY,
    registration_seq.NEXTVAL
);

-- ==========================================
-- HIDDEN EVENTS
-- ==========================================

UPDATE UserEvents
SET isVisible = 0
WHERE userId = (
    SELECT userId FROM Users
    WHERE email = 'alex.brown@my.centennialcollege.ca'
)
AND eventId = (
    SELECT eventId FROM Events
    WHERE title = 'Student Football Tournament'
);

UPDATE UserEvents
SET isVisible = 0
WHERE userId = (
    SELECT userId FROM Users
    WHERE email = 'olivia.martin@my.centennialcollege.ca'
)
AND eventId = (
    SELECT eventId FROM Events
    WHERE title = 'UX Design Meetup'
);

COMMIT;