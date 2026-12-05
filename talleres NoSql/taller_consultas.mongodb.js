// ============================================================================
// TALLER PRÁCTICO DE BASES DE DATOS NoSQL (MongoDB Atlas)
// Especialización en Ciencia de Datos
// ============================================================================
// Base de datos: ecommerce_taller
// Colecciones:
//   1. clientes:  _id, nombre, email, ciudad, segmento, fecha_registro, direccion {pais, depto}
//   2. ordenes:   _id, id_cliente, fecha_orden, canal_venta, metodo_pago, estado,
//                 tiempo_entrega_dias, items [{id_producto, cantidad, precio_unit}], total_orden, resena
//   3. productos: _id, sku, nombre, categoria, marca, precio_base ("$47.38"), stock,
//                 atributos {color, talla, peso_kg}
//
// URI de conexión (configurar en MongoDB for VS Code):
// mongodb+srv://estudiante_taller:claseIA@cluster0.wrt7oj0.mongodb.net/
// ============================================================================

use('ecommerce_taller');


// ============================================================================
// NIVEL 1: BAJO (Consultas Básicas, Filtros Simples y Proyecciones)
// ============================================================================

// Consulta 1: Inspección inicial de documentos
// Recupera un único documento de cada colección (clientes, ordenes y productos)
// para verificar la estructura real de sus campos y tipos de datos.
// TODO: Escribe tu consulta aquí

({
  cliente: db.clientes.findOne(),
  orden: db.ordenes.findOne(),
  producto: db.productos.findOne()
});



// Consulta 2: Filtrado exacto por categoría
// Lista el sku, nombre, marca y stock (excluyendo el _id) de todos los productos
// que pertenecen a la categoría 'Hogar'.
// TODO: Escribe tu consulta aquí

db.productos.find(
  { categoria: 'Hogar' },
  { _id: 0, sku: 1, nombre: 1, marca: 1, stock: 1 }
);


// Consulta 3: Operadores relacionales en inventario
// Encuentra todos los productos cuyo stock sea menor o igual a 15 unidades,
// ordenados de menor a mayor stock.
// TODO: Escribe tu consulta aquí

db.productos.find(
  { stock: { $lte: 15 } },
  { _id: 0, sku: 1, nombre: 1, categoria: 1, stock: 1 }
).sort({ stock: 1 });


// Consulta 4: Filtro múltiple con $in
// Obtén todas las órdenes cuyo estado sea 'Cancelada' o 'Devuelta',
// mostrando únicamente _id, id_cliente, estado y total_orden.
// TODO: Escribe tu consulta aquí

db.ordenes.find(
  { estado: { $in: ['Cancelada', 'Devuelta'] } },
  { _id: 1, id_cliente: 1, estado: 1, total_orden: 1 }
);


// Consulta 5: Detección de valores nulos
// Cuenta cuántos clientes tienen el campo ciudad igual a null o inexistente,
// y muestra los primeros 5 registros encontrados.
// TODO: Escribe tu consulta aquí

({
  clientes_sin_ciudad: db.clientes.countDocuments({ ciudad: null }),
  primeros_5: db.clientes.find({ ciudad: null }).limit(5).toArray()
});


// Consulta 6: Consultas sobre documentos embebidos (Dot Notation)
// Lista el nombre, email y segmento de todos los clientes cuya dirección
// (direccion.pais) corresponda a 'Colombia' o 'Cuba'.
// TODO: Escribe tu consulta aquí

db.clientes.find(
  { 'direccion.pais': { $in: ['Colombia', 'Cuba'] } },
  { _id: 0, nombre: 1, email: 1, segmento: 1 }
);


// Consulta 7: Búsqueda por atributos anidados
// Encuentra todos los productos de color 'Negro' (atributos.color) y talla 'XL'
// (atributos.talla), ordenados descendentemente por atributos.peso_kg.
// TODO: Escribe tu consulta aquí

db.productos.find(
  { 'atributos.color': 'Negro', 'atributos.talla': 'XL' },
  { _id: 0, sku: 1, nombre: 1, 'atributos.color': 1, 'atributos.talla': 1, 'atributos.peso_kg': 1 }
).sort({ 'atributos.peso_kg': -1 });


// Consulta 8: Rangos numéricos y canal de venta
// Recupera las órdenes realizadas por el canal_venta 'Web' cuyo total_orden
// esté estrictamente entre 500 y 1500 dólares.
// TODO: Escribe tu consulta aquí

db.ordenes.find(
  { canal_venta: 'Web', total_orden: { $gt: 500, $lt: 1500 } },
  { _id: 1, canal_venta: 1, total_orden: 1, estado: 1 }
);


// Consulta 9: Expresiones regulares ($regex)
// Busca todos los clientes cuyo correo electrónico (email) pertenezca al
// dominio '@example.net' (sin distinguir mayúsculas o minúsculas).
// TODO: Escribe tu consulta aquí

db.clientes.find(
  { email: { $regex: /@example\.net$/i } },
  { _id: 0, nombre: 1, email: 1 }
);


// Consulta 10: Paginación y Top-N básico
// Obtén las 10 órdenes con mayor tiempo_entrega_dias, mostrando _id,
// canal_venta, estado y tiempo_entrega_dias.
// TODO: Escribe tu consulta aquí

