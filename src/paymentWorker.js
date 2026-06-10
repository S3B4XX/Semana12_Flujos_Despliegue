const { logEvent } = require('./logger');

class PaymentWorker {
  constructor({ broker, inputQueue, successQueue, random = Math.random }) {
    this.broker = broker;
    this.inputQueue = inputQueue;
    this.successQueue = successQueue;
    this.random = random;
  }

  start() {
    this.broker.subscribe(this.inputQueue, async (message, attempt) => {
      logEvent('PAYMENT_ATTEMPT_STARTED', {
        pedidoId: message.pedidoId,
        attempt
      });

      const fails = this.random() < 0.5;
      if (fails) {
        logEvent('PAYMENT_FAILED', {
          pedidoId: message.pedidoId,
          attempt,
          paymentStatus: 'FAILED'
        });
        throw new Error('Simulated card charge failure');
      }

      const paidMessage = {
        ...message,
        paymentStatus: 'PAID',
        paidAt: new Date().toISOString()
      };

      logEvent('PAYMENT_PAID', {
        pedidoId: paidMessage.pedidoId,
        attempt,
        paymentStatus: paidMessage.paymentStatus
      });

      this.broker.publish(this.successQueue, paidMessage);
    });
  }
}

module.exports = { PaymentWorker };
