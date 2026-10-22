# Plan de base de datos, seguridad y Docker para el taller

## 1. Alcance y arquitectura

La aplicación tendrá tres accesos:

- Administrador: registra clientes y motocicletas, recibe órdenes, asigna mecánicos, administra compras e inventario, factura y consulta reportes.
- Mecánico: consulta únicamente sus órdenes asignadas y registra diagnóstico, estados, repuestos utilizados y mano de obra.
- Cliente: introduce su código de seguimiento y consulta el estado de su orden.

Propongo una base de datos relacional PostgreSQL para mantener relaciones, restricciones y transacciones. Esta elección debe confirmarse contra la tecnología actual del proyecto, que no pude inspeccionar.

La comunicación será:

Pantallas → API del servidor → base de datos privada.

El navegador no tendrá credenciales de la base de datos. Todas las operaciones pasarán por autenticación, autorización y validaciones del servidor.

## 2. Reglas generales del modelo

- Usar UUID como identificadores internos.
- Guardar identidad, teléfono y placa como texto.
- Usar numeric, nunca números de punto flotante, para dinero y cantidades.
- Guardar fechas con zona horaria; mostrar al usuario la hora de America/Tegucigalpa.
- Aplicar claves foráneas y restricciones en la base de datos.
- Los campos obligatorios de texto deben rechazar también valores vacíos o compuestos solo por espacios.
- Conservar los registros utilizados en órdenes, compras o facturas. Desactivarlos cuando corresponda.
- Las eliminaciones de clientes, motocicletas, usuarios y repuestos referenciados deben estar restringidas.
- Usar migraciones versionadas para modificar la estructura.
  - El servidor determina usuario, precios, permisos y totales; estos datos no se aceptan directamente del navegador.

Convenciones utilizadas en las tablas siguientes:

| Campo común | Uso |
|---|---|
| id | UUID, clave primaria |
| creado_en | Fecha de creación |
| actualizado_en | Fecha de última modificación, cuando el registro sea editable |
| creado_por | Usuario responsable de la creación, cuando corresponda |
| version | Número para detectar modificaciones simultáneas, en registros editables críticos |

Los historiales y movimientos se consideran registros permanentes: las correcciones se documentan mediante nuevos registros.

## 3. Usuarios y permisos

### usuarios

Representa al personal del taller. Un cliente no necesita una cuenta para consultar un estado mediante código.

| Columna | Tipo | Regla |
|---|---|---|
| id | UUID | Clave primaria |
| auth_subject | Texto | Identificador único del sistema de autenticación |
| nombre_completo | Texto | Obligatorio |
| correo | Texto | Obligatorio, único sin distinguir mayúsculas |
| rol | Catálogo restringido | administrador o mecanico |
| activo | Booleano | Permite suspender acceso |
| creado_en | Fecha y hora | Obligatoria |

Es preferible delegar contraseñas, sesiones y recuperación de acceso a un componente de autenticación probado. Los roles y la condición de usuario activo deben verificarse en el servidor.

Desactivar un mecánico no elimina sus trabajos anteriores. Sus órdenes abiertas deben reasignarse.

## 4. Clientes

### clientes

| Columna | Tipo | Regla |
|---|---|---|
| id | UUID | Clave primaria |
| nombre_completo | Texto | Obligatorio |
| identidad | Texto | Obligatoria y única, normalizada |
| telefono | Texto | Obligatorio, con código de país |
| correo | Texto | Opcional, validar formato cuando exista |
| direccion | Texto | Obligatoria |
| activo | Booleano | Valor inicial verdadero |
| creado_en, actualizado_en, creado_por | Campos comunes | Trazabilidad |

Reglas:

- Conservar ceros iniciales de la identidad.
- Definir el formato de identidad admitido por el negocio; no asumir que toda identificación futura será del mismo país.
- Permitir teléfonos compartidos entre clientes.
- Un correo vacío se guarda como NULL.
- Restringir el acceso a identidad, dirección y teléfono.
- El cliente que consulta un estado no puede modificar esta tabla.