db.ordenes.find(
  {},
  { _id: 1, canal_venta: 1, estado: 1, tiempo_entrega_dias: 1 }
).sort({ tiempo_entrega_dias: -1 }).limit(10);


// Consulta 11: Filtrado de fechas con ISODate
// Encuentra todas las órdenes realizadas durante el primer trimestre del año 2026
// (entre 2026-01-01 y 2026-03-31), mostrando el total de órdenes encontradas.
// Si fecha_orden estuviera guardada como texto ISO, reemplaza ISODate('...') por el string.
({
  total_ordenes_Q1_2026: db.ordenes.countDocuments({
    fecha_orden: { $gte: ISODate('2026-01-01T00:00:00Z'), $lte: ISODate('2026-03-31T23:59:59.999Z') }
  }),
  muestra: db.ordenes.find(
    { fecha_orden: { $gte: ISODate('2026-01-01T00:00:00Z'), $lte: ISODate('2026-03-31T23:59:59.999Z') } },
    { _id: 1, fecha_orden: 1, estado: 1, total_orden: 1 }
  ).limit(5).toArray()
});


// Consulta 12: Consultas sobre arreglos con $size
// Identifica las órdenes que contienen exactamente 3 productos distintos en su
// arreglo items y cuyo método de pago sea 'Tarjeta'.
db.ordenes.find(
  { items: { $size: 3 }, metodo_pago: 'Tarjeta' },
  { _id: 1, metodo_pago: 1, total_orden: 1, items: 1 }
);


// Consulta 13: Uso de $elemMatch en ítems de orden
// Busca las órdenes donde al menos un ítem dentro de items tenga una cantidad
// mayor o igual a 5 unidades y un precio_unit superior a 100.
db.ordenes.find(
  { items: { $elemMatch: { cantidad: { $gte: 5 }, precio_unit: { $gt: 100 } } } },
  { _id: 1, estado: 1, total_orden: 1, items: 1 }
);


// Consulta 14: Agregación básica — Ventas por canal y estado
// Utiliza aggregate() para calcular el número total de órdenes, el ingreso total
// ($sum de total_orden) y el ticket promedio ($avg) agrupados por canal_venta y estado.
db.ordenes.aggregate([
  { $group: {
      _id: { canal_venta: '$canal_venta', estado: '$estado' },
      total_ordenes: { $sum: 1 },
      ingreso_total: { $sum: '$total_orden' },
      ticket_promedio: { $avg: '$total_orden' }
  } },
  { $project: {
      _id: 0,
      canal_venta: '$_id.canal_venta',
      estado: '$_id.estado',
      total_ordenes: 1,
      ingreso_total: { $round: ['$ingreso_total', 2] },
      ticket_promedio: { $round: ['$ticket_promedio', 2] }
  } },
  { $sort: { canal_venta: 1, ingreso_total: -1 } }
]);


// Consulta 15: Distribución geográfica de clientes
// Agrupa la colección clientes por direccion.pais y segmento para obtener el
// conteo de clientes en cada combinación, ordenado de mayor a menor cantidad.
db.clientes.aggregate([
  { $group: { _id: { pais: '$direccion.pais', segmento: '$segmento' }, clientes: { $sum: 1 } } },
  { $project: { _id: 0, pais: '$_id.pais', segmento: '$_id.segmento', clientes: 1 } },
  { $sort: { clientes: -1 } }
]);


// Consulta 16: Descomposición de arreglos con $unwind
// Descompone el arreglo items de las órdenes (excluyendo las 'Cancelada') para
// calcular las 10 referencias (id_producto) más vendidas según la suma total de cantidad.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $unwind: '$items' },
  { $group: { _id: '$items.id_producto', unidades_vendidas: { $sum: '$items.cantidad' } } },
  { $sort: { unidades_vendidas: -1 } },
  { $limit: 10 }
]);


// Consulta 17: Tiempos de entrega por método de pago
// Calcula el tiempo de entrega mínimo, promedio y máximo (tiempo_entrega_dias)
// por cada metodo_pago, considerando únicamente órdenes entregadas (no canceladas).
// Se consideran "entregadas" las órdenes con estado 'Entregada' (excluye Cancelada, Devuelta, etc.).
db.ordenes.aggregate([
  { $match: { estado: 'Entregada', tiempo_entrega_dias: { $ne: null } } },
  { $group: {
      _id: '$metodo_pago',
      ordenes: { $sum: 1 },
      minimo_dias: { $min: '$tiempo_entrega_dias' },
      promedio_dias: { $avg: '$tiempo_entrega_dias' },
      maximo_dias: { $max: '$tiempo_entrega_dias' }
  } },
  { $project: { _id: 0, metodo_pago: '$_id', ordenes: 1, minimo_dias: 1, promedio_dias: { $round: ['$promedio_dias', 2] }, maximo_dias: 1 } },
  { $sort: { promedio_dias: 1 } }
]);


