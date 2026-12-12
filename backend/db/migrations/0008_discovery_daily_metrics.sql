CREATE TABLE discovery_daily_metrics (
  metric_day DATE NOT NULL DEFAULT CURRENT_DATE,
  category_slug VARCHAR(64) NOT NULL,
  discovery_requests INTEGER NOT NULL DEFAULT 0 CHECK (discovery_requests >= 0),
  no_result_requests INTEGER NOT NULL DEFAULT 0 CHECK (no_result_requests >= 0),
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  archived_at DATE,
  PRIMARY KEY (metric_day, category_slug),
  CHECK (no_result_requests <= discovery_requests),
  CHECK ((is_archived AND archived_at IS NOT NULL) OR (NOT is_archived AND archived_at IS NULL))
);

COMMENT ON TABLE discovery_daily_metrics IS
  'Daily anonymous counts only; never stores query text, user IDs, session IDs, or client addresses.';
