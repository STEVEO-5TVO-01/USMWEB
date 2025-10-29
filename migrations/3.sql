
ALTER TABLE posts ADD COLUMN file_url TEXT;
ALTER TABLE posts ADD COLUMN file_name TEXT;
ALTER TABLE posts ADD COLUMN file_type TEXT;

ALTER TABLE announcements ADD COLUMN file_url TEXT;
ALTER TABLE announcements ADD COLUMN file_name TEXT;
ALTER TABLE announcements ADD COLUMN file_type TEXT;

ALTER TABLE chat_messages ADD COLUMN file_url TEXT;
ALTER TABLE chat_messages ADD COLUMN file_name TEXT;
ALTER TABLE chat_messages ADD COLUMN file_type TEXT;