// Consulta 19: Antigüedad de clientes por año de registro
// Extrae el año de fecha_registro ($year) en la colección clientes y cuenta
// cuántos clientes se registraron por año, ordenando cronológicamente.
db.clientes.aggregate([
  { $group: { _id: { $year: { $toDate: '$fecha_registro' } }, clientes_registrados: { $sum: 1 } } },
  { $project: { _id: 0, anio_registro: '$_id', clientes_registrados: 1 } },
  { $sort: { anio_registro: 1 } }
]);


// Consulta 20: Valorización de inventario por categoría
// Calcula el stock total disponible y el número de SKUs distintos por categoria
// en productos, filtrando solo categorías con más de 500 unidades en stock.
db.productos.aggregate([
  { $group: { _id: '$categoria', stock_total: { $sum: '$stock' }, skus: { $addToSet: '$sku' } } },
  { $match: { stock_total: { $gt: 500 } } },
  { $project: { _id: 0, categoria: '$_id', stock_total: 1, skus_distintos: { $size: '$skus' } } },
  { $sort: { stock_total: -1 } }
]);


// ============================================================================
// NIVEL 3: ALTO (Cruces con $lookup, Limpieza de Tipos y Análisis Multidimensional)
// ============================================================================

// Consulta 21: Limpieza de precio_base y cálculo de valor real de inventario
// En productos, precio_base está como texto con símbolo $ (ej. "$47.38").
// Limpia el símbolo $, conviértelo a número ($toDouble) y calcula el valor
// monetario total del inventario (precio_numerico * stock) por categoria.
// Se elimina "$" y separadores de miles antes de convertir a double.
db.productos.aggregate([
  { $addFields: { precio_numerico: { $convert: { input: { $replaceAll: { input: { $replaceAll: { input: { $toString: '$precio_base' }, find: { $literal: '$' }, replacement: '' } }, find: ',', replacement: '' } }, to: 'double', onError: null, onNull: null } } } },
  { $group: {
      _id: '$categoria',
      productos: { $sum: 1 },
      productos_sin_precio_valido: { $sum: { $cond: [{ $eq: ['$precio_numerico', null] }, 1, 0] } },
      valor_inventario: { $sum: { $multiply: [{ $ifNull: ['$precio_numerico', 0] }, { $ifNull: ['$stock', 0] }] } }
  } },
  { $project: { _id: 0, categoria: '$_id', productos: 1, productos_sin_precio_valido: 1, valor_inventario: { $round: ['$valor_inventario', 2] } } },
  { $sort: { valor_inventario: -1 } }
]);


// Consulta 22: Cruce $lookup entre Órdenes y Clientes
// Une ordenes con clientes (id_cliente -> _id) para calcular el gasto total
// acumulado y la cantidad de órdenes por segmento de cliente, excluyendo 'Cancelada'.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
  { $unwind: '$cliente' },
  { $group: {
      _id: '$cliente.segmento',
      cantidad_ordenes: { $sum: 1 },
      gasto_total: { $sum: '$total_orden' }
  } },
  { $project: { _id: 0, segmento: '$_id', cantidad_ordenes: 1, gasto_total: { $round: ['$gasto_total', 2] } } },
  { $sort: { gasto_total: -1 } }
]);


// Consulta 23: Ingresos reales por Categoría de Producto
// Realiza un $unwind de ordenes.items, haz un $lookup hacia productos
// (items.id_producto -> _id) y calcula los ingresos brutos (cantidad * precio_unit)
// y unidades vendidas por categoria y marca.
// Se excluyen órdenes canceladas para hablar de ingresos "reales".
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $unwind: '$items' },
  { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
  { $unwind: '$producto' },
  { $group: {
      _id: { categoria: '$producto.categoria', marca: '$producto.marca' },
      unidades_vendidas: { $sum: '$items.cantidad' },
      ingresos_brutos: { $sum: { $multiply: ['$items.cantidad', '$items.precio_unit'] } }
  } },
  { $project: { _id: 0, categoria: '$_id.categoria', marca: '$_id.marca', unidades_vendidas: 1, ingresos_brutos: { $round: ['$ingresos_brutos', 2] } } },
  { $sort: { ingresos_brutos: -1 } }
]);


// Consulta 24: Top 10 Clientes VIP (Pareto de ingresos)
// Identifica los 10 clientes con mayor facturación histórica (órdenes válidas),
// mostrando _id, nombre, email, direccion.pais, número de órdenes, ticket promedio y gasto total.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $group: {
      _id: '$id_cliente',
      numero_ordenes: { $sum: 1 },
      gasto_total: { $sum: '$total_orden' },
      ticket_promedio: { $avg: '$total_orden' }
  } },
  { $sort: { gasto_total: -1 } },
  { $limit: 10 },
  { $lookup: { from: 'clientes', localField: '_id', foreignField: '_id', as: 'cliente' } },
  { $unwind: '$cliente' },
  { $project: {
      _id: 1,
      nombre: '$cliente.nombre',
      email: '$cliente.email',
      pais: '$cliente.direccion.pais',
      numero_ordenes: 1,
      ticket_promedio: { $round: ['$ticket_promedio', 2] },
      gasto_total: { $round: ['$gasto_total', 2] }
  } }
]);


