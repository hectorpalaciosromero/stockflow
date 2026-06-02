# StockFlow Backend

Este repositorio contiene el ecosistema de microservicios Java encargado de la lógica de negocio, seguridad y persistencia de datos de StockFlow.

## 🏗️ Arquitectura de Servicios

El sistema está construido sobre **Spring Boot 3.2** y orquestado con **Spring Cloud 2023**.

### Infraestructura (Spring Cloud)
- **eureka-server (`:8761`)**: Servidor de descubrimiento. Permite balanceo de carga en el lado del cliente y resolución dinámica de IPs.
- **config-server (`:8888`)**: Configuración centralizada. Expone los archivos `.yml` del directorio `/config-repo` al resto del cluster.
- **api-gateway (`:8080`)**: Proxy inverso y punto único de entrada. Implementa validación de tokens JWT y protección contra fallos mediante Circuit Breaker (Resilience4j).

### Core de Negocio & Eventos (EDA)
- **customer-service (`:8084`)**: Gestión de usuarios, roles (ADMIN/USER) y emisión de JWT.
- **product-service (`:8081`)**: Catálogo y categorías.
- **inventory-service (`:8082`)**: Control transaccional de stock. Suscrito a RabbitMQ para deducción de stock.
- **order-service (`:8083`)**: Orquestador de ventas (Patrón Saga). Emite eventos a RabbitMQ.
- **notification-service (`-`)**: Consumidor asíncrono para enviar notificaciones de estado por correo (RabbitMQ).

---

## 💻 Desarrollo Local

### Pre-requisitos
- JDK 21+
- Maven 3.9+
- MySQL 8.0+

### Variables de Entorno y Configuración Cloud-Native
Los microservicios usan resolución dinámica de variables (ej. `${DB_HOST:localhost}`). Por defecto, esperan conectarse a MySQL localmente, pero en modo Docker detectan la red virtual de contenedores sin modificar el código fuente.
Credenciales por defecto:
- **User:** `root`
- **Password:** `hectorpalacios`

### Compilación Global
Para compilar los 8 módulos simultáneamente desde la raíz del directorio `/backend`:
```bash
mvn clean install -DskipTests
```

### Ejecución Individual
Si estás desarrollando un feature específico y solo necesitas levantar un servicio (ej. `product-service`):
```bash
mvn spring-boot:run -pl product-service
```
*(Nota: Asegúrate de que `eureka-server` y `config-server` estén corriendo primero).*

---

## 🐳 Dockerización & CI/CD

Cada microservicio contiene su propio `Dockerfile` optimizado. 
Se emplea la imagen `eclipse-temurin:21-jre-alpine` para garantizar despliegues extremadamente ligeros y seguros.

El código fuente está validado por un Pipeline de **GitHub Actions** que ejecuta `mvn clean compile` en cada Push a la rama principal.

---

## 🧪 Pruebas Unitarias (QA)

El core lógico (`order-service`) está resguardado por una suite de pruebas aisladas usando **JUnit 5 y Mockito**.
Para ejecutar los reportes de calidad:
```bash
cd order-service
mvn test
```

---

## 👨‍💻 Autor

**Héctor Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=flat&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
