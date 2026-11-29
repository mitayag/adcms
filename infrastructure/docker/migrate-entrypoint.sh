#!/bin/sh
set -eu

PRISMA="/app/node_modules/.bin/prisma"

if [ "${1:-}" = "migrate" ] && [ "${2:-}" = "deploy" ]; then
  "$PRISMA" "$@"
  : "${APP_DB_USER:?APP_DB_USER is required for runtime privilege hardening}"
  case "$APP_DB_USER" in
    ''|*[!A-Za-z0-9_]*)
      echo "Refusing hardening: APP_DB_USER must be an identifier" >&2
      exit 1
      ;;
  esac
  sed "s/__APP_DB_USER__/${APP_DB_USER}/g" /app/harden.sql \
    | "$PRISMA" db execute --stdin
else
  exec "$PRISMA" "$@"
fi
