# StockFlow 📦

![Java](https://img.shields.io/badge/Java-21-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen.svg)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2023.0.1-blueviolet.svg)
![Angular](https://img.shields.io/badge/Angular-20-red.svg)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue.svg)
![Architecture](https://img.shields.io/badge/Architecture-Microservices-purple.svg)

**StockFlow** es un sistema empresarial de gestion de inventario y pedidos, disenado bajo una arquitectura de microservicios robusta y tolerante a fallos. 

Este repositorio esta estructurado como un **Monorepo**, dividiendo los ecosistemas de backend y frontend para garantizar una escalabilidad limpia y flujos de CI/CD independientes.

---

## 🏗️ Estructura del Monorepo

```text
stockflow/
 ├── backend/            # Ecosistema Java (7 Microservicios + Config Repo)
 ├── frontend/           # Ecosistema Node (Aplicacion SPA Angular 20)
 ├── start-all.ps1       # Orquestador local de despliegue
 └── init-databases.sql  # Script de inicializacion de bases de datos
```

> **Nota:** Para documentacion detallada a nivel de ecosistema, revisa [`backend/README.md`](backend/README.md) y [`frontend/README.md`](frontend/README.md).

---

## ⚙️ Arquitectura de Servicios

| Servicio | Puerto | Contexto | Responsabilidad |
|----------|--------|----------|-----------------|
| **eureka-server** | `:8761` | Infra | Registro y descubrimiento de servicios |
| **config-server** | `:8888` | Infra | Configuracion centralizada (`/config-repo`) |
| **api-gateway** | `:8080` | Infra | Enrutamiento, validacion JWT y Circuit Breaker |
| **product-service** | `:8081` | Core | Catalogo de productos y categorias |
| **inventory-service** | `:8082` | Core | Control de stock y movimientos historicos |
| **order-service** | `:8083` | Core | Transacciones de venta (Validacion via Feign) |
| **customer-service**| `:8084` | Core | Usuarios, roles y emision de tokens JWT |
| **frontend** | `:4200` | UI | Interfaz de usuario (Angular) |

---

## 🚀 Inicio Rapido (Desarrollo Local)

### 1. Pre-requisitos
- **Java 21** configurado en tu `JAVA_HOME`.
- **Node.js 22+**
- **Maven 3.9+**
- **MySQL 8** ejecutandose en el puerto 3306.

### 2. Preparar Bases de Datos
Los microservicios estan aislados y requieren 4 bases de datos independientes. Ejecuta el script raiz para crearlas:
```bash
mysql -u root -p < init-databases.sql
```
*(Las tablas se crearan automaticamente mediante Hibernate `ddl-auto: update`).*

### 3. Levantar el ecosistema completo
Usa el orquestador de PowerShell para levantar los 8 modulos en el orden correcto (Eureka -> Config -> Microservicios -> Gateway -> Angular):
```powershell
.\start-all.ps1
```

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

## 🛡️ Stack Tecnologico Destacado

- **Backend:** Spring Cloud Netflix Eureka, Spring Cloud Config, Spring Cloud Gateway, OpenFeign, Resilience4j (Circuit Breaker).
- **Seguridad:** JSON Web Tokens (JWT) firmados con HMAC-SHA256, BCrypt Password Encoding, CORS Global.
- **Frontend:** Angular 20 Standalone Components, Reactive Forms, HttpInterceptors, AuthGuards.
- **Persistencia:** Spring Data JPA, Hibernate Dialect MySQL.

---

## 👨‍💻 Autor

**Héctor Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=flat&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
