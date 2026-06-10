# BikeStore Async v1.0

Entrega para el ejercicio de arquitectura asincrona.

## Contenido

- `docs/reporte-tecnico.md`: reporte tecnico SOA vs microservicios, complejidades, casos y buenas practicas.
- `docs/mensajeria.md`: comparacion y eleccion de tecnologias de mensajeria.
- `public/`: front-end web para confirmar pedidos, ver eventos y revisar la DLQ.
- `src/`: aplicacion asincrona con API `Ordenar`, productor, broker, workers, reintentos y DLQ.
- `test/`: pruebas automatizadas del flujo pagado y del flujo fallido con DLQ.

## Ejecutar

```bash
npm start
```

Abrir el front-end:

```text
http://localhost:3000
```

Tambien se puede enviar un pedido por terminal:

```bash
curl -X POST http://localhost:3000/ordenar \
  -H "Content-Type: application/json" \
  -d "{\"clienteEmail\":\"ana@bikestore.com\",\"items\":[{\"sku\":\"BIKE-100\",\"cantidad\":1}],\"total\":899.99}"
```

## Demo rapida

```bash
npm run demo
```

## Pruebas

```bash
npm test
```

## Endpoints

- `GET /`: front-end de BikeStore Async.
- `POST /ordenar`: confirma un pedido y publica el mensaje JSON.
- `GET /health`: estado del servicio.
- `GET /dlq`: mensajes enviados a Dead-Letter Queue.
- `GET /events`: eventos recientes registrados por la aplicacion.

## Nota de arquitectura

Para que la entrega sea ejecutable sin infraestructura externa, el broker se implementa en memoria con semantica de colas, reintentos y DLQ. En produccion se reemplazaria por RabbitMQ manteniendo la misma separacion de responsabilidades: productor, colas, workers y politica de reintentos.