## 5. Motocicletas y propietarios

### marcas_motocicletas

| Columna | Regla |
|---|---|
| id | Clave primaria |
| nombre | Obligatorio y único sin distinguir mayúsculas |
| activo | Permite desactivar la marca |

### modelos_motocicletas

| Columna | Regla |
|---|---|
| id | Clave primaria |
| marca_id | Referencia obligatoria a marca |
| nombre | Obligatorio |
| activo | Permite desactivar el modelo |

La combinación de marca y nombre del modelo será única. Los catálogos evitan registrar una misma marca o modelo con distintas escrituras.

### motocicletas

| Columna | Tipo | Regla |
|---|---|---|
| id | UUID | Clave primaria |
| propietario_actual_id | UUID | Cliente obligatorio |
| placa | Texto | Única cuando exista; normalizada |
| sin_placa | Booleano | Permite registrar una moto sin placa |
| vin_chasis | Texto | Opcional; único cuando exista |
| modelo_id | UUID | Obligatorio; permite obtener la marca |
| anio | Entero | Obligatorio; validar rango razonable |
| color | Texto | Obligatorio |
| activo | Booleano | Valor inicial verdadero |
| creado_en, actualizado_en, creado_por | Campos comunes | Trazabilidad |

Recomiendo admitir explícitamente motocicletas sin placa, identificadas por su UUID y los datos de recepción. No deben utilizarse placas ficticias como SIN PLACA en una columna única.

### historial_propietarios

| Columna | Regla |
|---|---|
| id | Clave primaria |
| motocicleta_id | Motocicleta obligatoria |
| cliente_id | Propietario obligatorio |
| desde | Inicio de propiedad registrada |
| hasta | Vacío mientras sea propietario actual |
| registrado_por | Administrador responsable |

El cambio de propietario actual y el historial se actualizan en una sola transacción. Una motocicleta tendrá como máximo un propietario vigente.

Las órdenes anteriores conservarán el cliente registrado al recibirlas.

## 6. Órdenes de trabajo

### ordenes

| Columna | Tipo | Regla |
|---|---|---|
| id | UUID | Clave primaria |
| numero_orden | Texto | Consecutivo interno único |
| cliente_id | UUID | Cliente responsable, obligatorio |
| motocicleta_id | UUID | Motocicleta obligatoria |
| mecanico_asignado_id | UUID | Opcional al recibir; obligatorio para iniciar diagnóstico |
| estado | Catálogo restringido | Estado actual |
| falla_reportada | Texto | Obligatoria |
| diagnostico | Texto | Lo completa el mecánico |
| trabajo_realizado | Texto | Obligatorio para marcar lista |
| kilometraje_ingreso | Entero | Opcional, mayor o igual a cero |
| condiciones_ingreso | Texto | Daños visibles, accesorios y observaciones |
| observaciones_internas | Texto | Solo personal autorizado |
| mensaje_cliente | Texto | Mensaje preparado para consulta del cliente |
| recibida_en | Fecha y hora | Obligatoria |
| fecha_estimada_entrega | Fecha y hora | Opcional |
| lista_en | Fecha y hora | Se registra al marcar lista |
| entregada_en | Fecha y hora | Se registra al entregar |
| cancelada_en | Fecha y hora | Solo al cancelar |
| motivo_cancelacion | Texto | Obligatorio si se cancela |
| recibida_por | UUID | Administrador que recibió |
| version | Entero | Control de concurrencia |

Al crear una orden, el servidor comprueba la relación entre cliente y motocicleta. Como regla inicial, se usará el propietario actual. Si otra persona puede llevarla, deberá registrarse explícitamente como persona autorizada.

Recomiendo impedir dos órdenes activas simultáneas para la misma motocicleta.

### Estados y responsables