// Consulta 25: Detección de discrepancias de precios (precio_unit vs precio_base)
// Cruza ordenes (desempaquetando items) con productos, convierte precio_base a número
// y detecta los ítems vendidos donde precio_unit difiere en más de un 20% respecto al precio_base.
db.ordenes.aggregate([
  { $unwind: '$items' },
  { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
  { $unwind: '$producto' },
  { $addFields: { precio_base_num: { $convert: { input: { $replaceAll: { input: { $replaceAll: { input: { $toString: '$precio_base' }, find: { $literal: '$' }, replacement: '' } }, find: ',', replacement: '' } }, to: 'double', onError: null, onNull: null } } } },
  { $match: { precio_base_num: { $gt: 0 } } },
  { $addFields: {
      diferencia_pct: { $multiply: [{ $divide: [{ $subtract: ['$items.precio_unit', '$precio_base_num'] }, '$precio_base_num'] }, 100] }
  } },
  { $match: { $expr: { $gt: [{ $abs: '$diferencia_pct' }, 20] } } },
  { $project: {
      _id: 1,
      id_producto: '$items.id_producto',
      sku: '$producto.sku',
      precio_unit: '$items.precio_unit',
      precio_base: '$precio_base_num',
      diferencia_pct: { $round: ['$diferencia_pct', 1] }
  } },
  { $sort: { diferencia_pct: -1 } }
]);


// Consulta 26: Análisis de productos sin rotación (Left Anti-Join)
// Utiliza $lookup desde productos hacia ordenes para identificar todos los productos
// (_id, sku, nombre, categoria, stock) que nunca han sido incluidos en ninguna orden.
// Anti-join: productos sin ninguna orden asociada.
db.productos.aggregate([
  { $lookup: { from: 'ordenes', localField: '_id', foreignField: 'items.id_producto', as: 'ordenes_asociadas' } },
  { $match: { ordenes_asociadas: { $size: 0 } } },
  { $project: { _id: 1, sku: 1, nombre: 1, categoria: 1, stock: 1 } }
]);


// Consulta 27: Tasa de cancelación por país y canal de venta
// Une ordenes con clientes y calcula, para cada direccion.pais y canal_venta,
// el total de órdenes, el total de órdenes 'Cancelada' y el porcentaje de cancelación.
db.ordenes.aggregate([
  { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
  { $unwind: '$cliente' },
  { $group: {
      _id: { pais: '$cliente.direccion.pais', canal_venta: '$canal_venta' },
      total_ordenes: { $sum: 1 },
      ordenes_canceladas: { $sum: { $cond: [{ $eq: ['$estado', 'Cancelada'] }, 1, 0] } }
  } },
  { $project: {
      _id: 0,
      pais: '$_id.pais',
      canal_venta: '$_id.canal_venta',
      total_ordenes: 1,
      ordenes_canceladas: 1,
      pct_cancelacion: { $round: [{ $multiply: [{ $divide: ['$ordenes_canceladas', '$total_ordenes'] }, 100] }, 2] }
  } },
  { $sort: { pct_cancelacion: -1 } }
]);


// Consulta 28: Análisis de estacionalidad mensual (Series de Tiempo)
// Agrupa las órdenes válidas por año y mes ($dateToString con formato "%Y-%m" sobre fecha_orden),
// calculando ingresos totales, número de órdenes y clientes únicos ($addToSet + $size) por mes.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $group: {
      _id: { $dateToString: { format: '%Y-%m', date: { $toDate: '$fecha_orden' } } },
      ingresos_totales: { $sum: '$total_orden' },
      numero_ordenes: { $sum: 1 },
      clientes: { $addToSet: '$id_cliente' }
  } },
  { $project: { _id: 0, mes: '$_id', ingresos_totales: { $round: ['$ingresos_totales', 2] }, numero_ordenes: 1, clientes_unicos: { $size: '$clientes' } } },
  { $sort: { mes: 1 } }
]);


