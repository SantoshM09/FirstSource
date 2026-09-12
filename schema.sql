-- FirstSource production database schema
-- Use PostgreSQL (or adapt SERIAL/TIMESTAMP syntax for another SQL database).

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(320) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    display_name VARCHAR(80) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_settings (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    sound_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    reminder_lead_minutes INTEGER NOT NULL DEFAULT 0 CHECK (reminder_lead_minutes >= 0),
    timezone VARCHAR(80) NOT NULL DEFAULT 'UTC'
);

CREATE TABLE schedules (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL,
    notes TEXT,
    scheduled_date DATE NOT NULL,
    scheduled_time TIME,
    priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    category VARCHAR(40) NOT NULL DEFAULT 'Work',
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX schedules_user_date_idx ON schedules(user_id, scheduled_date, scheduled_time);
CREATE INDEX schedules_user_status_idx ON schedules(user_id, completed);

-- The browser prototype uses localStorage. A server should replace those calls
-- with parameterized INSERT/SELECT/UPDATE/DELETE queries against these tables.
