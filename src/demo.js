const { createBikeStoreApp } = require('./app');

const scriptedRandom = [0.2, 0.1, 0.8, 0.1, 0.1];
const app = createBikeStoreApp({
  retryDelayMs: 80,
  random: () => scriptedRandom.shift() ?? Math.random()
});

app.producer.ordenar({
  pedidoId: 'PEDIDO-DEMO-PAID',
  clienteEmail: 'cliente@bikestore.com',
  items: [{ sku: 'BIKE-100', cantidad: 1 }],
  total: 899.99
});

app.producer.ordenar({
  pedidoId: 'PEDIDO-DEMO-DLQ',
  clienteEmail: 'fallo@bikestore.com',
  items: [{ sku: 'HELMET-200', cantidad: 1 }],
  total: 49.99
});

setTimeout(() => {
  console.log(JSON.stringify({
    demo: 'finished',
    dlq: app.broker.getDeadLetters(),
    sentEmails: app.emailWorker.sentEmails
  }, null, 2));
}, 900);
