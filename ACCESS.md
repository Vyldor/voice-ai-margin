# AI spend after a full refund

[Try the two-day fictional example](https://vyldor.github.io/voice-ai-margin/access.html). It runs locally in the browser. The separate read-only monitor below runs on your server and requires a prepared database. It cannot infer access rights from payment data alone.

## One-time integration

Use Node 26 and a trusted local SQLite file populated by your own application. See [access.sql](access.sql) for the schema. Use the same opaque ASCII account and product IDs across sources (letters, digits, underscores or hyphens, 1–64 characters). Keep customer details and credentials out. All timestamps are UTC Unix seconds. Intervals include the start and exclude the end.

- Write a refund_gaps interval only after a confirmed full refund has ended **all** access rights for this account and product. Start after any grace or allowed work. Exclude free, partial, manual and parallel entitlements. End at reinstatement or repurchase. NULL means still open. If unsure, withhold the sync watermark until reconciled.
- Write ai_activity at the actual service time, not invoice posting time. Use globally unique event IDs. Record actual incremental USD cost in millionths of a dollar for served jobs, and zero for denied attempts. Exclude jobs contractually allowed to finish. A denial is evidence of one attempt only.
- Update the single access_sync row atomically with the data. Both timestamps certify completeness up to that second. The earlier watermark closes a rolling 24-hour window. A source over an hour old, future timestamps on the sync row, more than 50,000 matching intervals or 500,000 activity rows in the window stop the check.

Run from this directory. The first command tests fictional records. The second prints one local report. The third polls every 15 minutes until stopped.

```sh
node access.test.cjs
node access-watch.cjs /private/monitor.sqlite
node access-watch.cjs /private/monitor.sqlite --watch
```

Keep stdout private. Issues include account and product IDs and cost in microdollars. Watch mode prints changed issue lists and reports outages on stderr. A disappearing issue can mean it aged out of the window. Never sum rolling reports or claim measured savings from inactivity. Costs are review candidates, not recoverable debt. No provider connection, remote alert, access change or charge is performed.
