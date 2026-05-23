# CRM Personal

CRM personal para gestión de empresas, contactos y actividades comerciales.

## Stack

- **Next.js 16** (App Router)
- **Prisma 7** + SQLite (local, sin servidor)
- **Tailwind CSS v4**
- **lucide-react**

## Primeros pasos

### 1. Instalar dependencias

```bash
npm install
```

### 2. Crear la base de datos

```bash
npx prisma db push
```

Esto crea `prisma/dev.db` con todas las tablas definidas en `prisma/schema.prisma`.

### 3. Arrancar el servidor de desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Páginas

| Ruta | Descripción |
|---|---|
| `/` | Dashboard con stats y acciones urgentes |
| `/empresas` | Listado con búsqueda y filtros |
| `/empresas/nueva` | Formulario nueva empresa |
| `/empresas/[id]` | Detalle completo: info, contactos, actividades |
| `/empresas/[id]/editar` | Editar datos de la empresa |

## API Routes

| Método | Ruta | Acción |
|---|---|---|
| GET / POST | `/api/empresas` | Listar / crear |
| GET / PUT / DELETE | `/api/empresas/[id]` | Obtener / actualizar / eliminar |
| POST | `/api/empresas/[id]/contactos` | Crear contacto |
| PUT / DELETE | `/api/empresas/[id]/contactos/[contactoId]` | Editar / eliminar contacto |
| POST | `/api/empresas/[id]/actividades` | Crear actividad |
| DELETE | `/api/empresas/[id]/actividades/[actividadId]` | Eliminar actividad |

## Backup

La base de datos es el archivo `prisma/dev.db`. Para hacer backup, simplemente cópialo:

```bash
cp prisma/dev.db prisma/dev.db.backup
```

Para restaurar:

```bash
cp prisma/dev.db.backup prisma/dev.db
```

## Estructura del proyecto

```
app/
  page.tsx                      # Dashboard
  empresas/
    page.tsx                    # Listado de empresas
    nueva/page.tsx              # Formulario nueva empresa
    [id]/page.tsx               # Detalle de empresa
    [id]/editar/page.tsx        # Editar empresa
  api/empresas/...              # API routes
components/
  Nav.tsx
  EmpresaForm.tsx
  EmpresasClient.tsx
  EmpresaDetalleClient.tsx
  ServiceBadge.tsx
  StatusBadge.tsx
lib/
  prisma.ts                     # Singleton Prisma Client
types/
  index.ts                      # Tipos TypeScript
prisma/
  schema.prisma                 # Schema de la BD
  dev.db                        # SQLite (no versionado)
prisma.config.ts                # Config Prisma 7 (datasource URL)
```
