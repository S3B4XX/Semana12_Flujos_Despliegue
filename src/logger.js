const { threadId } = require('node:worker_threads');

const events = [];

function logEvent(step, payload) {
  const entry = {
    step,
    pedidoId: payload.pedidoId,
    timestamp: new Date().toISOString(),
    thread: `thread-${threadId}`,
    ...payload
  };

  events.push(entry);
  if (events.length > 200) {
    events.shift();
  }

  console.log(JSON.stringify(entry));
}

function getEvents() {
  return [...events].reverse();
}

module.exports = { logEvent, getEvents };