| Estado | Significado | Quién lo establece |
|---|---|---|
| recibida | La moto ingresó al taller | Administrador al crear |
| en_diagnostico | Se está identificando la falla | Mecánico asignado |
| en_reparacion | Se realizan trabajos | Mecánico asignado |
| lista | Trabajo terminado, pendiente de entrega | Mecánico asignado |
| entregada | La moto fue retirada | Administrador |
| cancelada | Orden cerrada sin completar el flujo | Administrador, con motivo |

Flujo habitual:

Recibida → En diagnóstico → En reparación → Lista → Entregada.

Reglas:

- Cada transición se valida en el servidor y se registra en historial.
- El diagnóstico requiere un mecánico asignado.
- Pasar a reparación requiere diagnóstico.
- Marcar lista requiere descripción del trabajo, consumos y mano de obra registrados. Un importe cero requiere motivo.
- El administrador no puede modificar diagnóstico, consumos ni mano de obra.
- La entrega es una acción administrativa; debe requerir factura y saldo cancelado, salvo crédito aprobado y documentado.
- Una orden facturada queda bloqueada para cambios técnicos.
- Si una orden lista requiere trabajo adicional antes de facturar, el mecánico asignado puede devolverla a reparación con motivo.
- Cancelar no revierte automáticamente los repuestos consumidos. Las devoluciones físicas deben registrarse.
- Una reparación posterior a facturación se gestiona como nueva orden vinculada, por ejemplo por garantía.

### orden_estado_historial

Columnas: id, orden_id, estado_anterior, estado_nuevo, cambiado_por, cambiado_en, motivo.

Solo se agregan registros. El historial no se edita.

### orden_asignaciones

Columnas: id, orden_id, mecanico_id, asignado_por, desde, hasta, motivo.

El administrador puede reasignar una orden con motivo. La operación debe cerrar la asignación anterior, actualizar la actual y dejar auditoría en una sola transacción.

El mecánico anterior pierde inmediatamente el acceso. Los trabajos ya registrados conservan su autor original.

## 7. Repuestos y proveedores

### categorias_repuestos

Columnas: id, nombre único, activo.

### repuestos

| Columna | Regla |
|---|---|
| id | Clave primaria |
| sku | Código interno obligatorio y único |
| nombre | Obligatorio |
| descripcion | Opcional |
| categoria_id | Referencia a categoría |
| unidad_medida | Unidad, litro u otra medida admitida |
| precio_venta_actual | numeric(14,2), mayor o igual a cero |
| stock_minimo | numeric(14,3), mayor o igual a cero |
| activo | Permite desactivar |
| creado_en, actualizado_en | Trazabilidad |

Las cantidades fraccionarias permiten registrar aceite y otros insumos. Para artículos vendidos por unidad, la validación exigirá cantidades enteras.

### proveedores

Columnas: id, nombre_razon_social obligatorio, identificacion_fiscal opcional y única cuando exista, telefono obligatorio, correo opcional, direccion obligatoria, contacto opcional, activo, fechas.

### proveedor_repuestos

Relaciona varios proveedores con varios repuestos.

Columnas: id, proveedor_id, repuesto_id, codigo_proveedor opcional, proveedor_preferido.

La combinación de proveedor y repuesto será única.

## 8. Compras e inventario

### compras

Columnas:

- id, proveedor_id.
- numero_documento_proveedor.
- fecha_documento, recibida_en.
- estado: borrador, recibida o anulada.
- moneda.
- subtotal, impuestos, total, calculados por el servidor.
- creado_por, recibida_por.
- motivo_anulacion, cuando corresponda.

Evitar documentos duplicados para un mismo proveedor.

### compra_detalles

Columnas: id, compra_id, repuesto_id, cantidad, costo_unitario, descuento, impuesto, total_linea.

La cantidad debe ser positiva y los importes no negativos.

Una compra en borrador no aumenta existencias. Confirmar la recepción crea los movimientos de entrada en una transacción. Una compra recibida no se edita; las correcciones se documentan mediante devoluciones o movimientos inversos.

### inventario_existencias

Para una primera versión con un solo almacén:

