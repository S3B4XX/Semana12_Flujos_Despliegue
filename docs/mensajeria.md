# Comparacion y eleccion de tecnologias de mensajeria

## Criterios

Para BikeStore Async v1.0 se necesita publicacion confiable, consumidores independientes, reintentos, Dead-Letter Queue, baja complejidad operativa y facilidad para demostrar el flujo pedido-pago-email.

| Tecnologia | Fortalezas | Debilidades | Mejor uso |
|---|---|---|---|
| RabbitMQ | Broker AMQP maduro, colas, acknowledgements, enrutamiento, TTL, DLQ y patrones request/reply o pub/sub. Facil de ejecutar localmente. | Menos adecuado que Kafka para retener historicos masivos de eventos y reprocesarlos durante meses. | Pedidos, pagos, notificaciones, integracion transaccional y workflows asincronos. |
| Apache Kafka | Plataforma de event streaming distribuida, alto throughput, almacenamiento durable, replay de eventos, procesamiento de streams. | Mayor complejidad operativa; no es la opcion mas simple si solo se requieren colas de trabajo y DLQ. | Analitica en tiempo real, logs de eventos, integracion de datos, streaming a gran escala. |
| ActiveMQ | Broker JMS tradicional, compatible con patrones empresariales y sistemas Java. | Ecosistema menos dominante que RabbitMQ/Kafka en arquitecturas cloud-native nuevas. | Empresas Java/JMS o integraciones legacy. |
| Amazon SQS | Servicio administrado, escalable, sin administrar servidores, con DLQ y FIFO opcional. | Vendor lock-in con AWS; latencia y modelo limitados por API cloud; menos portable para laboratorio local. | Aplicaciones serverless o cloud AWS que quieren colas administradas. |
| IBM MQ | Mensajeria empresarial robusta, segura, con soporte para mainframe, ambientes hibridos y alta criticidad. | Licenciamiento/costo y mayor complejidad para un prototipo academico. | Banca, seguros, gobierno, integracion enterprise regulada. |

## Eleccion para BikeStore

La tecnologia recomendada para una implementacion productiva de este ejercicio es **RabbitMQ**. La razon es que el caso de BikeStore es un flujo de comandos/eventos de negocio con colas de trabajo: confirmar pedido, cobrar, reintentar, enviar email y mandar fallos a DLQ. RabbitMQ ofrece esas capacidades de forma directa con exchanges, routing keys, acknowledgements, durable queues y dead-letter exchanges.

Kafka seria excelente si BikeStore necesitara event sourcing, replay historico, analitica de comportamiento o procesamiento masivo de eventos. SQS seria una buena eleccion si toda la plataforma estuviera en AWS y se priorizara reducir administracion de infraestructura. IBM MQ seria razonable en un entorno corporativo altamente regulado. Para este ejercicio, RabbitMQ balancea aprendizaje, portabilidad y alineacion funcional.

## Fuentes

- RabbitMQ, documentacion de colas: https://www.rabbitmq.com/docs/4.2/queues
- Apache Kafka, sitio oficial: https://kafka.apache.org/
- Amazon SQS, documentacion oficial: https://docs.aws.amazon.com/sqs/
- IBM MQ, documentacion oficial: https://www.ibm.com/docs/en/ibm-mq/9.4.x?topic=mq