// Consulta 29: Perfilamiento físico de envíos por categoría
// Calcula el peso total enviado (items.cantidad * productos.atributos.peso_kg)
// y el tiempo promedio de entrega por categoria de producto.
// Nota: el tiempo de entrega se promedia por línea de ítem (cada ítem hereda el de su orden).
db.ordenes.aggregate([
  { $unwind: '$items' },
  { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
  { $unwind: '$producto' },
  { $group: {
      _id: '$producto.categoria',
      peso_total_kg: { $sum: { $multiply: ['$items.cantidad', { $ifNull: ['$producto.atributos.peso_kg', 0] }] } },
      tiempo_entrega_promedio_dias: { $avg: '$tiempo_entrega_dias' }
  } },
  { $project: { _id: 0, categoria: '$_id', peso_total_kg: { $round: ['$peso_total_kg', 2] }, tiempo_entrega_promedio_dias: { $round: ['$tiempo_entrega_promedio_dias', 2] } } },
  { $sort: { peso_total_kg: -1 } }
]);


// Consulta 30: Consultas multifacéticas con $facet
// En una sola ejecución sobre ordenes, utiliza $facet para obtener simultáneamente:
// (a) Top 5 métodos de pago por ingreso,
// (b) Distribución de órdenes por estado, y
// (c) Estadísticas generales (mínimo, promedio, máximo y $stdDevPop) de total_orden.
db.ordenes.aggregate([
  { $facet: {
      top5_metodos_pago_por_ingreso: [
        { $group: { _id: '$metodo_pago', ingreso: { $sum: '$total_orden' } } },
        { $sort: { ingreso: -1 } },
        { $limit: 5 }
      ],
      ordenes_por_estado: [
        { $group: { _id: '$estado', ordenes: { $sum: 1 } } },
        { $sort: { ordenes: -1 } }
      ],
      estadisticas_total_orden: [
        { $group: {
            _id: null,
            minimo: { $min: '$total_orden' },
            promedio: { $avg: '$total_orden' },
            maximo: { $max: '$total_orden' },
            desviacion_estandar: { $stdDevPop: '$total_orden' }
        } }
      ]
  } }
]);


// ============================================================================
// NIVEL 4: MUY ALTO (Analítica Avanzada, Funciones de Ventana, RFM y ML)
// ============================================================================

// Consulta 31: Funciones de ventana ($setWindowFields) — Ingresos acumulados y ranking
// Calcula los ingresos mensuales totales y utiliza $setWindowFields para obtener:
// (a) el acumulado histórico móvil (running total) de ingresos y
// (b) el promedio móvil de ventas de los últimos 3 meses.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $group: {
      _id: { $dateToString: { format: '%Y-%m', date: { $toDate: '$fecha_orden' } } },
      ingresos: { $sum: '$total_orden' }
  } },
  { $setWindowFields: {
      sortBy: { _id: 1 },
      output: {
        acumulado_historico: { $sum: '$ingresos', window: { documents: ['unbounded', 'current'] } },
        promedio_movil_3m: { $avg: '$ingresos', window: { documents: [-2, 'current'] } }
      }
  } },
  { $project: {
      _id: 0, mes: '$_id',
      ingresos: { $round: ['$ingresos', 2] },
      acumulado_historico: { $round: ['$acumulado_historico', 2] },
      promedio_movil_3m: { $round: ['$promedio_movil_3m', 2] }
  } }
]);


// Consulta 32: Ranking de productos dentro de cada categoría ($denseRank)
// Calcula el ingreso total por producto y utiliza $setWindowFields particionando por categoria
// para asignar un ranking ($denseRank) y el porcentaje que representa sobre el total de su categoría.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $unwind: '$items' },
  { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
  { $unwind: '$producto' },
  { $group: {
      _id: { categoria: '$producto.categoria', id_producto: '$items.id_producto' },
      nombre: { $first: '$producto.nombre' },
      ingreso_total: { $sum: { $multiply: ['$items.cantidad', '$items.precio_unit'] } }
  } },
  { $setWindowFields: {
      partitionBy: '$_id.categoria',
      sortBy: { ingreso_total: -1 },
      output: {
        ranking: { $denseRank: {} },
        ingreso_categoria: { $sum: '$ingreso_total', window: { documents: ['unbounded', 'unbounded'] } }
      }
  } },
  { $project: {
      _id: 0,
      categoria: '$_id.categoria',
      id_producto: '$_id.id_producto',
      nombre: 1,
      ingreso_total: { $round: ['$ingreso_total', 2] },
      ranking: 1,
      pct_de_categoria: { $round: [{ $multiply: [{ $divide: ['$ingreso_total', '$ingreso_categoria'] }, 100] }, 2] }
  } },
  { $sort: { categoria: 1, ranking: 1 } }
]);


// Consulta 33: Segmentación de Clientes RFM (Recency, Frequency, Monetary)
// Sobre órdenes válidas calcula para cada cliente: Recency (días desde última compra hasta fecha máxima
// usando $dateDiff), Frequency (órdenes) y Monetary (gasto total), y clasifica en Alto, Medio, Bajo ($bucket/$switch).
// Los terciles se calculan con $rank / n_clientes, así no dependen de umbrales fijos.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $group: {
      _id: '$id_cliente',
      ultima_compra: { $max: { $toDate: '$fecha_orden' } },
      frecuencia: { $sum: 1 },
      monetario: { $sum: '$total_orden' }
  } },
  { $setWindowFields: { output: {
      fecha_maxima: { $max: '$ultima_compra' },
      n_clientes: { $count: {} }
  } } },
  { $addFields: { recencia_dias: { $dateDiff: { startDate: '$ultima_compra', endDate: '$fecha_maxima', unit: 'day' } } } },
  { $setWindowFields: { sortBy: { recencia_dias: -1 }, output: { rank_r: { $rank: {} } } } },
  { $setWindowFields: { sortBy: { frecuencia: 1 }, output: { rank_f: { $rank: {} } } } },
  { $setWindowFields: { sortBy: { monetario: 1 }, output: { rank_m: { $rank: {} } } } },
  { $addFields: {
      score_r: { $divide: ['$rank_r', '$n_clientes'] },
      score_f: { $divide: ['$rank_f', '$n_clientes'] },
      score_m: { $divide: ['$rank_m', '$n_clientes'] }
  } },
  { $addFields: { score_rfm: { $divide: [{ $add: ['$score_r', '$score_f', '$score_m'] }, 3] } } },
  { $project: {
      _id: 1, recencia_dias: 1, frecuencia: 1,
      monetario: { $round: ['$monetario', 2] },
      R: { $switch: { branches: [ { case: { $gt: ['$score_r', 0.66] }, then: 'Alto' }, { case: { $gt: ['$score_r', 0.33] }, then: 'Medio' } ], default: 'Bajo' } },
      F: { $switch: { branches: [ { case: { $gt: ['$score_f', 0.66] }, then: 'Alto' }, { case: { $gt: ['$score_f', 0.33] }, then: 'Medio' } ], default: 'Bajo' } },
      M: { $switch: { branches: [ { case: { $gt: ['$score_m', 0.66] }, then: 'Alto' }, { case: { $gt: ['$score_m', 0.33] }, then: 'Medio' } ], default: 'Bajo' } },
      segmento_rfm: { $switch: { branches: [ { case: { $gt: ['$score_rfm', 0.66] }, then: 'Alto' }, { case: { $gt: ['$score_rfm', 0.33] }, then: 'Medio' } ], default: 'Bajo' } }
  } },
  { $sort: { segmento_rfm: 1, monetario: -1 } }
]);