| Columna | Regla |
|---|---|
| repuesto_id | Clave primaria y referencia a repuesto |
| cantidad_actual | numeric(14,3), nunca negativa |
| costo_promedio | Costo medio vigente |
| actualizado_en | Último movimiento |

Si se incorporan varios almacenes, la clave será la combinación de repuesto y almacén.

### inventario_movimientos

Columnas:

- id, repuesto_id.
- tipo: entrada por compra, consumo en orden, devolución de orden, devolución a proveedor o ajuste.
- cantidad: magnitud positiva.
- costo_unitario.
- Referencia al detalle de compra o consumo que originó el movimiento.
- movimiento_original_id, si es una reversión.
- motivo, obligatorio para ajustes y devoluciones.
- registrado_por, registrado_en.
- clave_idempotencia, única.

Cada tipo debe exigir su referencia correspondiente mediante restricciones. Los movimientos no se editan ni eliminan.

Recomiendo costo promedio ponderado para la primera versión. El costo utilizado en cada salida queda guardado para calcular márgenes históricos.

### Consumo seguro de existencias

Registrar un repuesto utilizado debe ser una sola transacción:

1. Verificar que el usuario sea el mecánico asignado y que la orden permita cambios.
2. Bloquear la orden y la existencia correspondiente.
3. Validar cantidad y disponibilidad.
4. Registrar el consumo.
5. Descontar existencias.
6. Crear el movimiento.
7. Confirmar todo conjuntamente.

Si falla un paso, se revierte la operación completa. Dos mecánicos no pueden consumir simultáneamente una misma última unidad.

La clave de idempotencia impide descontar dos veces por un doble clic o reintento de red.

## 9. Repuestos y mano de obra por orden

### orden_repuestos

| Columna | Regla |
|---|---|
| id | Clave primaria |
| orden_id | Orden obligatoria |
| repuesto_id | Repuesto obligatorio |
| cantidad_utilizada | Positiva |
| precio_unitario_aplicado | Lo obtiene el servidor |
| costo_unitario_aplicado | Costo al consumir |
| registrado_por | Mecánico responsable |
| registrado_en | Fecha y hora |

El mecánico selecciona repuesto y cantidad. El servidor determina el precio y el costo.

Cambiar después el precio del catálogo no altera los importes históricos.

### orden_repuesto_devoluciones

Columnas: id, orden_repuesto_id, cantidad, motivo, registrado_por, registrado_en.

La suma de devoluciones no puede superar lo utilizado. Devolver un repuesto al inventario exige confirmar que físicamente regresó en condiciones utilizables.

Después de facturar, una devolución requiere también el procedimiento de corrección del comprobante.

### orden_mano_obra

Columnas: id, orden_id, descripcion, importe, registrado_por, creado_en, actualizado_en, version.

El importe es mayor o igual a cero. Solo el mecánico asignado puede registrar o modificar estos conceptos antes de facturar.

Separar conceptos permite explicar el cobro al cliente y obtener reportes por trabajo realizado.

## 10. Facturación y pagos

### facturas

Columnas:

- id, numero_factura único, orden_id.
- estado: emitida o anulada.
- emitida_en, emitida_por.
- moneda.
- Copia de nombre, identidad y dirección del cliente al emitir.
- subtotal_repuestos, subtotal_mano_obra.
- descuento, impuestos, total.
- Motivo y responsable de anulación, cuando corresponda.

Para esta versión habrá como máximo una factura vigente por orden.

La factura debe conservar los datos e importes que existían al emitirla, aunque después se modifique el cliente o el catálogo.

### factura_detalles

Columnas: id, factura_id, tipo_concepto, referencia al consumo o mano de obra, descripcion, cantidad, precio_unitario, descuento, impuesto, total_linea.

### pagos

Columnas: id, factura_id, monto, moneda, metodo, referencia, pagado_en, registrado_por, clave_idempotencia.

Permite pagos parciales y distintos medios de pago. Las anulaciones y devoluciones de pagos deben quedar como operaciones registradas, sin borrar el pago original.

### Emisión de factura

El servidor debe:

