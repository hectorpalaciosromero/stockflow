# StockFlow Frontend (Angular)

Aplicacion de pagina unica (SPA) desarrollada en **Angular 20**, enfocada en rendimiento, modularidad y Clean Architecture mediante *Standalone Components*.

## 📂 Arquitectura de Directorios (`/src/app`)

El proyecto abandona los `NgModules` clasicos en favor de componentes independientes, organizados por dominio:

- `/pages`: Componentes de UI enrutables (Login, Dashboard, Inventario, Pedidos). Cada modulo se carga mediante **Lazy Loading** en `app.routes.ts` para optimizar el bundle inicial.
- `/services`: Clases inyectables (`@Injectable`) responsables de la logica de negocio y peticiones HTTP (`HttpClient`) hacia el API Gateway.
- `/models`: Interfaces de TypeScript fuertemente tipadas que reflejan exactamente los DTOs de Java (ej. `Pedido`, `Producto`).
- `/guards`: Proteccion de rutas del lado del cliente. `auth.guard.ts` bloquea el acceso a `/dashboard` si no existe un JWT valido en memoria.
- `/interceptors`: `auth.interceptor.ts` automatiza la inyeccion del header `Authorization: Bearer <token>` en todas las llamadas salientes HTTP.

---

## 🚀 Entorno de Desarrollo

### Pre-requisitos
- **Node.js**: v22.0+
- **NPM**: v10.0+ o superior.
- **Angular CLI**: v17+ (Global)

### Instalacion e Inicio
1. Instala las dependencias de Node:
   ```bash
   npm install
   ```
2. Levanta el servidor local de desarrollo:
   ```bash
   npm start
   ```
   *La aplicacion estara disponible en `http://localhost:4200/` y soportara Hot-Module Replacement (HMR).*

---

## ⚙️ Configuracion de Entornos

El frontend se comunica con el Backend a traves del **API Gateway**. La URL base esta centralizada en:
- `src/environments/environment.ts` (Desarrollo: `http://localhost:8080`)
- `src/environments/environment.prod.ts` (Produccion)

---

## 📦 Compilacion (Produccion)

Para generar la version minificada y lista para despliegue (AOT activado por defecto):
```bash
npm run build
```
Los archivos finales se generaran en la carpeta `/dist/frontend/browser/`, listos para ser servidos por Nginx, Apache o contenedores S3/Vercel.

---

## 👨‍💻 Autor

**Héctor Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=flat&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
