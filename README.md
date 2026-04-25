# Campus Elevate LMS para Hostinger Node.js + MySQL

Plataforma LMS full-stack inspirada en Udemy, adaptada para desplegarse en **Hostinger App web de Node.js** usando **MySQL** como base de datos administrada. Incluye catálogo público, paneles por rol, cursos con 6 videos, examen final, certificados PDF, reportes CSV, gestión de APK y documentación de despliegue por ZIP o GitHub.

## Stack final

- Frontend + backend: `Next.js 16`
- Lenguaje: `TypeScript`
- ORM: `Prisma`
- Base de datos objetivo: `MySQL`
- Auth: `next-auth` con credenciales + JWT + RBAC
- Storage: `local` o `S3-compatible`
- UI: `Tailwind CSS`
- PDF: `pdf-lib`
- Charts: `Recharts`
- Local opcional: `Docker Compose` con `mysql`, `minio`, `nginx`

## Compatibilidad con Hostinger

Esta versión ya está adaptada al escenario recomendado para tu cuenta actual:

- Tipo de sitio en hPanel: `App web de Node.js`
- Base de datos: `MySQL Databases`
- Despliegue: `GitHub` o `ZIP`
- Versiones Node.js soportadas por Hostinger: `18.x`, `20.x`, `22.x`, `24.x`
- Recomendación para este proyecto: `20.x` o `22.x`

Referencias oficiales:

- https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/
- https://www.hostinger.com/support/how-to-migrate-a-node-js-application-to-hostinger/
- https://www.hostinger.com/support/how-to-select-the-node-js-version-for-your-application/

## Qué sitio debes crear en Hostinger

En `Sitios web`:

1. `Añadir sitio web`
2. Elige `App web de Node.js`
3. Usa un dominio o subdominio para el LMS

Recomendado:

- `lms.ferruzca.pro`
- `campus.ferruzca.pro`

No uses `Sitio web PHP/HTML personalizado` para este proyecto.

## Base de datos MySQL en Hostinger

En `Databases -> MySQL Databases` crea:

- una base nueva
- un usuario nuevo
- una contraseña fuerte

La forma mas segura en Hostinger es usar variables separadas:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=USUARIO
DB_PASSWORD=PASSWORD
DB_NAME=NOMBRE_BD
```

El proyecto ya soporta ese formato y construye `DATABASE_URL` internamente.

Si tu password tiene caracteres especiales y quieres evitar problemas de parsing, puedes usar:

```env
DB_PASSWORD_HEX=HEX_DEL_PASSWORD
```

Ejemplo: `Ferr2812$$` en hexadecimal es `46657272323831322424`

Si prefieres una sola variable, usa este formato:

```env
DATABASE_URL="mysql://USUARIO:PASSWORD@HOST:3306/NOMBRE_BD"
```

En muchos planes de Hostinger el host será `localhost`, pero debes usar el valor exacto que te muestre hPanel.

## Variables de entorno

Archivo base: [.env.example](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/.env.example)

Variables críticas:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_PASSWORD_HEX`
- `DB_NAME`
- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `APP_URL`
- `DEFAULT_ADMIN_EMAIL`
- `DEFAULT_ADMIN_PASSWORD`
- `SMTP_*`
- `STORAGE_DRIVER`
- `S3_*` si usarás bucket externo

## Scripts principales

```bash
pnpm install
pnpm lint
pnpm test
pnpm build
pnpm build:hostinger
pnpm db:deploy
pnpm db:seed
```

`build:hostinger` genera Prisma Client, aplica migraciones y compila la app. Es útil si Hostinger te pide un comando de build explícito.

## Desarrollo local con MySQL

1. Instala dependencias:

```bash
pnpm install
```

2. Levanta infraestructura local:

```bash
docker compose up -d mysql minio minio-init
```

3. Crea `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

4. Si usarás Docker local, cambia temporalmente `DATABASE_URL` a:

```env
DATABASE_URL="mysql://campus_user:campus_password@mysql:3306/campus_elevate"
```

5. Ejecuta migraciones:

```bash
pnpm db:deploy
```

6. Ejecuta el seed:

```bash
pnpm db:seed
```

7. Arranca la app:

```bash
pnpm dev
```

## Credenciales demo del seed

Después del seed:

- Super admin: `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD`
- Profesores demo: `DemoPass123!`
- Estudiantes demo: `DemoPass123!`

Usuarios de ejemplo:

- `andrea.navarro@campuselevate.local`
- `carlos.mejia@campuselevate.local`
- `lucia.martinez@campuselevate.local`
- `diego.salinas@campuselevate.local`
- `paola.reyes@campuselevate.local`
- `jorge.valdes@campuselevate.local`

## Estructura clave

```text
app/
  (public)/
  (auth)/
  (student)/
  (teacher)/
  (admin)/
  api/
