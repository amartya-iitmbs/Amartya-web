#!/bin/sh
# Run with sh supabase/tests/content-sync.sh. Requires local PostgreSQL tools.
# Always start a new private cluster, with no TCP listener or application data.
set -eu
cd "$(dirname "$0")"
unset PGSERVICE PGHOSTADDR PGOPTIONS
export LC_ALL=C
bin=$(pg_config --bindir)
tmp=$(mktemp -d /tmp/amartya-sync.XXXXXX)
trap 'if [ -f "$tmp/db/postmaster.pid" ]; then "$bin/pg_ctl" -D "$tmp/db" -m fast -w stop; fi; rm -rf "$tmp"' EXIT
"$bin/initdb" -D "$tmp/db" --no-locale --encoding=UTF8 --auth-local=trust --auth-host=reject -U tester > "$tmp/init.log"
"$bin/pg_ctl" -D "$tmp/db" -l "$tmp/postgres.log" -o "-c listen_addresses='' -k $tmp" -w start

source=../migrations/0006_sync_content.sql
# Model the original tables before time, speaker and visibility columns.
sed '/^-- 2\./,$d' "$source" > "$tmp/legacy.sql"
echo 'commit;' >> "$tmp/legacy.sql"
# Simulate a future release, including two entries first created in /admin.
sed -e "s/'Winter Finance Bootcamp', 'bootcamp'/'New bootcamp title', 'bootcamp'/" \
    -e "s/'Finance and capital markets', 'Khan Academy'/'New course title', 'Khan Academy'/" \
    -e "s/'stat_members', '260+'/'stat_members', '275+'/" \
    -e "s/'bull-run-saavan-2026', /'first-admin-event', /" \
    -e "s/'damodaran-valuation-online', /'first-admin-resource', /" \
    "$source" > "$tmp/revision.sql"
"$bin/psql" -X -q -h "$tmp" -U tester -d postgres -v ON_ERROR_STOP=1 \
  -v legacy="$tmp/legacy.sql" -v revision="$tmp/revision.sql" -f content-sync.sql
