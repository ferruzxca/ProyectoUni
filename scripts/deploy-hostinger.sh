#!/usr/bin/env bash
set -euo pipefail

if [ ! -f .env ]; then
  echo "Falta el archivo .env"
  echo "Crea .env a partir de .env.example antes de desplegar."
  exit 1
fi

echo "Construyendo imágenes..."
docker compose build

echo "Levantando infraestructura..."
docker compose up -d mysql minio minio-init

echo "Aplicando migraciones..."
docker compose run --rm web pnpm db:deploy

echo "Levantando aplicación y Nginx..."
docker compose up -d web nginx

echo "Despliegue terminado."
echo "Si es un entorno nuevo y quieres datos demo, ejecuta:"
echo "docker compose run --rm web pnpm db:seed"
