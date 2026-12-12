ALTER TABLE discovery_daily_metrics
  ADD CONSTRAINT discovery_daily_metrics_category_slug_safe
  CHECK (category_slug IN ('all', 'other') OR category_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
