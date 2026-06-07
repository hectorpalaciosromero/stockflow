# StockFlow Backend

Ecosistema de microservicios Java responsable de la lógica de negocio, seguridad y persistencia de datos.

## Servicios

### Infraestructura (Spring Cloud)
- **eureka-server** (`:8761`) — Registro y descubrimiento de servicios.
- **config-server** (`:8888`) — Configuración centralizada (`/config-repo`).
- **api-gateway** (`:8080`) — Proxy inverso, validación JWT, Circuit Breaker (Resilience4j).

### Core de Negocio
- **user-service** (`:8084`) — Usuarios, roles (ADMIN/USER) y emisión de JWT.
- **product-service** (`:8081`) — Catálogo de productos y categorías.
- **inventory-service** (`:8082`) — Control transaccional de stock (RabbitMQ Consumer).
- **order-service** (`:8083`) — Pedidos y patrón Saga coreografiado (RabbitMQ Publisher).
- **notification-service** (`:8085`) — Event sink de notificaciones (RabbitMQ Consumer).

## Compilación

Compilar los 8 módulos desde la raíz de `/backend`:
```bash
mvn clean install -DskipTests
```

Ejecución individual (requiere `eureka-server` y `config-server` activos):
```bash
mvn spring-boot:run -pl product-service
```

## Pruebas Unitarias

```bash
mvn clean test
```

## Dockerización

Cada microservicio incluye su propio `Dockerfile` basado en `eclipse-temurin:21-jre-alpine`.
La orquestación se gestiona desde el `docker-compose.yml` en la raíz del monorepo.
