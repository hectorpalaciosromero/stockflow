# StockFlow Backend

Este repositorio contiene el ecosistema de microservicios Java encargado de la logica de negocio, seguridad y persistencia de datos de StockFlow.

## 🏗️ Arquitectura de Servicios

El sistema esta construido sobre **Spring Boot 3.2** y orquestado con **Spring Cloud 2023**.

### Infraestructura (Spring Cloud)
- **eureka-server (`:8761`)**: Servidor de descubrimiento. Permite balanceo de carga en el lado del cliente y resolucion dinamica de IPs.
- **config-server (`:8888`)**: Configuracion centralizada. Expone los archivos `.yml` del directorio `/config-repo` al resto del cluster.
- **api-gateway (`:8080`)**: Proxy inverso y punto unico de entrada. Implementa validacion de tokens JWT y proteccion contra fallos mediante Circuit Breaker (Resilience4j).

### Core de Negocio
- **customer-service (`:8084`)**: Gestion de usuarios, roles (ADMIN/USER) y emision de JWT.
- **product-service (`:8081`)**: Catalogo y categorias.
- **inventory-service (`:8082`)**: Control transaccional de stock.
- **order-service (`:8083`)**: Orquestador de ventas. Utiliza **OpenFeign** para comunicarse sincronamente con Inventario y Clientes garantizando la integridad de la orden.

---

## 💻 Desarrollo Local

### Pre-requisitos
- JDK 21+
- Maven 3.9+
- MySQL 8.0+

### Variables de Entorno (Base de Datos)
Por defecto, los microservicios esperan conectarse a MySQL en `localhost:3306` con las siguientes credenciales (definidas en el Config Server):
- **User:** `root`
- **Password:** `hectorpalacios`

### Compilacion Global
Para compilar los 7 modulos simultaneamente desde la raiz del directorio `/backend`:
```bash
mvn clean install -DskipTests
```

### Ejecucion Individual
Si estas desarrollando un feature especifico y solo necesitas levantar un servicio (ej. `product-service`):
```bash
mvn spring-boot:run -pl product-service
```
*(Nota: Asegurate de que `eureka-server` y `config-server` esten corriendo primero).*

---

## 👨‍💻 Autor

**Héctor Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=flat&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