1. Bloquear la orden y verificar que esté lista.
2. Confirmar que no exista otra factura vigente.
3. Calcular repuestos netos de devoluciones y mano de obra.
4. Aplicar descuentos administrativos autorizados e impuestos configurados.
5. Crear cabecera y detalles como una copia histórica.
6. Bloquear las modificaciones técnicas.
7. Registrar auditoría y confirmar la transacción.

El administrador puede aplicar descuentos con motivo, pero no cambiar silenciosamente el trabajo registrado por el mecánico.

Los importes se redondean con una regla única y documentada. El total debe coincidir con sus líneas.

La configuración fiscal y la validez tributaria del comprobante requieren una revisión específica antes de emitir facturas fiscales. Este diseño no presupone tasas ni autorizaciones fiscales.

## 11. Consulta del cliente

### orden_seguimiento

Columnas: id, orden_id, codigo_hash único, creado_en, vence_en, revocado_en.

Propongo dos identificadores:

- Número interno: consecutivo para operación del taller.
- Código de seguimiento: aleatorio y no predecible, entregado al cliente como “número de seguimiento de su orden”.

Así el cliente puede consultar introduciendo un solo código. Este código actúa como una credencial y debe mantenerse privado.

Si se desea permitir consultas con el consecutivo interno, será necesario un segundo factor, como un PIN independiente. Un número consecutivo por sí solo permitiría probar órdenes ajenas.

El código aleatorio tendrá al menos 128 bits de entropía y se almacenará mediante hash.

La consulta devolverá únicamente:

- Estado actual.
- Fecha de última actualización pública.
- Fecha estimada de entrega, si existe.
- Mensaje preparado para el cliente.

No expondrá identidad, teléfono, dirección, diagnóstico interno, costos, facturas ni otras órdenes.

La respuesta debe tener límites de intentos, evitar caché y excluir el código de registros y herramientas de analítica. El código se enviará en el cuerpo de la solicitud.

Los identificadores difíciles de adivinar complementan los controles de acceso; estos deben verificarse en cada operación. OWASP: prevención de IDOR (https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html).

## 12. Matriz de autorización

| Operación | Administrador | Mecánico asignado | Otro mecánico | Cliente |
|---|---|---|---|---|
| Crear o editar clientes y motos | Sí | No | No | No |
| Recibir y asignar órdenes | Sí | No | No | No |
| Consultar orden completa | Todas | Solo asignadas, con datos necesarios | No | No |
| Modificar diagnóstico y trabajo | No | Sí, antes de facturar | No | No |
| Registrar consumos y mano de obra | No | Sí, antes de facturar | No | No |
| Cambiar estados técnicos | No | Sí | No | No |
| Entregar o cancelar | Sí, con reglas | No | No | No |
| Administrar compras y ajustes | Sí | No | No | No |
| Emitir factura y registrar pagos | Sí | No | No | No |
| Consultar reportes generales | Sí | No | No | No |
| Consultar estado público | Con código | Con código | Con código | Con código |

El administrador puede leer el progreso para facturar. La asignación de una orden no le concede permisos para editar los registros técnicos.

## 13. Protección de las tablas

No existe una garantía absoluta frente a quien controla el servidor o dispone de credenciales de superusuario. El objetivo es impedir que usuarios de la aplicación accedan directamente a las tablas o ejecuten acciones fuera de sus permisos.

### Separación de credenciales

| Rol de base de datos | Responsabilidad |
|---|---|
| Propietario del esquema | Posee tablas; sin inicio de sesión habitual |
| Migraciones | Cambia estructura durante despliegues |
| Aplicación | Ejecuta únicamente las operaciones necesarias |
| Reportes | Lectura de vistas autorizadas |
| Respaldo | Permisos específicos para copias |

La aplicación no usará el propietario, un superusuario ni un rol con BYPASSRLS.

### Controles requeridos

