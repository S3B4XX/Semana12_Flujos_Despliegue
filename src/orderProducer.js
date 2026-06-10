const crypto = require('node:crypto');
const { logEvent } = require('./logger');

class OrderProducer {
  constructor({ broker, queueName }) {
    this.broker = broker;
    this.queueName = queueName;
  }

  ordenar(orderRequest) {
    const message = {
      pedidoId: orderRequest.pedidoId || crypto.randomUUID(),
      clienteEmail: orderRequest.clienteEmail,
      items: orderRequest.items || [],
      total: Number(orderRequest.total || 0),
      paymentStatus: 'PENDING',
      createdAt: new Date().toISOString()
    };

    logEvent('ORDER_CONFIRMED', message);
    this.broker.publish(this.queueName, message);

    return message;
  }
}

module.exports = { OrderProducer };