// Consulta 34: Análisis de Cohortes de Retención por Año de Registro
// Cruza clientes y ordenes para agrupar clientes por año de registro (cohorte) y calcular
// cuántos clientes de esa cohorte realizaron compras en cada año calendario posterior.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
  { $unwind: '$cliente' },
  { $project: {
      id_cliente: 1,
      anio_compra: { $year: { $toDate: '$fecha_orden' } },
      cohorte: { $year: { $toDate: '$cliente.fecha_registro' } }
  } },
  { $match: { $expr: { $gte: ['$anio_compra', '$cohorte'] } } },
  { $group: { _id: { cohorte: '$cohorte', anio_compra: '$anio_compra', id_cliente: '$id_cliente' } } },
  { $group: { _id: { cohorte: '$_id.cohorte', anio_compra: '$_id.anio_compra' }, clientes_activos: { $sum: 1 } } },
  { $lookup: {
      from: 'clientes',
      let: { c: '$_id.cohorte' },
      pipeline: [
        { $match: { $expr: { $eq: [{ $year: { $toDate: '$fecha_registro' } }, '$$c'] } } },
        { $count: 'n' }
      ],
      as: 'tam'
  } },
  { $project: {
      _id: 0,
      cohorte: '$_id.cohorte',
      anio_compra: '$_id.anio_compra',
      clientes_activos: 1,
      tamano_cohorte: { $first: '$tam.n' },
      retencion_pct: { $round: [{ $multiply: [{ $divide: ['$clientes_activos', { $first: '$tam.n' }] }, 100] }, 1] }
  } },
  { $sort: { cohorte: 1, anio_compra: 1 } }
]);


// Consulta 35: Market Basket Analysis (Pares de productos comprados juntos)
// En órdenes con 2 o más ítems distintos, genera combinaciones de pares de id_producto
// comprados en la misma orden ($reduce o doble $unwind con prodA < prodB) para hallar los 10 pares más frecuentes.
db.ordenes.aggregate([
  { $match: { 'items.1': { $exists: true } } },
  { $project: { ids: { $setUnion: ['$items.id_producto', []] } } },   // productos distintos por orden
  { $match: { $expr: { $gte: [{ $size: '$ids' }, 2] } } },
  { $project: { prodA: '$ids', prodB: '$ids' } },
  { $unwind: '$prodA' },
  { $unwind: '$prodB' },
  { $match: { $expr: { $lt: ['$prodA', '$prodB'] } } },               // evita (A,A) y (B,A) duplicados
  { $group: { _id: { prodA: '$prodA', prodB: '$prodB' }, veces_juntos: { $sum: 1 } } },
  { $sort: { veces_juntos: -1 } },
  { $limit: 10 },
  { $project: { _id: 0, prodA: '$_id.prodA', prodB: '$_id.prodB', veces_juntos: 1 } }
]);


// Consulta 36: Tiempo promedio entre compras sucesivas por cliente (Inter-purchase Time)
// Ordena las compras de cada cliente cronológicamente y usa $setWindowFields con $shift
// para obtener la fecha de la orden anterior, calculando el promedio de días entre compras.
db.ordenes.aggregate([
  { $match: { estado: { $ne: 'Cancelada' } } },
  { $addFields: { fecha: { $toDate: '$fecha_orden' } } },
  { $setWindowFields: {
      partitionBy: '$id_cliente',
      sortBy: { fecha: 1 },
      output: { fecha_anterior: { $shift: { output: '$fecha', by: -1 } } }
  } },
  { $match: { fecha_anterior: { $ne: null } } },
  { $addFields: { dias_desde_anterior: { $dateDiff: { startDate: '$fecha_anterior', endDate: '$fecha', unit: 'day' } } } },
  { $facet: {
      global: [
        { $group: { _id: null, intervalos: { $sum: 1 }, promedio_dias_entre_compras: { $avg: '$dias_desde_anterior' } } },
        { $project: { _id: 0, intervalos: 1, promedio_dias_entre_compras: { $round: ['$promedio_dias_entre_compras', 1] } } }
      ],
      por_cliente_top20: [
        { $group: { _id: '$id_cliente', intervalos: { $sum: 1 }, promedio_dias: { $avg: '$dias_desde_anterior' } } },
        { $sort: { promedio_dias: 1 } },
        { $limit: 20 },
        { $project: { intervalos: 1, promedio_dias: { $round: ['$promedio_dias', 1] } } }
      ]
  } }
]);


