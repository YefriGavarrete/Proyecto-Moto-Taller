# Taller Motos

Interfaz de gestión para el personal de un taller de motocicletas, basada en el canvas de Figma. Incluye dashboard, órdenes, clientes, motocicletas, repuestos, proveedores, inventario y reporte mensual. Español de Honduras, React, TypeScript y Vite. El acceso existente con Supabase Auth está disponible en /acceso.

## Ejecutar

El proyecto utiliza pnpm y conserva su archivo pnpm-lock.yaml.

- Instalar dependencias: pnpm install
- Desarrollo: pnpm dev
- Revisar código: pnpm lint
- Compilar: pnpm build
- Vista previa de producción: pnpm preview
- Pruebas de sesión y reglas del taller: pnpm test

## UI de demostración

La ruta / abre el dashboard. Los módulos usan datos ilustrativos del canvas y estado en memoria: los registros y estados se conservan al navegar y se reinician al recargar. No escriben en Supabase. Los permisos y el cierre real de órdenes requieren implementación posterior.

La navegación horizontal se adapta a teléfonos mediante cuatro accesos principales y un menú con todos los módulos. Las tablas se presentan como filas compactas y los formularios se apilan en pantallas pequeñas. Se conserva Manrope y la paleta grafito/ámbar de Figma; las animaciones respetan movimiento reducido.

### Organización

Cada carpeta en src/features/workshop tiene una responsabilidad:

- dashboard/: resumen del taller y vehículos animados.
- orders/: listado, detalle, estado y formulario de nueva orden.
- customers/, motorcycles/, parts/, suppliers/, inventory/: pantalla y configuración de campos de cada módulo.
- reports/: filtro mensual y exportación CSV de las cifras ilustrativas.
- shared/: tipos, controles accesibles, búsqueda, tabla/formulario común y acceso al estado de demo.
- demo-provider.tsx: mantiene el estado temporal entre rutas.
- workshop-layout.tsx: marca, cabecera y navegación.
- workshop.css: tokens y estilos de composición adaptable.

Los campos siguen el canvas. Para ampliar un catálogo, modifica su configuración local; las reglas específicas permanecen en su módulo. Los comentarios del código explican las relaciones entre cliente/moto/orden y el límite entre demostración y operaciones reales.

### Integridad de los datos de demostración

Los formularios conservan registros tipados completos en memoria, incluidos identidad, correo, dirección, color, proveedor, mínimo, motivo y referencia. Las relaciones utilizan identificadores; los nombres repetidos se distinguen en los selectores mediante identidad, teléfono o código. La cantidad de motos de cada cliente se obtiene de los vehículos vinculados.

Cada módulo mantiene sus validaciones en su archivo `*-operations.ts`. Se rechazan identidades, placas y códigos duplicados, referencias a registros inexistentes, precios inválidos y mínimos negativos. Una orden solo puede recibir una motocicleta del cliente seleccionado.

Las entradas de inventario requieren cantidades enteras positivas. Los ajustes permiten sumar o restar unidades enteras, con motivo y referencia obligatorios, y nunca pueden dejar stock negativo. El movimiento y las existencias se actualizan juntos contra el estado vigente. El historial ilustrativo inicial ya está incluido en los saldos iniciales: no se vuelve a aplicar al cargar la demo. Los datos que no estaban disponibles en el boceto se mantienen vacíos o como `null`.

Estas garantías son locales a la demostración. Antes de utilizar datos reales, siguen pendientes las transacciones de PostgreSQL, permisos por rol, consumo desde órdenes, cierre autorizado y reportes calculados, según `PLAN_PROYECTO.md`.

Las pantallas se cargan bajo demanda; la cabecera permanece durante la carga al navegar dentro del taller. La búsqueda prepara su índice cuando cambian los registros, incluye los campos conservados y evita normalizar todas las filas en cada pulsación. Los contextos de órdenes y catálogos están separados para reducir actualizaciones ajenas a cada módulo.

## Activar el acceso real

1. Crear un proyecto de Supabase o utilizar el proyecto del taller.
2. Copiar .env.example a .env.local.
3. Completar VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY con la URL y la clave publicable del proyecto. Nunca utilizar una clave secret o service_role en el navegador.
4. En Supabase Auth, habilitar correo y contraseña y deshabilitar el registro público. El propietario o administrador debe crear o invitar a los empleados desde una herramienta administrativa autorizada. No hay proveedores sociales ni llaves de acceso en esta interfaz.
5. Configurar Site URL con la dirección publicada y añadir http://localhost:5173 y http://127.0.0.1:5173 a Redirect URLs para desarrollo. Autorizar también la URL exacta del sitio publicado para recuperar contraseñas. Configurar la entrega de correo de Supabase antes de utilizar recuperación en producción.
6. Reiniciar pnpm dev después de cambiar las variables. En Vercel, agregar ambas variables y volver a desplegar.
7. Crear un usuario de prueba y comprobar acceso, recuperación, cambio de contraseña, cierre y persistencia de sesión. Las credenciales reales no se incluyen en el repositorio.

Si faltan las variables, el formulario permite revisar el diseño y sus validaciones, pero nunca simula un inicio de sesión exitoso. Al enviar muestra que el acceso todavía no está habilitado.

## Organización

- src/components/ui: elementos reutilizables y composición visual del login; es la ubicación compatible con shadcn/ui.
- src/features/auth: formularios, validaciones y ciclo de autenticación.
- src/lib: cliente Supabase, almacenamiento de sesión, traducción de errores y utilidad cn.
- src/index.css: Tailwind, tokens, composición adaptable y estados visuales.
- public/images: imagen de motocicleta optimizada en WebP.
- tests: comprobaciones de validación y política de almacenamiento.

El alias @ apunta a src tanto en Vite como en TypeScript. components.json permite incorporar componentes shadcn/ui en la estructura existente. Tailwind está integrado mediante @tailwindcss/vite. React y TypeScript ya estaban instalados; no se volvió a crear el proyecto.

## Comportamiento

- Correo y contraseña; mostrar u ocultar contraseña y validaciones en español.
- Mantener sesión: guarda el token en localStorage si se selecciona y en sessionStorage si no se selecciona. No guarda la contraseña. Al cerrar sesión se eliminan las copias de ambos almacenes.
- Recuperación: envío de enlace, confirmación genérica para no revelar si una cuenta existe, formulario de nueva contraseña y confirmación.
- La sesión inicial se verifica con Supabase. Al entrar se muestra confirmación y un botón para cerrar sesión; no hay un panel de gestión ficticio.
- Acceso con teclado, etiquetas asociadas, avisos accesibles, estados de carga y respeto a movimiento reducido.

El acceso del cliente no sustituye la autorización de la base de datos. Los futuros módulos deben protegerse con permisos y políticas RLS que validen el rol del empleado en el servidor.

## Publicación

En Vercel seleccionar taller-motos como Root Directory, Vite como framework, pnpm build como comando de construcción y dist como salida. vercel.json permite abrir rutas de la SPA directamente. No se ha desplegado el proyecto ni creado recursos externos.

El alcance general y las siguientes etapas están en PLAN_PROYECTO.md. Los detalles de la imagen están en IMAGE_ASSET.md.
