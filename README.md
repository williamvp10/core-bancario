# Core Bancario

Demo de un core bancario en pesos colombianos con cuentas, transferencias internas y externas, cobros por QR, reversos y auditoría. Desarrollada con un enfoque API First y especificaciones de negocio verificables.

**Aplicación en vivo:** [central-banking-system.dokploywill.dpdns.org](https://central-banking-system.dokploywill.dpdns.org/)

## Probar la aplicación

Regístrate para abrir una cuenta de prueba con saldo inicial cero. Para probar operaciones con saldo preconfigurado, levanta el entorno local con las cuentas generadas por el script de configuración. Los saldos y las operaciones son simulados.

El portal permite consultar saldos e historial, hacer transferencias, crear y pagar cobros por QR, revisar eventos de auditoría y solicitar el reverso de transferencias completadas.

## Arquitectura

El monorepo usa pnpm workspaces y TypeScript. El portal Next.js sirve también como BFF y mantiene la sesión en cookies HttpOnly. Los servicios NestJS separan autenticación, pagos y auditoría; TypeORM conecta cada servicio a PostgreSQL con esquemas y credenciales aislados. RabbitMQ entrega eventos desde un outbox transaccional. El servicio `rail-mock` simula el banco externo y conserva transferencias y reversos en SQLite.

Compose define doce servicios, una red privada y volúmenes persistentes. En Dokploy el portal se publica por HTTPS y el resto de servicios queda dentro de la red privada.

## Arranque local

Requisitos: Docker Compose v2, Node.js 24 y Corepack/pnpm 10.25. Desde la raíz del repositorio:

```sh
corepack enable
pnpm install --frozen-lockfile
node tools/setup-env.mjs
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d --wait
```

El portal queda en `http://localhost:3000` por defecto. Si el puerto está ocupado, configura `WEB_PORT` en `.env`. El setup genera credenciales locales y conserva las existentes; `.env` está excluido de Git. Para detener los servicios sin borrar los datos:

```sh
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
```

No uses `down -v` si quieres conservar usuarios, saldos, eventos y resultados del riel.

| Servicio | URL local |
|---|---|
| Portal | `http://localhost:3000` (o `WEB_PORT`) |
| Swagger Auth | `http://localhost:3101/docs` |
| Swagger Payments | `http://localhost:3102/docs` |
| Swagger Audit | `http://localhost:3103/docs` |
| Health del portal | `http://localhost:3000/api/health` |

Los puertos de desarrollo se enlazan a loopback. PostgreSQL y RabbitMQ no se exponen públicamente; el override local los publica únicamente en `127.0.0.1`.

## Contratos y verificación

Los contratos OpenAPI son la fuente compartida por el backend y el frontend. `docs/browser.openapi.yaml` define la API del BFF hacia el navegador; `docs/openapi.yaml` define las APIs privadas; `docs/rail.openapi.yaml` define los tres endpoints del mock bancario. NestJS sirve Swagger por servicio desde esos contratos.

Los cobros QR son de un solo uso y vencen a las 24 horas. El pago genera una transferencia interna con los mismos controles de saldo, idempotencia y auditoría.

```sh
pnpm contracts
pnpm test
pnpm test:all
```

La matriz de [trazabilidad](docs/traceability.md) relaciona los requisitos con sus pruebas. El registro de [verificación](docs/verification.md) documenta las ejecuciones y sus resultados.

## Documentación

| Documento | Contenido |
|---|---|
| [Spec](docs/spec.md) | Reglas de negocio y criterios de aceptación |
| [Arquitectura](docs/architecture.md) | Servicios, límites, comunicación y diagramas |
| [Modelo de datos](docs/data-model.md) | Entidades, propiedad, transacciones e invariantes |
| [Links de cobro QR](docs/payment-links.md) | Spec técnica backend/frontend, seguridad, estados, contratos y gates |
| [API del navegador](docs/browser.openapi.yaml) | Contrato del portal/BFF con cookies HttpOnly |
| [API de servicios](docs/openapi.yaml) | Contratos privados de Auth, Payments y Audit |
| [API del riel](docs/rail.openapi.yaml) | Endpoints del banco simulado |
| [Eventos](docs/events.md) | Outbox, mensajes, reintentos y consumo |
| [Frontend](docs/frontend.md) | Pantallas, shadcn/ui, estados y temas |
| [Despliegue](docs/deployment.md) | Compose, `.env.dokploy`, redes y operación en Dokploy |
| [Verificación](docs/verification.md) | Pruebas, smoke e historial de validación |
| [Trazabilidad](docs/traceability.md) | Requisitos y estado de prueba por criterio |
| [Plan](docs/plan.md) | Flujo SDD, trunk-based y estado de entrega |
| [Decisiones](docs/adr/README.md) | Decisiones arquitectónicas registradas |
| [Uso de IA](docs/ai-log.md) | Delegación, integración y errores corregidos |
| [Colaboración](docs/collaboration.md) | Reglas de ownership e integración para agentes |
| [Graphify](docs/graphify.md) | Recuperación local del contexto del repo |
| [Guía de sustentación](docs/guia-sustentacion.md) | Arquitectura, recorrido de pagos, demo y preguntas probables |

## Alcance y límites

La demo usa saldos ficticios y un riel bancario simulado. La gestión de beneficiarios y la recuperación de contraseña por correo quedan fuera del alcance.

El archivo `.env.dokploy` contiene secretos y credenciales de demo de producción; se mantiene fuera de Git. Usa `.env.example` como referencia de nombres de variables y `docs/deployment.md` para configurar Dokploy. Mantén estables los IDs y las contraseñas demo entre despliegues, porque el seed es idempotente.
