ALTER TABLE discovery_daily_metrics
  ADD COLUMN product_detail_requests INTEGER NOT NULL DEFAULT 0
  CHECK (product_detail_requests >= 0);
