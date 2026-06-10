const assert = require('node:assert/strict');
const { createBikeStoreApp } = require('../src/app');
const { delay } = require('../src/broker');

async function testPaidOrderSendsEmail() {
  const app = createBikeStoreApp({
    retryDelayMs: 5,
    random: () => 0.9
  });

  app.producer.ordenar({
    pedidoId: 'TEST-PAID',
    clienteEmail: 'paid@bikestore.com',
    items: [{ sku: 'BIKE-100', cantidad: 1 }],
    total: 100
  });

  await delay(80);

  assert.equal(app.emailWorker.sentEmails.length, 1);
  assert.equal(app.emailWorker.sentEmails[0].pedidoId, 'TEST-PAID');
  assert.equal(app.broker.getDeadLetters().length, 0);
}

async function testFailedPaymentGoesToDlq() {
  const app = createBikeStoreApp({
    retryDelayMs: 5,
    random: () => 0.1
  });

  app.producer.ordenar({
    pedidoId: 'TEST-DLQ',
    clienteEmail: 'dlq@bikestore.com',
    items: [{ sku: 'BIKE-200', cantidad: 1 }],
    total: 200
  });

  await delay(120);

  const dlq = app.broker.getDeadLetters();
  assert.equal(dlq.length, 1);
  assert.equal(dlq[0].pedidoId, 'TEST-DLQ');
  assert.equal(dlq[0].attempts, 3);
  assert.equal(app.emailWorker.sentEmails.length, 0);
}

async function run() {
  const tests = [
    ['envia email cuando el pago queda PAID', testPaidOrderSendsEmail],
    ['manda a DLQ cuando PaymentWorker falla tras 3 reintentos', testFailedPaymentGoesToDlq]
  ];

  for (const [name, fn] of tests) {
    await fn();
    console.log(`PASS ${name}`);
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