// Consulta 37: Detección de anomalías en órdenes (Z-Score por segmento)
// Calcula la media y desviación estándar de total_orden por segmento de cliente y etiqueta
// como 'Anomalía' aquellas órdenes cuyo total_orden supere en más de 2.5 desviaciones estándar la media.
db.ordenes.aggregate([
  { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
  { $unwind: '$cliente' },
  { $setWindowFields: {
      partitionBy: '$cliente.segmento',
      output: {
        media_segmento: { $avg: '$total_orden' },
        desv_segmento: { $stdDevPop: '$total_orden' }
      }
  } },
  { $addFields: {
      z_score: { $cond: [{ $gt: ['$desv_segmento', 0] }, { $divide: [{ $subtract: ['$total_orden', '$media_segmento'] }, '$desv_segmento'] }, 0] }
  } },
  { $addFields: { etiqueta: { $cond: [{ $gt: ['$z_score', 2.5] }, 'Anomalía', 'Normal'] } } },
  { $facet: {
      resumen: [
        { $group: { _id: { segmento: '$cliente.segmento', etiqueta: '$etiqueta' }, ordenes: { $sum: 1 } } },
        { $sort: { '_id.segmento': 1, '_id.etiqueta': 1 } }
      ],
      anomalias_top20: [
        { $match: { etiqueta: 'Anomalía' } },
        { $sort: { z_score: -1 } },
        { $limit: 20 },
        { $project: { _id: 1, segmento: '$cliente.segmento', total_orden: 1, media_segmento: { $round: ['$media_segmento', 2] }, z_score: { $round: ['$z_score', 2] }, etiqueta: 1 } }
      ]
  } }
]);


// Consulta 38: Auditoría de integridad referencial y consistencia financiera
// Verifica en un solo pipeline si existen: (a) órdenes cuyo total_orden no coincida con la suma
// de cantidad * precio_unit de sus items (tolerancia > 0.01), y (b) órdenes cuyo id_cliente no exista en clientes.
db.ordenes.aggregate([
  { $lookup: { from: 'clientes', localField: 'id_cliente', foreignField: '_id', as: 'cliente' } },
  { $addFields: {
      suma_items: { $reduce: {
        input: { $ifNull: ['$items', []] },
        initialValue: 0,
        in: { $add: ['$$value', { $multiply: [{ $ifNull: ['$$this.cantidad', 0] }, { $ifNull: ['$$this.precio_unit', 0] }] }] }
      } },
      cliente_huerfano: { $eq: [{ $size: '$cliente' }, 0] }
  } },
  { $addFields: {
      descuadre_financiero: { $gt: [{ $abs: { $subtract: [{ $ifNull: ['$total_orden', 0] }, '$suma_items'] } }, 0.01] }
  } },
  { $facet: {
      resumen: [
        { $group: {
            _id: null,
            ordenes_revisadas: { $sum: 1 },
            a_total_orden_no_coincide: { $sum: { $cond: ['$descuadre_financiero', 1, 0] } },
            b_id_cliente_inexistente: { $sum: { $cond: ['$cliente_huerfano', 1, 0] } }
        } },
        { $project: { _id: 0 } }
      ],
      ejemplos: [
        { $match: { $or: [{ descuadre_financiero: true }, { cliente_huerfano: true }] } },
        { $limit: 10 },
        { $project: { _id: 1, id_cliente: 1, total_orden: 1, suma_items: { $round: ['$suma_items', 2] }, descuadre_financiero: 1, cliente_huerfano: 1 } }
      ]
  } }
]);


// Consulta 39: Análisis de elasticidad y descuento implícito
// Para cada producto, compara el precio_unit efectivo frente a su precio_base limpio,
// calculando el descuento promedio otorgado ((precio_base - precio_unit) / precio_base) y su correlación con unidades vendidas.
db.ordenes.aggregate([
  { $unwind: '$items' },
  { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'producto' } },
  { $unwind: '$producto' },
  { $addFields: { precio_base_num: { $convert: { input: { $replaceAll: { input: { $replaceAll: { input: { $toString: '$precio_base' }, find: { $literal: '$' }, replacement: '' } }, find: ',', replacement: '' } }, to: 'double', onError: null, onNull: null } } } },
  { $match: { precio_base_num: { $gt: 0 } } },
  { $addFields: { descuento: { $divide: [{ $subtract: ['$precio_base_num', '$items.precio_unit'] }, '$precio_base_num'] } } },
  { $group: {
      _id: '$items.id_producto',
      nombre: { $first: '$producto.nombre' },
      descuento_promedio: { $avg: '$descuento' },
      unidades_vendidas: { $sum: '$items.cantidad' }
  } },
  { $facet: {
      por_producto_top20: [
        { $sort: { unidades_vendidas: -1 } },
        { $limit: 20 },
        { $project: { nombre: 1, unidades_vendidas: 1, descuento_promedio_pct: { $round: [{ $multiply: ['$descuento_promedio', 100] }, 2] } } }
      ],
      correlacion_descuento_unidades: [
        { $group: {
            _id: null,
            n: { $sum: 1 },
            sx: { $sum: '$descuento_promedio' },
            sy: { $sum: '$unidades_vendidas' },
            sxy: { $sum: { $multiply: ['$descuento_promedio', '$unidades_vendidas'] } },
            sxx: { $sum: { $multiply: ['$descuento_promedio', '$descuento_promedio'] } },
            syy: { $sum: { $multiply: ['$unidades_vendidas', '$unidades_vendidas'] } }
        } },
        { $project: {
            _id: 0, productos: '$n',
            pearson_r: { $let: {
              vars: {
                num: { $subtract: [{ $multiply: ['$n', '$sxy'] }, { $multiply: ['$sx', '$sy'] }] },
                den: { $sqrt: { $multiply: [
                  { $subtract: [{ $multiply: ['$n', '$sxx'] }, { $multiply: ['$sx', '$sx'] }] },
                  { $subtract: [{ $multiply: ['$n', '$syy'] }, { $multiply: ['$sy', '$sy'] }] }
                ] } }
              },
              in: { $cond: [{ $gt: ['$$den', 0] }, { $round: [{ $divide: ['$$num', '$$den'] }, 4] }, null] }
            } }
        } }
      ]
  } }
]);


