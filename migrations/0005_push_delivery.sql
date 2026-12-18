CREATE INDEX push_subscriptions_user ON push_subscriptions(user_id);
CREATE TABLE push_deliveries (
  event TEXT NOT NULL,
  endpoint TEXT NOT NULL REFERENCES push_subscriptions(endpoint) ON DELETE CASCADE,
  appointment_id TEXT REFERENCES appointments(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('new','accepted','declined','test')),
  state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','sending','sent','failed')),
  created_at INTEGER NOT NULL,
  http_status INTEGER,
  PRIMARY KEY(event,endpoint)
);
CREATE INDEX push_deliveries_pending ON push_deliveries(appointment_id,state);
CREATE TRIGGER notify_doctor_request AFTER INSERT ON appointments WHEN NEW.state='pending'
BEGIN
  INSERT INTO push_deliveries(event,endpoint,appointment_id,kind,created_at)
    SELECT 'new:'||NEW.id,s.endpoint,NEW.id,'new',NEW.created_at
    FROM push_subscriptions s JOIN users u ON u.id=s.user_id
    WHERE u.role='doctor' AND json_type(s.subscription,'$.keys')='object';
END;
CREATE TRIGGER notify_patient_decision AFTER UPDATE OF state ON appointments
WHEN NEW.state IN ('accepted','declined') AND NEW.state<>OLD.state AND NEW.user_id IS NOT NULL
BEGIN
  INSERT INTO push_deliveries(event,endpoint,appointment_id,kind,created_at)
    SELECT 'decision:'||NEW.id||':'||NEW.updated_at,s.endpoint,NEW.id,NEW.state,NEW.updated_at
    FROM push_subscriptions s WHERE s.user_id=NEW.user_id AND json_type(s.subscription,'$.keys')='object';
END;
