#!/bin/sh
set -e

create_service_database() {
  name="$1"
  password="$2"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres <<SQL
CREATE ROLE $name LOGIN PASSWORD '$password';
CREATE DATABASE $name OWNER $name;
REVOKE CONNECT ON DATABASE $name FROM PUBLIC;
SQL
}

create_service_database auth "$AUTH_DB_PASSWORD"
create_service_database timeline "$TIMELINE_DB_PASSWORD"
create_service_database letters "$LETTERS_DB_PASSWORD"
