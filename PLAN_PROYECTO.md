# Sistema de gestión de órdenes de trabajo para un taller de motocicletas

## Problema y objetivo

El registro manual dificulta seguir reparaciones, repuestos utilizados y cargos. El sistema permitirá administrar una orden desde que se recibe la motocicleta hasta su entrega, reduciendo errores y tiempo administrativo.

## Decisiones acordadas

Primera versión académica o demostrativa, un taller, personal interno, acceso por internet desde teléfonos y PC. Interfaz en español, importes en lempiras hondureños (HNL) y código en inglés. React con TypeScript y Vite, PostgreSQL y autenticación en Supabase, publicación prevista en Vercel. Se conserva pnpm, que ya utiliza el proyecto.

## Alcance funcional

- Clientes y motocicletas: datos de contacto, identificación del vehículo y relación de uno a varios vehículos por cliente.
- Órdenes: descripción de fallas, servicios solicitados, mecánico asignado, notas, repuestos, mano de obra, totales e historial de estados.
- Estados: recibida, diagnóstico, reparación, lista y entregada/cerrada.
- Inventario: catálogo, proveedores, entradas de repuestos, ajustes justificados y consumo por orden. Las salidas y la línea de la orden se registrarán en una misma transacción para impedir stock negativo.
- Costos: conservar el precio aplicado en cada línea para que cambiar el catálogo no altere órdenes anteriores. Calcular totales con tipos decimales de PostgreSQL. Los importes son cargos, no pagos recibidos.
- Reportes mensuales: órdenes recibidas y cerradas, cargos por repuestos, mano de obra y total. Los errores de facturación y las horas administrativas se evalúan fuera de esta primera versión.
- Roles: propietario y administrativo modifican cargos y cierran órdenes; mecánicos registran trabajo, uso de repuestos y avance. Verificar permisos en PostgreSQL, no solo con botones ocultos.

Se excluyen ventas en línea, pagos, facturas, acceso de clientes y proveedores, órdenes de compra, múltiples sucursales y sincronización sin conexión.

## Modelo de información previsto

Empleados y roles; clientes; motocicletas relacionadas con clientes; órdenes relacionadas con motocicletas y empleados; historial de estados; repuestos; proveedores; movimientos de inventario; líneas de repuestos y mano de obra; auditoría de cambios de costos y cierres. Este modelo aún no ha sido creado en una base de datos.

## Lógica y organización

La interfaz presenta datos y validaciones de entrada. Cada módulo tendrá formularios, componentes, validaciones y servicios dentro de src/features con nombres en inglés: customers, vehicles, work-orders, inventory, suppliers y reports. src/components/ui contiene controles comunes. src/lib concentra integraciones y utilidades.

Supabase gestionará sesión, almacenamiento de datos y autorización. Los cambios de esquema se guardarán como migraciones. Las operaciones que afecten varias tablas, como consumir repuestos, deberán ejecutarse atómicamente en la base de datos. Registrar quién cambia los cargos y quién cierra la orden. No introducir claves administrativas en variables VITE_.

## Etapas

1. Acceso del personal: diseño de login, recuperación y manejo de sesión. Implementado en esta entrega; requiere credenciales y configuración de Supabase para verificar el servicio real.
2. Base de datos y seguridad: tablas, relaciones, restricciones, roles, políticas RLS y pruebas de autorización.
3. Clientes, motocicletas y recepción de órdenes.
4. Avance de reparación, inventario, proveedores y costos.
5. Cierre autorizado y reportes mensuales.
6. Prueba integral con personal, exportación de respaldo y publicación.

## Comandos utilizados para integrar el login

Ejecutar dentro de taller-motos:

- pnpm add tailwindcss @tailwindcss/vite clsx lucide-react framer-motion tailwind-merge
- pnpm add @fontsource-variable/manrope
- pnpm dev
- pnpm lint
- pnpm build
- node --test tests/auth.test.ts

La plantilla React + TypeScript ya existía. El comando de creación de un proyecto nuevo sería npm create vite@latest taller-motos -- --template react-ts, pero no debe ejecutarse encima del proyecto actual.

## Criterios de aceptación

Acceso con errores y mensajes en español; ninguna opción social o passkey; comportamiento usable a 320, 390, 768 y 1440 píxeles de ancho; correo y contraseña válidos antes de solicitar acceso; persistencia según la elección del empleado; no simular éxito cuando falte la integración. Antes de usar datos reales, verificar permisos, inventario concurrente, totales y reportes.

## Presupuesto

Para una demostración no comercial se prevén planes gratuitos, sujetos a sus límites. Antes de pasar a operaciones comerciales, revisar precios vigentes, restricciones de uso de Vercel Hobby, suspensión por inactividad en Supabase Free y respaldos. No se han contratado planes ni creado servicios externos.
