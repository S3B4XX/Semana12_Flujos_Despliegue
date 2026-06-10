const { EventEmitter } = require('node:events');
const { logEvent } = require('./logger');

class InMemoryBroker {
  constructor({ retryLimit = 3, retryDelayMs = 120 } = {}) {
    this.retryLimit = retryLimit;
    this.retryDelayMs = retryDelayMs;
    this.queues = new Map();
    this.handlers = new Map();
    this.deadLetterQueue = [];
    this.events = new EventEmitter();
  }

  declareQueue(queueName) {
    if (!this.queues.has(queueName)) {
      this.queues.set(queueName, []);
    }
  }

  subscribe(queueName, handler) {
    this.declareQueue(queueName);
    this.handlers.set(queueName, handler);
    setImmediate(() => this.drain(queueName));
  }

  publish(queueName, message) {
    this.declareQueue(queueName);
    const envelope = {
      message,
      attempts: 0,
      queueName
    };

    this.queues.get(queueName).push(envelope);
    logEvent('BROKER_MESSAGE_PUBLISHED', {
      pedidoId: message.pedidoId,
      queue: queueName
    });
    setImmediate(() => this.drain(queueName));
  }

  async drain(queueName) {
    const handler = this.handlers.get(queueName);
    const queue = this.queues.get(queueName);

    if (!handler || !queue || queue.processing) {
      return;
    }

    queue.processing = true;

    while (queue.length > 0) {
      const envelope = queue.shift();
      await this.processEnvelope(handler, envelope);
    }

    queue.processing = false;
  }

  async processEnvelope(handler, envelope) {
    const { message, queueName } = envelope;
    envelope.attempts += 1;

    try {
      await handler(message, envelope.attempts);
      this.events.emit('processed', { queueName, message });
    } catch (error) {
      logEvent('BROKER_RETRY_SCHEDULED', {
        pedidoId: message.pedidoId,
        queue: queueName,
        attempt: envelope.attempts,
        error: error.message
      });

      if (envelope.attempts >= this.retryLimit) {
        const deadLetter = {
          ...message,
          failedQueue: queueName,
          attempts: envelope.attempts,
          reason: error.message,
          failedAt: new Date().toISOString()
        };
        this.deadLetterQueue.push(deadLetter);
        logEvent('DLQ_MESSAGE_STORED', deadLetter);
        this.events.emit('dead-letter', deadLetter);
        return;
      }

      setTimeout(() => {
        this.queues.get(queueName).push(envelope);
        this.drain(queueName);
      }, this.retryDelayMs);
    }
  }

  getDeadLetters() {
    return [...this.deadLetterQueue];
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { InMemoryBroker, delay };
