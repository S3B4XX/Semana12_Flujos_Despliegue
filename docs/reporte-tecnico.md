# Reporte tecnico: SOA vs microservicios y complejidad de adopcion

## Comparacion SOA vs microservicios

SOA y microservicios buscan dividir sistemas grandes en capacidades de negocio reutilizables, pero difieren en granularidad, gobierno y estilo de integracion. SOA suele organizar servicios empresariales mas amplios, con contratos compartidos y, frecuentemente, un Enterprise Service Bus (ESB) como capa central de integracion, transformacion y politicas. Microservicios reducen la unidad de despliegue: cada servicio representa una capacidad acotada, con ownership de equipo, despliegue independiente, datos propios cuando aplica y comunicacion ligera por HTTP, gRPC o mensajeria.

La ventaja de SOA es su gobierno centralizado: estandariza contratos, seguridad y transformaciones para varias areas de la empresa. Su riesgo es que el ESB se vuelva un cuello de botella tecnico y organizacional. Microservicios mejoran autonomia, escalabilidad selectiva y velocidad de entrega, pero trasladan la complejidad al sistema distribuido: observabilidad, resiliencia, versionado, consistencia eventual y coordinacion entre equipos.

## Complejidades de adopcion

La gobernanza cambia de "control central" a "guardrails": catalogos, convenciones, linters, plantillas y politicas automatizadas. La orquestacion coordina un flujo desde un componente central, util para procesos claros como pagos; la coreografia permite que servicios reaccionen a eventos, reduciendo acoplamiento pero haciendo mas dificil rastrear el flujo completo. Un ESB puede simplificar integraciones legacy, aunque en exceso concentra logica y crea dependencia operacional.

El versionado de APIs y eventos exige compatibilidad hacia atras, contratos explicitos y politica de deprecacion. El testing end-to-end se vuelve costoso porque combina red, datos, colas y servicios externos; por eso conviene complementarlo con contract testing y pruebas de componentes. Seguridad implica autenticacion servicio-a-servicio, autorizacion, secretos, cifrado y trazabilidad. El monitoreo debe evolucionar a observabilidad: logs correlacionados, metricas, trazas distribuidas y alertas por SLO. Tambien aparecen sobrecarga de red, latencia, fallos parciales, vendor lock-in cuando se depende demasiado de servicios cloud propietarios, y riesgo de cambios de contrato sin aviso. La politica de cambios debe exigir version semantica, contratos publicados, aprobacion de breaking changes y ventanas de migracion.

## Casos

**Netflix** es un caso de exito porque migro desde puntos unicos de falla y sistemas verticales hacia sistemas distribuidos en AWS, con escalabilidad horizontal y mayor disponibilidad. Netflix indica que su migracion a la nube comenzo tras una corrupcion mayor de base de datos en agosto de 2008 y que el uso de multiples regiones de AWS les permitio aumentar capacidad global y disponibilidad del servicio. Fuente: Netflix, "Completing the Netflix Cloud Migration", 2016, https://about.netflix.com/en/news/completing-the-netflix-cloud-migration.

**Uber** es otro caso de exito, aunque tambien muestra el costo de la complejidad. Uber paso de servicios monoliticos a miles de microservicios para reducir riesgos de disponibilidad, despliegues costosos y falta de separacion de responsabilidades. Luego introdujo Domain-Oriented Microservice Architecture para agrupar servicios por dominio y reducir la complejidad de consumo. Fuente: Uber Engineering, "Introducing Domain-Oriented Microservice Architecture", 2020, https://www.uber.com/en-GB/blog/microservice-architecture/.

**Knight Capital** es un caso de fracaso por gobierno, despliegue y controles insuficientes en un sistema distribuido critico. La SEC reporto que, el 1 de agosto de 2012, un despliegue incorrecto genero millones de ordenes erroneas; la empresa sufrio una perdida superior a 460 millones de dolares y pago una multa de 12 millones. Aunque no es un ejemplo clasico de microservicios, ilustra los riesgos centrales de arquitecturas distribuidas: cambios sin control, alertas no accionadas, testing insuficiente y ausencia de limites de seguridad. Fuente: SEC, "SEC Charges Knight Capital With Violations of Market Access Rule", 2013, https://www.sec.gov/newsroom/press-releases/2013-222.

## Buenas practicas para mitigar la complejidad

Adoptar API first y event first antes de codificar: OpenAPI/AsyncAPI, contratos versionados y revision de cambios. Mantener un service registry/catalogo con owners, endpoints, eventos, SLO, runbooks y dependencias. Automatizar CI/CD con pruebas unitarias, contract tests, analisis estatico, escaneo de seguridad, despliegues progresivos y rollback. Diseñar observabilidad desde el inicio: correlation ID, logs estructurados, metricas por servicio, trazas distribuidas y tableros por flujo de negocio.

En mensajeria, usar colas durables, acknowledgements, idempotencia, reintentos con backoff, DLQ y monitoreo de profundidad de cola. Evitar que el ESB o gateway concentren logica de negocio. Definir limites de dominio claros, ownership por equipo, politicas de seguridad comunes y procesos formales para breaking changes. La meta no es tener muchos servicios, sino servicios que reduzcan acoplamiento real y mantengan operable el sistema.