- Base de datos en red privada, sin puerto público.
- Permisos mínimos y denegación por defecto.
- Consultas parametrizadas.
- Campos permitidos definidos por operación para evitar asignación masiva.
- Verificación del usuario, rol, orden asignada y estado en cada solicitud.
- Restricciones, claves foráneas y transacciones.
- Operaciones críticas mediante funciones controladas o servicios transaccionales.
- RLS para limitar filas en órdenes y tablas relacionadas.
- Prohibir a la aplicación operaciones de estructura y TRUNCATE.
- Credenciales fuera del código, del navegador y de la imagen Docker.
- HTTPS, sesiones protegidas y MFA para administradores.
- Respaldos cifrados y restauraciones verificadas.

RLS debe permitir al administrador leer todas las órdenes y al mecánico leer únicamente las asignadas. Las escrituras técnicas requieren además comprobar columnas y transiciones; RLS por sí sola no cubre esas reglas.

El contexto del usuario en conexiones compartidas se establecerá por transacción a partir de una sesión validada. Nunca se tomará un usuario_id enviado por el navegador como prueba de identidad.

PostgreSQL permite políticas por fila; propietarios y roles privilegiados requieren especial cuidado porque pueden omitirlas. Documentación de RLS (https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

### auditoria_eventos

Columnas: id, actor_id, accion, entidad, entidad_id, fecha, solicitud_id, motivo, cambios_permitidos.

Registrar asignaciones, cambios de estado, consumos, devoluciones, ajustes, facturas y cambios de roles. No guardar contraseñas, tokens ni copias innecesarias de datos personales.

## 14. Pantallas y actualización del administrador

### Administrador

- Resumen por estado.
- Órdenes sin asignar y por mecánico.
- Órdenes listas para facturar.
- Detalle de repuestos y mano de obra.
- Inventario bajo.
- Facturación, pagos y reportes.

### Mecánico

- Lista de órdenes asignadas.
- Falla reportada y recepción.
- Diagnóstico y trabajo realizado.
- Selector de repuestos y cantidades.
- Conceptos de mano de obra.
- Acciones válidas para cambiar estado.

### Cliente

- Entrada del código de seguimiento.
- Estado, actualización y mensaje público.

Para una primera versión, el panel administrativo puede actualizarse mediante consultas periódicas. Si se incorporan eventos en tiempo real, se enviarán después de confirmar la transacción y únicamente a usuarios autorizados.

## 15. Reportes

| Reporte | Fuente y criterio |
|---|---|
| Órdenes por estado | Estado actual |
| Historial y tiempo por etapa | Historial de estados |
| Carga por mecánico | Asignación vigente |
| Trabajos finalizados por mecánico | Historial y autoría técnica |
| Consumo de repuestos | Consumos menos devoluciones |
| Existencias y stock mínimo | Existencias y catálogo |
| Compras por proveedor | Compras recibidas y devoluciones |
| Facturación por período | Facturas vigentes |
| Cobros y saldos | Facturas y pagos netos |
| Margen estimado | Venta neta menos costo histórico de repuestos |
| Historial por cliente o motocicleta | Órdenes y relaciones |

El margen indicado no equivale a utilidad neta: requiere incorporar salarios, gastos y otros costos para obtenerla.

Los reportes deben distinguir fecha de recepción, finalización, emisión y cobro. Al combinar órdenes, repuestos, mano de obra y pagos, cada conjunto se agregará antes de unirlo para evitar duplicar totales.

## 16. Índices

Además de claves primarias y restricciones únicas:

- Órdenes por (mecanico_asignado_id, estado, recibida_en).
- Órdenes por (estado, recibida_en).
- Órdenes por cliente y motocicleta.
- Historial por (orden_id, cambiado_en).
- Consumos y mano de obra por orden.
- Movimientos por (repuesto_id, registrado_en).
- Compras por proveedor y fecha.
- Facturas por fecha de emisión.
- Pagos por factura.
- Código de seguimiento por hash único.

Agregar índices sobre claves foráneas utilizadas en consultas. Evaluar nuevos índices con consultas reales.

## 17. Plan Docker para compilar y ejecutar

Los comandos exactos dependen del framework y del gestor de dependencias del proyecto. Antes de escribir el Dockerfile, hay que identificar su archivo de dependencias, lockfile, comando de compilación y artefacto resultante.

### Construcción por etapas

1. Dependencias: instalar versiones fijadas por el lockfile.
2. Compilación: ejecutar la compilación y verificaciones requeridas.
3. Ejecución: copiar solamente el artefacto y las dependencias necesarias.

La imagen final se ejecutará con un usuario sin privilegios. Docker documenta esta separación por etapas y el uso de usuarios sin privilegios como prácticas de construcción. Docker: buenas prácticas (https://docs.docker.com/build/building/best-practices/).

Si el frontend es estático, se servirá con un servidor web. Si la aplicación requiere ejecución en servidor, la imagen incluirá su runtime. Compilar la aplicación no debe crear tablas ni conectarse a producción.

### Servicios previstos

| Servicio | Función |
|---|---|
| app | Aplicación y API, o servicios separados si el proyecto lo requiere |
| db | PostgreSQL privado con volumen persistente |
| migrate | Ejecuta migraciones una sola vez por despliegue |
| proxy | Entrada HTTPS y encaminamiento, si no lo provee el hosting |

### Archivos previstos

- Dockerfile.
- .dockerignore.
- compose.yaml.
- .env.example con nombres de variables y valores ficticios.
- Migraciones de base de datos.
- Instrucciones de compilación, despliegue y restauración.

.dockerignore excluirá .git, dependencias locales, archivos .env, respaldos, registros y datos privados.

Los secretos de compilación, cuando sean necesarios, se pasarán mediante montajes de secretos de BuildKit. No se usarán argumentos de compilación para contraseñas. Docker: secretos de construcción (https://docs.docker.com/build/building/secrets/).

### Persistencia y despliegue

- El contenedor de aplicación será reemplazable.
- Los datos persistirán en un volumen de PostgreSQL.
- El volumen no sustituye un respaldo.
- Las migraciones usarán credenciales separadas de las de ejecución.
- Se verificará disponibilidad real de la base de datos antes de migrar.
- Las migraciones se serializarán para evitar ejecuciones simultáneas.
- La aplicación verificará que el esquema sea compatible.
- Cada versión tendrá una imagen identificable para poder volver a una versión anterior compatible.

## 18. Orden de implementación

1. Inspeccionar framework, autenticación y almacenamiento existentes.
2. Confirmar PostgreSQL y crear migraciones.
3. Implementar usuarios, roles y controles de acceso.
4. Crear clientes, marcas, modelos, motocicletas y propietarios.
5. Crear recepción, asignación y estados de órdenes.
6. Implementar la pantalla del mecánico.
7. Crear proveedores, compras, existencias y movimientos.
8. Integrar consumos y mano de obra.
9. Implementar facturación y pagos.
10. Incorporar consulta segura del cliente.
11. Crear panel administrativo y reportes.
12. Preparar Docker, migraciones de despliegue y respaldos.

## 19. Criterios de aceptación

- Se rechaza un cliente sin nombre, identidad, teléfono o dirección; el correo puede quedar vacío.
- Se impiden identidades, placas presentes y códigos internos duplicados.
- Un mecánico no puede leer ni modificar una orden ajena, aunque conozca su UUID.
- El administrador puede consultar y facturar, sin editar los registros técnicos.
- Reasignar retira el acceso al mecánico anterior.
- Las transiciones inválidas se rechazan y cada cambio queda registrado.
- Consumir repuestos actualiza orden e inventario de forma atómica.
- Los reintentos no duplican consumos, pagos ni facturas.
- Las existencias nunca quedan negativas.
- Una factura emitida conserva conceptos, precios y datos históricos.
- La consulta del cliente muestra únicamente información pública autorizada.
- Las credenciales de ejecución no pueden alterar ni eliminar tablas.
- La aplicación se compila desde un entorno limpio.
- Recrear contenedores conserva los datos y existe una restauración de respaldo comprobada.
