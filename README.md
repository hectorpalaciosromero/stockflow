# StockFlow

Sistema de gestión de inventario y pedidos basado en arquitectura de microservicios. Implementa un patrón saga coreografiado mediante mensajería asíncrona para mantener la consistencia entre pedidos e inventario.

## Estructura del Proyecto

El repositorio está dividido en dos ecosistemas principales:

```text
stockflow/
 ├── backend/            # Spring Boot (Java 21)
 │    ├── api-gateway        # Enrutamiento y validación JWT
 │    ├── config-server      # Configuración centralizada
 │    ├── eureka-server      # Service Discovery
 │    ├── inventory-service  # Gestión de stock (RabbitMQ Consumer)
 │    ├── notification-service # Simulador de notificaciones (RabbitMQ Consumer)
 │    ├── order-service      # Pedidos (RabbitMQ Publisher)
 │    ├── product-service    # Catálogo (CRUD)
 │    └── user-service       # Autenticación y perfiles
 ├── frontend/           # Angular 20 SPA
 ├── docker-compose.yml  # Orquestación local
 └── init-databases.sql  # Script DDL de inicialización
```

## Requisitos Previos

- Java 21
- Node.js 22+
- Maven 3.9+
- Docker y Docker Compose

## Inicialización (Desarrollo Local)

1. **Variables de Entorno**
   Copiar `.env.example` a `.env` y configurar las credenciales locales de MySQL, JWT y RabbitMQ.

2. **Ejecución de Infraestructura Base**
   Levantar dependencias (MySQL, RabbitMQ) y servicios de registro/configuración. El contenedor de MySQL creará las 4 bases de datos automáticamente en su primer inicio usando `init-databases.sql`:
   ```bash
   docker-compose up -d mysql rabbitmq eureka-server config-server
   ```

3. **Ejecución de Servicios de Negocio**
   Se recomienda ejecutar los microservicios restantes (`product`, `inventory`, `order`, `user`, `gateway`) directamente desde el IDE (IntelliJ/Eclipse) para facilitar la depuración, o compilarlos y levantarlos vía Docker:
   ```bash
   cd backend && mvn clean install -DskipTests
   docker-compose up -d --build
   ```

4. **Frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```

## Pruebas Unitarias

La lógica de dominio y los servicios core están cubiertos por tests unitarios (JUnit 5 + Mockito). Para ejecutar la suite completa de los 9 módulos:

```bash
cd backend
mvn clean test
```

## URLs Útiles (Desarrollo)

- **Frontend:** http://localhost:4200
- **API Gateway:** http://localhost:8080
- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **Eureka Dashboard:** http://localhost:8761

## Stack Tecnológico

- **Backend:** Java 21, Spring Boot 3.2, Spring Cloud (Eureka, Gateway, Config), Spring Data JPA
- **Mensajería:** RabbitMQ (Event-Driven Architecture)
- **Seguridad:** JWT (HS256)
- **Frontend:** Angular 20, SCSS
- **Base de Datos:** MySQL 8
- **Infra:** Docker Compose

---

## 📫 Contacto

**Hector Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=flat&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