// Consulta 40: Ingeniería de Características (ABT) para Modelo Predictivo
// Genera un dataset a nivel de cliente (_id) con variables demográficas (segmento, pais, antiguedad_dias),
// transaccionales (total_ordenes, tasa_cancelacion, gasto_total, ticket_promedio, tiempo_entrega_promedio),
// de diversidad (categorias_distintas_compradas, canal_preferido) y churn_flag (1 si >180 días sin comprar, 0 si no).
// ABT a nivel de cliente (solo clientes con al menos una orden).
// Fecha de referencia = fecha máxima de compra válida en la base. churn_flag = 1 si > 180 días sin comprar.
db.ordenes.aggregate([
  { $addFields: { fecha: { $toDate: '$fecha_orden' }, es_cancelada: { $eq: ['$estado', 'Cancelada'] } } },
  { $lookup: { from: 'productos', localField: 'items.id_producto', foreignField: '_id', as: 'prods' } },
  { $group: {
      _id: '$id_cliente',
      total_ordenes: { $sum: 1 },
      ordenes_canceladas: { $sum: { $cond: ['$es_cancelada', 1, 0] } },
      ordenes_validas: { $sum: { $cond: ['$es_cancelada', 0, 1] } },
      gasto_total: { $sum: { $cond: ['$es_cancelada', 0, '$total_orden'] } },
      tiempo_entrega_promedio: { $avg: '$tiempo_entrega_dias' },
      ultima_compra: { $max: { $cond: ['$es_cancelada', null, '$fecha'] } },
      categorias: { $push: { $cond: ['$es_cancelada', [], '$prods.categoria'] } },
      canales: { $push: '$canal_venta' }
  } },
  { $setWindowFields: { output: { fecha_referencia: { $max: '$ultima_compra' } } } },
  { $lookup: { from: 'clientes', localField: '_id', foreignField: '_id', as: 'cliente' } },
  { $unwind: '$cliente' },
  { $addFields: {
      conteo_canales: { $map: {
        input: { $setUnion: ['$canales', []] },
        as: 'c',
        in: { canal: '$$c', n: { $size: { $filter: { input: '$canales', cond: { $eq: ['$$this', '$$c'] } } } } }
      } },
      dias_sin_comprar: { $dateDiff: { startDate: '$ultima_compra', endDate: '$fecha_referencia', unit: 'day' } }
  } },
  { $project: {
      _id: 1,
      segmento: '$cliente.segmento',
      pais: '$cliente.direccion.pais',
      antiguedad_dias: { $dateDiff: { startDate: { $toDate: '$cliente.fecha_registro' }, endDate: '$fecha_referencia', unit: 'day' } },
      total_ordenes: 1,
      tasa_cancelacion: { $round: [{ $divide: ['$ordenes_canceladas', '$total_ordenes'] }, 4] },
      gasto_total: { $round: ['$gasto_total', 2] },
      ticket_promedio: { $round: [{ $cond: [{ $gt: ['$ordenes_validas', 0] }, { $divide: ['$gasto_total', '$ordenes_validas'] }, 0] }, 2] },
      tiempo_entrega_promedio: { $round: ['$tiempo_entrega_promedio', 2] },
      categorias_distintas_compradas: { $size: { $reduce: { input: '$categorias', initialValue: [], in: { $setUnion: ['$$value', '$$this'] } } } },
      canal_preferido: { $arrayElemAt: [{ $map: { input: { $sortArray: { input: '$conteo_canales', sortBy: { n: -1 } } }, as: 'x', in: '$$x.canal' } }, 0] },
      dias_sin_comprar: 1,
      churn_flag: { $cond: [{ $gt: [{ $ifNull: ['$dias_sin_comprar', 99999] }, 180] }, 1, 0] }
  } }
]);