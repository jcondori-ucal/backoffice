# Kodo Motors · Portal del Taller & Operaciones (Frontend Staff)

Plataforma operativa y de administración interna para asesores de servicio, mecánicos de bahía, jefes de taller y gerencia de **Kodo Motors**. Desarrollado con **Next.js 14 (App Router)**, **TypeScript** y **Tailwind CSS**.

---

## 🔐 v1 · Conectado a la API real (2026-11-29)

| Qué | Dónde |
|---|---|
| **Login** (`/login`): token solo en memoria, renovación con cookie HttpOnly; F5 no cierra la sesión | `lib/http.ts`, `components/SesionProvider.tsx` |
| **Menú y pantallas por rol** (admin, gerente, asesor, técnico, almacén). La API igual valida (403) | `lib/permisos.ts` |
| **Agenda**: reservas reales por fecha/sede/estado; confirmar o cancelar las del portal | `app/agenda` |
| **Órdenes**: abrir desde reserva confirmada o directa (el costo lo calcula la API), etapas una a una, repuestos, pagos y entrega | `app/ordenes`, `components/orden` |
| **Clientes, Vehículos, Cotizaciones, Pruebas de manejo, Recordatorios, Promociones, Usuarios** | `components/PantallaRecurso.tsx` + `app/<pantalla>` |
| Formato único de las respuestas (la API mezcla camelCase y objetos anidados) | `lib/normalizar.ts` |

```bash
npm ci
npm run dev        # http://localhost:3002 (proxy /api → http://localhost:4000)
npm test           # Vitest: sesión, permisos, formularios, órdenes y normalización
npm run typecheck
```

Primer ingreso: el admin creado en la API con `npm run usuarios:crear-admin`; desde **Administración → Usuarios** crea
al resto del personal.

---

## 🚀 Módulos y Funcionalidades

1. **Centro de Control Operativo (`/`)**:
   - Resumen ejecutivo de órdenes activas, bahías ocupadas, alertas de repuestos y CSAT promedio.
   - Acceso rápido a las tareas críticas del día.
2. **Tablero de Bahías Kanban (`/tablero`)**:
   - Visualización de órdenes por turnos (Turno Mañana / Turno Tarde).
   - Columnas de avance: *Recibido → Diagnóstico → En Proceso → Listo → Entregado*.
   - Botón de transición de estado en tiempo real (`PATCH /api/ordenes/:id`).
3. **Agenda Centralizada de las 7 Sedes (`/agenda`)**:
   - Filtro por sede (Surquillo, San Isidro, La Molina, Miraflores, San Miguel, Los Olivos, Chorrillos).
   - Calendario de citas, horarios ocupados, cancelación/baja lógica de reservas.
4. **Órdenes de Trabajo & Inspección de 21 Puntos (`/ordenes`)**:
   - Apertura de nueva orden de trabajo con kilometraje, técnico asignado y presupuesto.
   - Checklist digital de 21 puntos Mazda (niveles de fluidos, frenos, suspensión, neumáticos, batería, etc.).
5. **Post-Venta & Encuestas CSAT (`/postventa`)**:
   - Bandeja de seguimiento a 48 horas post-entrega.
   - Cumplimiento del disparador de base de datos (`trg_encuesta_solo_orden_entregada`): solo órdenes con estado `entregado` pueden ser evaluadas.
   - Calificación por estrellas (1 a 5) y recomendación NPS (Sí/No).
6. **KPIs Gerenciales (`/indicadores`)**:
   - Cumplimiento del 100% de centralización operativa.
   - Satisfacción del cliente (CSAT), tasa de recomendación neta y rotación de bahías.
7. **Gestión de Repuestos & Inventario (`/repuestos`)**:
   - CRUD de repuestos con alerta de stock crítico (`?bajo_stock=true`).
   - Protección contra borrado físico: regla de negocio que prohíbe dar de baja repuestos con stock mayor a cero (CP-05).
8. **Gestión de Sedes (`/sedes`)**:
   - CRUD de las 7 sucursales con horarios y estado operativo.
9. **Gestión de Servicios (`/servicios`)**:
   - CRUD del portafolio de servicios técnicos y tarifas vigentes.
10. **Catálogo de Unidades Nuevas (`/catalogo`)**:
    - Inventario comercial Mazda 2026 para exhibición y entrega inmediata.

---

## 🛠️ Requisitos e Instalación

### Requisitos
- Node.js >= 18
- Backend Kodo Motors en ejecución en `http://localhost:4000` (o configurar `NEXT_PUBLIC_API_URL`)

### Instalación de dependencias
```bash
npm install
```

### Ejecución en Modo Desarrollo (Puerto 3002)
```bash
npm run dev
```
La aplicación estará disponible en [http://localhost:3002](http://localhost:3002).

### Compilación y Producción
```bash
npm run build
npm start
```

---

## 📁 Estructura del Proyecto

```
frontend-taller/
├── app/
│   ├── agenda/           # Agenda centralizada de citas por sede
│   ├── catalogo/         # Catálogo y stock de modelos Mazda
│   ├── indicadores/      # Tablero de KPIs gerenciales y CSAT
│   ├── ordenes/          # Creación de OT e inspección de 21 puntos
│   ├── postventa/        # Encuestas CSAT y seguimiento a 48h
│   ├── repuestos/        # Inventario de repuestos con alerta de stock
│   ├── sedes/            # Administración de sedes de taller
│   ├── servicios/        # Administración de tarifas y servicios
│   ├── tablero/          # Tablero Kanban de flujo de bahías
│   ├── globals.css       # Estilos globales y tema Cockpit
│   ├── layout.tsx        # Layout administrativo con Navbar y estado API
│   └── page.tsx          # Panel principal de control operativo
├── components/
│   ├── Footer.tsx        # Pie de página institucional
│   ├── Navbar.tsx        # Navegación con indicador de salud backend
│   └── Plate.tsx         # Renderizador de placa vehicular
├── lib/
│   └── api.ts            # Cliente HTTP tipado con manejo de errores
├── types/
│   └── index.ts          # Interfaces TypeScript completas
├── next.config.js        # Configuración de proxies /api y headers
├── tailwind.config.ts    # Configuración de Tailwind y paleta de colores
└── tsconfig.json         # Configuración estricta de TypeScript
```

---

## 📡 Endpoints Consumidos
- `GET /api/salud`: Verificación de salud y versión de base de datos MySQL.
- `GET, POST, PUT, DELETE /api/sedes`: Gestión de sedes (baja lógica).
- `GET, POST, PUT, DELETE /api/servicios`: Gestión del catálogo de servicios.
- `GET, POST, PUT, DELETE /api/catalogo`: Gestión de vehículos nuevos para vitrina.
- `GET, POST, PUT, DELETE /api/reservas`: Consulta y asignación de reservas.
- `GET, POST, PUT, DELETE /api/repuestos`: Control de inventario y repuestos críticos.
- `GET, POST, PUT /api/encuestas`: Registro de satisfacción CSAT / NPS.
- `GET, POST, PUT, PATCH /api/ordenes`: Ciclo de vida completo de la orden de trabajo.

