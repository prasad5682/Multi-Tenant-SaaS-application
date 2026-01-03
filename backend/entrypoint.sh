#!/bin/sh

echo "Waiting for database..."
sleep 5

echo "Running migrations..."
for file in ./migrations/*.sql; do
  echo "Running $file"
  PGPASSWORD=$DB_PASSWORD psql \
    -h $DB_HOST \
    -U $DB_USER \
    -d $DB_NAME \
    -f "$file"
done

echo "Running seed data..."
PGPASSWORD=$DB_PASSWORD psql \
  -h $DB_HOST \
  -U $DB_USER \
  -d $DB_NAME \
  -f ./seeds/seed_data.sql

echo "Starting backend server..."
node server.js
