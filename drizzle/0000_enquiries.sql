CREATE TABLE enquiries (
  id TEXT PRIMARY KEY NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  company TEXT NOT NULL,
  website TEXT NOT NULL,
  service TEXT NOT NULL,
  message TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX enquiries_email_created ON enquiries (email, created_at);