src/
  components/
  lib/
  modules/
  server/
prisma/
  schema.prisma
  migrations/
  seed.ts
docker/
scripts/
tests/
```

## Prisma y base de datos

Archivos base:

- Schema: [prisma/schema.prisma](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/prisma/schema.prisma)
- Config: [prisma.config.ts](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/prisma.config.ts)
- Seed: [prisma/seed.ts](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/prisma/seed.ts)
- Migración inicial: [prisma/migrations/0001_init/migration.sql](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/prisma/migrations/0001_init/migration.sql)

## Flujo de despliegue en Hostinger con ZIP

### 1. Crear sitio

En hPanel:

1. `Sitios web`
2. `Añadir sitio web`
3. `App web de Node.js`

### 2. Crear base MySQL

En hPanel:

1. `Databases`
2. `MySQL Databases`
3. Crear base, usuario y contraseña

### 3. Preparar variables

En el panel de tu app Node.js agrega como mínimo:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=USUARIO
DB_PASSWORD=PASSWORD
DB_NAME=NOMBRE_BD
NEXTAUTH_URL=https://lms.ferruzca.pro
APP_URL=https://lms.ferruzca.pro
NEXTAUTH_SECRET=un-secreto-largo-y-aleatorio
DEFAULT_ADMIN_EMAIL=admin@ferruzca.pro
DEFAULT_ADMIN_PASSWORD=TuPasswordSegura123!
STORAGE_DRIVER=local
```

Si usarás storage externo:

```env
STORAGE_DRIVER=s3
S3_ENDPOINT=...
S3_REGION=...
S3_BUCKET=...
S3_ACCESS_KEY=...
S3_SECRET_KEY=...
S3_FORCE_PATH_STYLE=true
```

### 4. Subir código

Hostinger soporta dos métodos:

- conectar repositorio GitHub
- subir `.zip`

Para ZIP:

1. Sube el archivo `.zip`
2. Selecciona Node.js `20.x` o `22.x`
3. Si Hostinger pregunta comandos:

Build command:

```bash
pnpm build:hostinger
```

Start command:

```bash
pnpm start
```

### 5. Primer despliegue

Orden recomendado:

1. crea el sitio Node.js
2. crea la base MySQL
3. agrega variables de entorno
4. sube el ZIP
5. ejecuta el deploy

### 6. Seed inicial

Si Hostinger te da terminal/SSH para la app, ejecuta:

```bash
pnpm db:seed
```

Si no, puedes dejar el proyecto desplegado y luego ejecutar el seed desde un entorno que apunte a esa misma `DATABASE_URL`.

## Storage en producción

El proyecto soporta:

- `local`: útil para desarrollo o despliegues simples
- `s3`: recomendado para producción real

En Hostinger Node.js, `local` puede funcionar, pero si redespliegas y reemplazas archivos del contenedor o del entorno, conviene usar un bucket S3-compatible para materiales, videos, APKs y certificados.

## Docker local

Archivos:

- [docker-compose.yml](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/docker-compose.yml)
- [Dockerfile](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/Dockerfile)
- [docker/nginx/default.conf](/Users/raulferruzca/Documents/Documentos/Escuela/UnDecimoCuatrimestre/Nube/SegundoParcial/ProyectoUni/docker/nginx/default.conf)

Stack local:

- `mysql`
- `minio`
- `minio-init`
- `web`
- `nginx`

## Calidad verificada

Validaciones ejecutadas sobre esta versión:

- `pnpm lint`
- `pnpm test`
- `pnpm build`

## Notas funcionales

- Un curso no se publica si no tiene exactamente 6 videos.
- Un curso no se publica si no tiene 10 preguntas válidas.
- El examen aprueba con `80/100` o más.
- El certificado solo se emite si existe intento aprobado.
- Los paneles están separados por rol: estudiante, profesor y super admin.
- El sitio público y la interfaz principal están en español.
