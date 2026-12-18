-- Cancel linking requests in flight. Existing Google subject bindings and patient records are preserved.
DELETE FROM google_attempts WHERE link_hash IS NOT NULL;
DROP TABLE google_link_codes;
ALTER TABLE google_attempts DROP COLUMN link_hash;
ALTER TABLE users DROP COLUMN google_created;
