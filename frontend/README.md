# StockFlow Frontend (Angular)

Aplicación de página única (SPA) desarrollada en **Angular 20**, enfocada en rendimiento, modularidad y Clean Architecture mediante *Standalone Components*.

## 📂 Arquitectura de Directorios (`/src/app`)

El proyecto abandona los `NgModules` clasicos en favor de componentes independientes, organizados por dominio:

- `/pages`: Componentes de UI enrutables (Login, Dashboard, Inventario, Pedidos). Cada modulo se carga mediante **Lazy Loading** en `app.routes.ts` para optimizar el bundle inicial.
- `/services`: Clases inyectables (`@Injectable`) responsables de la lógica de negocio y peticiones HTTP (`HttpClient`) hacia el API Gateway.
- `/models`: Interfaces de TypeScript fuertemente tipadas que reflejan exactamente los DTOs de Java (ej. `Pedido`, `Producto`).
- `/guards`: Protección de rutas del lado del cliente. `auth.guard.ts` bloquea el acceso a `/dashboard` si no existe un JWT válido en memoria.
- `/interceptors`: `auth.interceptor.ts` automatiza la inyección del header `Authorization: Bearer <token>` en todas las llamadas salientes HTTP.

---

## 🚀 Entorno de Desarrollo

### Pre-requisitos
- **Node.js**: v22.0+
- **NPM**: v10.0+ o superior.
- **Angular CLI**: v17+ (Global)

### Instalación e Inicio
1. Instala las dependencias de Node:
   ```bash
   npm install
   ```
2. Levanta el servidor local de desarrollo:
   ```bash
   npm start
   ```
   *La aplicación estará disponible en `http://localhost:4200/` y soportará Hot-Module Replacement (HMR).*

---

## ⚙️ Configuración de Entornos

El frontend se comunica con el Backend a través del **API Gateway**. La URL base está centralizada en:
- `src/environments/environment.ts` (Desarrollo: `http://localhost:8080`)
- `src/environments/environment.prod.ts` (Producción)

---

## 📦 Compilación (Producción)

Para generar la versión minificada y lista para despliegue (AOT activado por defecto):
```bash
npm run build
```
Los archivos finales se generarán en la carpeta `/dist/frontend/browser/`.

---

## 🐳 Dockerización & CI/CD (Modo Producción)

El frontend utiliza una estrategia de Docker **Multi-Stage (Multi-Etapa)** para maximizar la seguridad y el rendimiento:
1. **Fase Builder:** Un contenedor de Node 22 compila el código TypeScript/Angular.
2. **Fase WebServer:** Solo los archivos estáticos ya compilados (HTML/CSS/JS) se transfieren a un servidor **NGINX Alpine** ultraligero. Node.js jamás llega a producción.
3. Se incluye un archivo `nginx.conf` personalizado para manejar el enrutamiento interno de la SPA (Redireccionamiento al `index.html`).

El despliegue local está auditado por **GitHub Actions**, garantizando que cada actualización pase por un `npm run build` automático en los servidores de CI/CD.

---

## 📫 Contacto

**Héctor Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=flat&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
