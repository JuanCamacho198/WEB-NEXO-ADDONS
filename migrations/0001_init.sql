CREATE TABLE addons (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  version TEXT NOT NULL,
  author TEXT NOT NULL,
  license TEXT NOT NULL,
  license_locked INTEGER NOT NULL DEFAULT 0,
  description_es TEXT,
  description_en TEXT,
  category TEXT NOT NULL,
  languages TEXT NOT NULL,
  install_url TEXT NOT NULL,
  resources TEXT NOT NULL,
  catalog_names TEXT NOT NULL,
  configuration_required INTEGER NOT NULL DEFAULT 0,
  configure_url TEXT,
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden', 'offline', 'removed')),
  manage_key_hash TEXT NOT NULL,
  visitor_key TEXT,
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_checked_at TEXT NOT NULL,
  failing_since TEXT,
  reviewed_at TEXT
);

CREATE UNIQUE INDEX addons_id_nocase ON addons (lower(id));
CREATE UNIQUE INDEX addons_install_url ON addons (install_url);
CREATE INDEX addons_listing ON addons (status, published_at DESC);
CREATE INDEX addons_refresh ON addons (status, last_checked_at);

CREATE TABLE reports (
  addon_id TEXT NOT NULL REFERENCES addons (id) ON DELETE CASCADE,
  visitor_key TEXT NOT NULL,
  reason TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL,
  PRIMARY KEY (addon_id, visitor_key)
);

CREATE INDEX reports_created ON reports (created_at);

-- Kept apart from `addons` so deleting a listing does not reset a visitor's daily allowance.
CREATE TABLE publish_log (
  visitor_key TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX publish_log_visitor ON publish_log (visitor_key, created_at);
CREATE INDEX publish_log_created ON publish_log (created_at);
