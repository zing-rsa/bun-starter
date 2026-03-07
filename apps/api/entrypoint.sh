#!/bin/sh
set -e

echo "Pushing database schema..."
bunx drizzle-kit push

echo "Starting API server..."
exec bun src/index.ts
