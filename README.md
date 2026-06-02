# StockFlow 📦

![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen.svg)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2023.0.1-blueviolet.svg)
![Angular](https://img.shields.io/badge/Angular-20-red.svg)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg?logo=docker&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-Messaging-FF6600.svg?logo=rabbitmq&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF.svg?logo=github-actions&logoColor=white)
![JUnit 5](https://img.shields.io/badge/Testing-JUnit_5-25A162.svg)
![Architecture](https://img.shields.io/badge/Architecture-Microservices-purple.svg)

**StockFlow** es un sistema empresarial de gestión de inventario y pedidos, diseñado bajo una arquitectura de microservicios robusta y tolerante a fallos. 

Este repositorio está estructurado como un **Monorepo**, dividiendo los ecosistemas de backend y frontend para garantizar una escalabilidad limpia y flujos de CI/CD independientes.

---

## 📦 Estructura del Monorepo

```text
stockflow/
 ├── backend/            # Ecosistema Java (8 Microservicios + Config Repo)
 ├── frontend/           # Ecosistema Node (Aplicacion SPA Angular 20)
 ├── .github/workflows/  # Pipeline CI/CD (Integracion Continua)
 ├── docker-compose.yml  # Orquestador Cloud-Native (Modo Produccion)
 ├── start-all.ps1       # Orquestador local de despliegue (Modo Dev)
 └── init-databases.sql  # Script de inicializacion de bases de datos
```

> **Nota:** Para documentación detallada a nivel de ecosistema, revisa [`backend/README.md`](backend/README.md) y [`frontend/README.md`](frontend/README.md).

---

## ⚙️ Arquitectura de Servicios

| Servicio | Puerto | Contexto | Responsabilidad |
|----------|--------|----------|-----------------|
| **eureka-server** | `:8761` | Infra | Registro y descubrimiento de servicios |
| **config-server** | `:8888` | Infra | Configuración centralizada (`/config-repo`) |
| **api-gateway** | `:8080` | Infra | Enrutamiento, validación JWT y Circuit Breaker |
| **product-service** | `:8081` | Core | Catálogo de productos y categorías |
| **inventory-service** | `:8082` | Core | Control de stock (Consumidor RabbitMQ) |
| **order-service** | `:8083` | Core | Transacciones de venta (Productor RabbitMQ) |
| **customer-service**| `:8084` | Core | Usuarios, roles y emisión de tokens JWT |
| **notification-service**| `-` | Core | Notificaciones asíncronas (Consumidor RabbitMQ) |
| **frontend** | `:4200` | UI | Interfaz de usuario (Angular) |

---

## 🚀 Inicio Rapido (Desarrollo Local)

### 1. Pre-requisitos
- **Java 21** configurado en tu `JAVA_HOME`.
- **Node.js 22+**
- **Maven 3.9+**
- **MySQL 8** ejecutandose en el puerto 3306.
- **RabbitMQ 3** ejecutandose en el puerto 5672 (puedes instalarlo local o correrlo vía Docker).

### 2. Preparar Bases de Datos
Los microservicios estan aislados y requieren 4 bases de datos independientes. Ejecuta el script raiz para crearlas:
```bash
mysql -u root -p < init-databases.sql
```
*(Las tablas se crearan automaticamente mediante Hibernate `ddl-auto: update`).*

### 3. Ejecución Modo Desarrollo (Local)
Usa el orquestador de PowerShell para levantar los 8 modulos en el orden correcto (Eureka -> Config -> Microservicios -> Gateway -> Angular):
```powershell
.\start-all.ps1
```

### 4. Ejecución Modo Producción (Docker Cloud-Native)
El ecosistema está 100% dockerizado usando imágenes *Alpine* pre-compiladas para el backend y *Nginx Multi-stage* para el frontend, evitando crasheos por OOM (Out of Memory).
1. Compila el backend primero: `cd backend && mvn clean install -DskipTests`
2. Levanta la infraestructura con Docker Compose:
```bash
docker-compose up -d --build
```

---

## 🧪 QA Engineering (Pruebas Automatizadas)

El microservicio critico de negocio (`order-service`) cuenta con una suite de pruebas unitarias robustas (JUnit 5 + Mockito).
Se utiliza el patron arquitectonico de *Aislamiento (Mocks)* para validar la capa matematica y las reglas de negocio sin necesidad de arrancar el contexto de Spring completo.

Para auditar el codigo, ejecuta:
```bash
cd backend/order-service
mvn test
```

---

## 📚 Documentación API (Swagger)

La documentación OpenAPI 3.0 está agregada a nivel del **API Gateway** usando Springdoc. El Gateway unifica dinámicamente las especificaciones JSON de los 4 microservicios en una sola interfaz UI.

Acceso local:
👉 **`http://localhost:8080/swagger-ui.html`**

> [!NOTE]
> **Nota sobre Swagger en Producción:** Swagger UI está habilitado intencionalmente para fines de demostración (portafolio). Los endpoints de negocio reales mantienen su seguridad intacta mediante JWT. En un entorno de producción real, Swagger se apaga vía `springdoc.api-docs.enabled=false` o se oculta detrás de una VPN.

---

## 🔐 Credenciales y Accesos por Defecto

### Panel de Control Eureka
- **URL:** `http://localhost:8761`
- **Usuario:** `admin`
- **Password:** `admin123`

### Aplicacion Web (Frontend)
- **URL:** `http://localhost:4200`
- *(Las credenciales de acceso se gestionan directamente registrando un nuevo usuario en la pantalla de Login de la aplicacion).*

---

## 🚀 Stack Tecnológico Destacado

- **Arquitectura:** Event-Driven Architecture (EDA), Patrón Saga (Coreografía), CQRS ligero.
- **Backend:** Spring Cloud Netflix Eureka, Spring Cloud Config, Spring Cloud Gateway, OpenFeign.
- **Mensajería:** RabbitMQ, Spring AMQP.
- **Seguridad:** JSON Web Tokens (JWT) firmados con HMAC-SHA256, BCrypt Password Encoding, CORS Global.
- **Frontend:** Angular 20 Standalone Components, Reactive Forms, HttpInterceptors, AuthGuards.
- **Persistencia:** Spring Data JPA, Hibernate Dialect MySQL.
- **DevOps & QA:** Docker Compose, Nginx, GitHub Actions (CI/CD Pipeline), JUnit 5, Mockito.

---

## 👨‍💻 Autor

**Héctor Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=flat&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
