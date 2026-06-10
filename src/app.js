const { InMemoryBroker } = require('./broker');
const { OrderProducer } = require('./orderProducer');
const { PaymentWorker } = require('./paymentWorker');
const { EmailWorker } = require('./emailWorker');

const QUEUES = {
  orders: 'orders.payment',
  paidOrders: 'orders.email'
};

function createBikeStoreApp(options = {}) {
  const broker = options.broker || new InMemoryBroker({
    retryLimit: 3,
    retryDelayMs: options.retryDelayMs || 120
  });

  const producer = new OrderProducer({
    broker,
    queueName: QUEUES.orders
  });

  const paymentWorker = new PaymentWorker({
    broker,
    inputQueue: QUEUES.orders,
    successQueue: QUEUES.paidOrders,
    random: options.random || Math.random
  });

  const emailWorker = new EmailWorker({
    broker,
    inputQueue: QUEUES.paidOrders
  });

  paymentWorker.start();
  emailWorker.start();

  return {
    broker,
    producer,
    paymentWorker,
    emailWorker,
    queues: QUEUES
  };
}

module.exports = { createBikeStoreApp, QUEUES };
