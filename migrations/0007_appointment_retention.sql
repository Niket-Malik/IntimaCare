-- Additive only: no existing appointment, patient or final date is rewritten/backfilled.
-- Completion is explicit metadata; the shared view exposes the effective state.
CREATE TABLE appointment_lifecycle (
  appointment_id TEXT PRIMARY KEY REFERENCES appointments(id) ON DELETE CASCADE,
  final_state TEXT CHECK(final_state IN ('completed','declined','cancelled')),
  final_status_at INTEGER,
  completed_at INTEGER,
  legal_hold INTEGER NOT NULL DEFAULT 0 CHECK(legal_hold IN (0,1)),
  unresolved_issue INTEGER NOT NULL DEFAULT 0 CHECK(unresolved_issue IN (0,1)),
  CHECK((final_state IS NULL AND final_status_at IS NULL AND completed_at IS NULL) OR
    (final_state IS NOT NULL AND final_status_at IS NOT NULL AND final_status_at>0 AND
      ((final_state IN ('declined','cancelled') AND completed_at IS NULL) OR
       (final_state='completed' AND completed_at IS NOT NULL AND completed_at=final_status_at))))
);
CREATE INDEX appointment_lifecycle_final ON appointment_lifecycle(final_status_at);
CREATE INDEX appointments_mobile_state ON appointments(mobile,state);
CREATE TRIGGER record_appointment_final_status AFTER UPDATE OF state ON appointments
WHEN NEW.state<>OLD.state AND NEW.state IN ('declined','cancelled')
BEGIN
  INSERT INTO appointment_lifecycle(appointment_id,final_state,final_status_at)
    VALUES(NEW.id,NEW.state,NEW.updated_at)
    ON CONFLICT(appointment_id) DO UPDATE SET final_state=excluded.final_state,
      final_status_at=excluded.final_status_at,completed_at=NULL;
END;
CREATE VIEW appointment_records AS
SELECT a.id,a.user_id,a.guest_hash,a.request_hash,a.payload_hash,a.name,a.mobile,a.email,
  a.date,a.start,a.end,
  CASE WHEN a.state='accepted' AND l.final_state='completed' THEN 'completed' ELSE a.state END AS state,
  a.fee,a.consent_version,a.created_at,COALESCE(l.completed_at,a.updated_at) AS updated_at,
  l.final_status_at,l.completed_at,COALESCE(l.legal_hold,0) AS legal_hold,
  COALESCE(l.unresolved_issue,0) AS unresolved_issue
FROM appointments a LEFT JOIN appointment_lifecycle l ON l.appointment_id=a.id;
