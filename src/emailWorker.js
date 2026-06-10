const { logEvent } = require('./logger');

class EmailWorker {
  constructor({ broker, inputQueue }) {
    this.broker = broker;
    this.inputQueue = inputQueue;
    this.sentEmails = [];
  }

  start() {
    this.broker.subscribe(this.inputQueue, async (message) => {
      if (message.paymentStatus !== 'PAID') {
        logEvent('EMAIL_SKIPPED', {
          pedidoId: message.pedidoId,
          paymentStatus: message.paymentStatus
        });
        return;
      }

      const email = {
        pedidoId: message.pedidoId,
        to: message.clienteEmail,
        subject: `Confirmacion BikeStore ${message.pedidoId}`,
        sentAt: new Date().toISOString()
      };

      this.sentEmails.push(email);
      logEvent('EMAIL_SENT', {
        pedidoId: message.pedidoId,
        to: email.to,
        paymentStatus: message.paymentStatus
      });
    });
  }
}

module.exports = { EmailWorker };
