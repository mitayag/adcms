#!/bin/sh
# PID-1 signal forwarder for graceful container shutdown.
set -eu
if [ "$#" -eq 0 ]; then
  echo "adcms-entrypoint: missing command" >&2
  exit 64
fi
"$@" &
child=$!
signalled=0
forward() {
  signalled=1
  kill -TERM "$child" 2>/dev/null || true
}
trap forward TERM INT
set +e
wait "$child"
status=$?
set -e
if [ "$signalled" = "1" ]; then
  wait "$child" 2>/dev/null || true
  exit 0
fi
exit "$status"
