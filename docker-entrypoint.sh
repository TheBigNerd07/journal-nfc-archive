#!/bin/sh
set -eu

mkdir -p /data/uploads
npx prisma migrate deploy
npx prisma db seed

exec node server.js
