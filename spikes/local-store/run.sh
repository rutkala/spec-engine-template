#!/usr/bin/env bash
# DPL-001: run one zohelo-data source (load + dbt build + data tests) against a throwaway
# S3 store and Iceberg REST catalog. No secrets. Run from a zohelo-data checkout; needs docker.
set -euo pipefail
export STORAGE_ENDPOINT_URL=http://127.0.0.1:9000
export STORAGE_WRITE_ACCESS_KEY=test STORAGE_WRITE_SECRET_KEY=testtest
export STORAGE_LANDING_BUCKET_NAME=landing STORAGE_LAKEHOUSE_BUCKET_NAME=lake
export STORAGE_LAKEHOUSE_CATALOG_NAME=local STORAGE_LAKEHOUSE_CATALOG_URL=http://127.0.0.1:8181
export STORAGE_LAKEHOUSE_CATALOG_WRITE_TOKEN=unused DO_NOT_TRACK=1 PLATFORM_ACCOUNT_ID=local

moto_server -H 127.0.0.1 -p 9000 >/tmp/moto.log 2>&1 &
docker run -d --name catalog --network host \
  -e AWS_ACCESS_KEY_ID=test -e AWS_SECRET_ACCESS_KEY=testtest -e AWS_REGION=us-east-1 \
  -e CATALOG_WAREHOUSE=s3://lake/warehouse/ -e CATALOG_IO__IMPL=org.apache.iceberg.aws.s3.S3FileIO \
  -e CATALOG_S3_ENDPOINT=http://127.0.0.1:9000 -e CATALOG_S3_PATH__STYLE__ACCESS=true \
  apache/iceberg-rest-fixture
for i in $(seq 1 60); do curl -sf http://127.0.0.1:8181/v1/config >/dev/null && break; sleep 2; done
python - <<'PY'
import boto3
s3 = boto3.client("s3", endpoint_url="http://127.0.0.1:9000", region_name="us-east-1",
                  aws_access_key_id="test", aws_secret_access_key="testtest")
for b in ("landing", "lake"):
    s3.create_bucket(Bucket=b)
PY

# The one product change the spike needs: DuckDB must speak plain HTTP to the local store.
sed -i 's/url_style: path/url_style: path\n          use_ssl: false/' warehouse/profiles.yml
sed -i "s/replace('https:\/\/', '')/replace('https:\/\/', '') | replace('http:\/\/', '')/" warehouse/profiles.yml

S=nbp_interest_rates
for a in landing.extract landing.verify bronze.load bronze.verify; do
  echo "== $a"; python run.py activity --source $S --activity $a
done
echo "== dbt build"; python -c "import sys; from warehouse import build; sys.exit(build.main('nbp_policy_rates'))"
echo "== result"
python - <<'PY'
from ingestion.common.r2 import catalog
c = catalog()
for t in (("bronze", "nbp_interest_rate_items"), ("silver", "nbp_policy_rates")):
    print(t, c.load_table(t).scan().to_arrow().num_rows, "rows")
PY
