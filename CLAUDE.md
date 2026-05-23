# CRM Personal

## Stack
Next.js 14 App Router, Prisma + SQLite, Tailwind, TypeScript

## Base de datos
- Archivo: prisma/dev.db
- Modelos: Empresa, Contacto, Actividad
- Migraciones: npx prisma db push

## Comandos
- Dev: npm run dev
- DB push: npx prisma db push
- DB studio: npx prisma studio

## Convenciones
- API routes en app/api/
- Componentes en components/
- No usar 'any' en TypeScript