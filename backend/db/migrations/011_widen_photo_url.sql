-- Migration 011: Widen students.photo_url to MEDIUMTEXT so cloud deployments can store resized photos directly without ephemeral disk loss
ALTER TABLE students
  MODIFY COLUMN photo_url MEDIUMTEXT NULL;
