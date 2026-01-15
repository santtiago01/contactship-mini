# Contactship Mini - Backend

Microservicio para gestión de leads, sincronización automática y generación de resúmenes usando IA.

## Tecnologías

- NestJS + TypeScript
- PostgreSQL (Supabase)
- Redis (cache)
- Bull (colas)
- Cron Scheduler
- OpenAI / IA para resúmenes

## Endpoints

| Método | Ruta | Descripción |
|--------|-----|------------|
| POST | /leads/create-lead | Crear lead manual |
| GET | /leads | Listar todos los leads |
| GET | /leads/:id | Obtener detalle de lead (cache Redis) |
| POST | /leads/:id/summarize | Generar summary y next_action con IA |

## Configuración

1. Copiar `.env.example` a `.env` y completar variables.
2. Instalar dependencias:

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```