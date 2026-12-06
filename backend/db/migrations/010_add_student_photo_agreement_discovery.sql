-- Migration 010: Add student photo, course agreement, and discovery survey fields
ALTER TABLE students
  ADD COLUMN photo_url VARCHAR(255) NULL AFTER home_address;

ALTER TABLE registrations
  ADD COLUMN agreement_accepted BOOLEAN NOT NULL DEFAULT FALSE AFTER status,
  ADD COLUMN agreement_accepted_at DATETIME NULL AFTER agreement_accepted,
  ADD COLUMN discovery_sources TEXT NULL AFTER agreement_accepted_at,
  ADD COLUMN discovery_other VARCHAR(255) NULL AFTER discovery_sources;
