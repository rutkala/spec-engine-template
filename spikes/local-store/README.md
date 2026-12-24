# DPL-001: temporary test store

Result (2026-12-24): works. On a GitHub runner with no secrets, `zohelo-data` loaded
`nbp_interest_rates` into a throwaway S3 store (moto) and Iceberg REST catalog
(apache/iceberg-rest-fixture): Bronze 400 rows, Silver 390 rows, 8 of 8 dbt model and tests pass.

Needed in the data repo (DPL-008):
- `warehouse/profiles.yml`: allow a plain-HTTP store (`use_ssl`).
- `bronze.verify` calls the Cloudflare API for table settings; with a fake account it only warns.
  Skip that call for a local store.

Not covered yet: Python models, Gold models, per-block loaders, large sources, stored samples
(this run downloaded the two NBP files live).
