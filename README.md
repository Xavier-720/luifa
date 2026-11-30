# Las Camisetas de Luifa — Tienda online

Tienda full-stack que reproduce el sitio público [camisetasluifa.netlify.app](https://camisetasluifa.netlify.app/): **API REST en Java 21 + Spring Boot 3.5 (Maven)**, base de datos **PostgreSQL** (Flyway para migraciones) y **frontend en React 18 + Vite**. Incluye un panel de administración con login (JWT + BCrypt) desde el que se edita **todo** lo que se ve en la tienda.

---

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring Web, Spring Data JPA, Spring Security, Flyway, Lombok |
| Base de datos | PostgreSQL 16 |
| Frontend | React 18, Vite 5, CSS propio (sin framework) |
| Imágenes | URLs (Google Drive, etc.) o subida a Supabase Storage |
| Pedidos | Se guardan en la base y se cierran por WhatsApp |
| Deploy | Backend en Render (Docker), frontend en Netlify, base en Supabase |

---

## Qué incluye

### Tienda pública

- Portada con imagen de fondo editable, buscador y accesos rápidos.
- Catálogo con filtros por tipo, talle, ofertas, favoritos y orden; búsqueda sin acentos.
- Tarjetas con foto, etiquetas (nuevo, últimas unidades, agotada), precio, cuotas y talles disponibles.
- Ficha de producto con galería, selector de talle, "también te puede gustar" y guía de talles.
- Carrito con datos de entrega, cálculo de envío y mensaje de WhatsApp; el pedido se registra antes de abrir WhatsApp.
- **Mystery Box**: packs de 1, 3 y 5 camisetas con ahorro calculado y flujo de armado.
- Secciones de opiniones, cómo comprar, medios de pago y preguntas frecuentes.
- Modo claro/oscuro, favoritos y "vistos recientemente" guardados en el navegador.
- Diseño responsive (probado a 390 px) y navegación por enlaces directos:
  `#p-CODIGO` (ficha), `#mystery-sec`, `#talles-info`, `#admin`.

### Panel de administración — editar TODO

Se entra desde **⚙ Admin** o `#admin`. Todas las rutas `/api/admin/**` exigen rol `ADMIN`.

| Pestaña | Qué permite editar |
|---|---|
| **Dashboard** | Resumen de productos, cajas, pedidos y ventas. |
| **Productos** | Crear, editar, eliminar, ocultar/mostrar y **reordenar arrastrando**. Campos: código, nombre, tipo (Fútbol, Básquet, MLB, NFL, NHL, Street), prenda, dorsal, versión, descripción, precio, precio de lista (calcula el descuento), talles, últimas unidades, agotada, destacada e imágenes. |
| **Agregar** | Alta rápida de una camiseta con los mismos campos. |
| **Mystery Box** | Crear, editar, destacar, eliminar y reordenar los packs (nombre, precio, cantidad, etiqueta). |
| **Contenido** | **Todo lo visible**: logo/marca, barra de anuncios, encabezado, **imagen de fondo y textos de la portada**, beneficios, títulos y filtros del catálogo, accesos rápidos, categorías, textos de Mystery Box, opiniones, cómo comprar, guía de talles, preguntas frecuentes, pie de página, contacto/WhatsApp, medios de pago, opciones de entrega y textos de botones/avisos. Dos modos: **formulario guiado** o **JSON completo**. |
| **Pedidos** | Ver pedidos y cambiar estado (Nuevo / Confirmado / Cancelado). |
| **Importar** | Importar catálogo por CSV o lista rápida y **exportar** el catálogo actual. |
| **Ajustes** | Cuenta del administrador y cambio de contraseña. |

Las imágenes se pueden pegar como URL o subir como archivo (si Supabase Storage está configurado).

---

## Estructura del proyecto

```
luifa/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/luifa/store/
│       │   ├── auth/        login, JWT y cambio de contraseña
│       │   ├── security/    filtro JWT y reglas de acceso
│       │   ├── user/        usuarios administradores
│       │   ├── product/     catálogo, ABM, orden e importación
│       │   ├── mystery/     Mystery Boxes
│       │   ├── order/       pedidos y estados
│       │   ├── content/     documento JSON editable de la tienda
│       │   ├── upload/      subida de imágenes (Supabase Storage)
│       │   ├── stats/       resumen del dashboard
│       │   ├── config/      seguridad, CORS, propiedades y datos iniciales
│       │   ├── common/      errores uniformes
│       │   └── LuifaApplication.java
│       └── resources/
│           ├── application.yml / application-dev.yml
│           ├── db/migration/V1__init_schema.sql · V2__storefront_content.sql
│           └── seed/catalog.json        catálogo real inicial
├── frontend/
│   ├── index.html                       SEO, Open Graph y JSON-LD
│   ├── public/img/                      logo y fondos
│   └── src/
│       ├── api/                         cliente HTTP y endpoints
│       ├── components/                  tienda pública
│       ├── components/admin/            panel de administración
│       ├── content/                     contenido por defecto y helpers
│       ├── context/                     estado compartido (UI, auth, catálogo, carrito)
│       ├── App.jsx · main.jsx
│       ├── config.js · utils.js
│       ├── luifa.css                    estilos de la tienda
│       └── admin.css                    estilos del panel
├── docker-compose.yml                   PostgreSQL local
├── render.yaml                          blueprint del backend en Render
├── netlify.toml                         build del frontend en Netlify
└── .github/workflows/ci.yml             compila y prueba en cada push
```

---

## Correr en local

Requisitos: **Java 21**, **Maven 3.9+**, **Node 20+** y **Docker Desktop** (o un PostgreSQL propio).

### 1) Base de datos

```bash
docker compose up -d
```

Queda en `localhost:5433` (se usa 5433 para no chocar con un PostgreSQL que ya esté en 5432). Para apagarla: `docker compose down`; para borrar también los datos: `docker compose down -v`.

> Si el puerto está ocupado, cambiá `"5433:5432"` en `docker-compose.yml` y el mismo puerto en `backend/src/main/resources/application-dev.yml`.

### 2) Backend (API en http://localhost:8080)

```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE="dev"      # Mac/Linux: export SPRING_PROFILES_ACTIVE=dev
mvn spring-boot:run
```

El perfil `dev` ya define:

- Base: `jdbc:postgresql://localhost:5433/luifa` (usuario/clave `luifa`).
- Administrador: **`admin@luifa.local` / `Admin1234!`**.
- `SEED_DEMO_DATA=true`: si las tablas están vacías, carga el catálogo real y las Mystery Boxes.

Comprobación: <http://localhost:8080/actuator/health> → `{"status":"UP"}`.

### 3) Frontend (http://localhost:5173)

```powershell
cd frontend
copy .env.example .env                 # Mac/Linux: cp .env.example .env
npm install
npm run dev
```

Entrá a <http://localhost:5173/#admin> o usá el botón **⚙ Admin** al final de la página.

---

## Catálogo inicial (`seed/catalog.json`)

El catálogo real vive en `backend/src/main/resources/seed/catalog.json` (288 productos, 183 disponibles al momento de la importación) y se carga **solo si la tabla `products` está vacía** y `SEED_DEMO_DATA=true`.

Para reemplazarlo:

1. Exportá el catálogo desde **Panel → Importar → Exportar catálogo actual** (CSV) o generá un JSON con la misma forma.
2. Reemplazá `seed/catalog.json` o vaciá las tablas `products` y `mystery_boxes` y reiniciá el backend.
3. En producción, cargá los productos desde el panel o con el importador CSV.

Forma del JSON:

```json
{
  "productos": [
    {
      "codigo": "010",
      "nombre": "MILAN RONALDO 99 RETRO",
      "tipo": "FUTBOL",
      "prenda": "MILAN",
      "dorsal": "RONALDO 99",
      "version": "RETRO",
      "descripcion": "",
      "precio": 52000,
      "precioLista": 58000,
      "talles": ["M", "L", "XL"],
      "ultimasUnidades": ["XL"],
      "agotado": false,
      "imagenes": ["https://.../frente.jpg", "https://.../dorso.jpg"]
    }
  ],
  "mystery": {
    "activo": true,
    "destacado": "x3",
    "packs": [
      { "id": "x1", "nombre": "Mystery x1", "cantidad": 1, "precio": 65000 },
      { "id": "x3", "nombre": "Mystery x3", "cantidad": 3, "precio": 110000 },
      { "id": "x5", "nombre": "Mystery x5", "cantidad": 5, "precio": 195000 }
    ]
  }
}
```

---

## Contenido editable (`site_content`)

Todo el texto e imágenes de la tienda salen de **un único documento JSON** guardado en la tabla `site_content` (fila `id = 1`). El frontend parte de valores por defecto (`frontend/src/content/defaults.js`) y los combina con lo guardado (`mergeContent`), así que agregar campos nuevos no rompe lo existente.

Secciones del documento: `brand`, `announcement`, `header`, `hero`, `benefits`, `catalog`, `suggestions`, `categories`, `mystery`, `opinions`, `howTo`, `footer`, `contact`, `paymentMethods`, `deliveryOptions` y `labels`.

Se edita desde **Panel → Contenido**, en modo formulario o pegando el JSON completo.

---

## API (resumen)

| Método | Ruta | Acceso |
|---|---|---|
| `GET` | `/api/products` · `/api/mystery-boxes` · `/api/content` | público |
| `POST` | `/api/orders` | público |
| `POST` | `/api/auth/login` | público |
| `GET` | `/api/auth/me` | admin |
| `POST` | `/api/auth/change-password` | admin |
| `GET/POST/PUT/PATCH/DELETE` | `/api/admin/products…` | ADMIN |
| `PUT` | `/api/admin/products/order` · `POST /api/admin/products/bulk` | ADMIN |
| `GET/POST/PUT/DELETE` | `/api/admin/mystery-boxes…` | ADMIN |
| `PUT` | `/api/admin/content` | ADMIN |
| `GET` | `/api/admin/orders` · `PATCH /api/admin/orders/{id}/status` | ADMIN |
| `GET` | `/api/admin/stats` | ADMIN |
| `POST` | `/api/admin/uploads` | ADMIN |

Errores uniformes: `{ "message": "...", "fieldErrors": { ... } }`.

---

## Publicar

### 1. Base de datos — Supabase

1. Creá un proyecto en [supabase.com](https://supabase.com). En *Connect → Session pooler* copiá host, puerto `5432` y usuario.
2. Definí `DB_URL=jdbc:postgresql://<host>:5432/postgres?sslmode=require`, `DB_USER` y `DB_PASSWORD`.
3. Para subir imágenes: *Storage → New bucket* llamado `imagenes`, público; copiá `SUPABASE_URL` y la service key (`SUPABASE_SERVICE_KEY`).

### 2. Backend — Render

Subí el repo a GitHub → Render → *New → Blueprint* (usa `render.yaml`) y completá:

- `DB_URL`, `DB_USER`, `DB_PASSWORD`
- `CORS_ALLOWED_ORIGINS=https://camisetasluifa.netlify.app`
- `ADMIN_EMAIL` y `ADMIN_PASSWORD` (crean el primer administrador al arrancar)
- `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_BUCKET` (opcional, para subir fotos)

`JWT_SECRET` se genera automáticamente. Verificá `https://TU-API.onrender.com/actuator/health`.

> El plan gratuito de Render duerme tras ~15 minutos sin visitas: la primera carga puede tardar ~1 minuto.

### 3. Frontend — Netlify

Conectá el repo; `netlify.toml` ya define la carpeta, el comando y la salida. Agregá:

- `VITE_API_URL=https://TU-API.onrender.com`
- `VITE_WHATSAPP_NUMBER=5493731652931` (opcional; formato internacional sin `+`)

---

## Cómo está organizado el código

Cada archivo tiene comentarios en español que explican qué hace y por qué. Orden recomendado de lectura:

1. **Backend:** `LuifaApplication` → `product/` (módulo simple) → `order/OrderService` (validación y registro del pedido) → `security/` y `config/SecurityConfig`.
2. **Frontend:** `main.jsx` → `App.jsx` → `context/` (estado compartido) → `components/` → `components/admin/`.

El proyecto no mantiene implementaciones viejas en paralelo: se eliminaron los archivos, campos y estilos que quedaron de versiones anteriores.

---

## Estado de verificación

- `mvn test`: **5 tests OK** (JWT y detección de imágenes).
- `npm run build`: compila sin warnings.
- Probado en navegador real: catálogo con los 288 productos, filtros, ficha, carrito, pedido, Mystery Box, enlaces directos (`#p-CODIGO`, `#mystery-sec`, `#admin`), login admin y todas las pestañas del panel.
- Responsive verificado a 390 × 844: sin desborde horizontal, ficha y panel admin dentro del viewport.

---

## Seguridad

- No subas `.env` ni claves: el `.gitignore` ya los excluye.
- Usá una contraseña de administrador larga y única.
- El backend valida precios, talles y totales: el navegador no puede alterar el pedido.
- Las rutas `/api/admin/**` requieren token de rol `ADMIN`.
