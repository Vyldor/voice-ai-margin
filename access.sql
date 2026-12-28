-- Populate atomically from a trusted source. All times Unix seconds UTC.
CREATE TABLE access_sync(rights_through INTEGER NOT NULL,usage_through INTEGER NOT NULL) STRICT;
CREATE TABLE refund_gaps(account TEXT NOT NULL,product TEXT NOT NULL,since INTEGER NOT NULL,until INTEGER,PRIMARY KEY(account,product,since),CHECK(until IS NULL OR until>since)) STRICT;
CREATE TABLE ai_activity(event TEXT PRIMARY KEY,account TEXT NOT NULL,product TEXT NOT NULL,at INTEGER NOT NULL,outcome TEXT NOT NULL,usd_micro INTEGER NOT NULL) STRICT;
CREATE INDEX activity_time ON ai_activity(at);
