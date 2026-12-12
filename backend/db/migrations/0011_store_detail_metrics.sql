ALTER TABLE discovery_daily_metrics
  ADD COLUMN store_detail_requests INTEGER NOT NULL DEFAULT 0
  CHECK (store_detail_requests >= 0);
