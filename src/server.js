const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createBikeStoreApp } = require('./app');
const { logEvent, getEvents } = require('./logger');

const PORT = Number(process.env.PORT || 3000);
const app = createBikeStoreApp();
const publicDir = path.join(__dirname, '..', 'public');

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    return sendStatic(res, path.join(publicDir, 'index.html'));
  }

  if (req.method === 'GET' && req.url.startsWith('/public/')) {
    return sendStatic(res, path.join(publicDir, req.url.replace('/public/', '')));
  }

  if (req.method === 'GET' && req.url === '/health') {
    return sendJson(res, 200, { status: 'UP', service: 'BikeStore Async v1.0' });
  }

  if (req.method === 'GET' && req.url === '/dlq') {
    return sendJson(res, 200, { messages: app.broker.getDeadLetters() });
  }

  if (req.method === 'GET' && req.url === '/events') {
    return sendJson(res, 200, { events: getEvents() });
  }

  if (req.method === 'POST' && req.url === '/ordenar') {
    try {
      const body = await readJson(req);
      validateOrder(body);
      const message = app.producer.ordenar(body);
      return sendJson(res, 202, {
        status: 'ACCEPTED',
        message: 'Pedido recibido y publicado para procesamiento asincrono.',
        pedidoId: message.pedidoId
      });
    } catch (error) {
      return sendJson(res, 400, { error: error.message });
    }
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  logEvent('API_STARTED', {
    pedidoId: 'N/A',
    port: PORT
  });
});

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('JSON invalido'));
      }
    });
    req.on('error', reject);
  });
}

function validateOrder(body) {
  if (!body.clienteEmail) {
    throw new Error('clienteEmail es obligatorio');
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new Error('items debe contener al menos un producto');
  }
  if (Number(body.total || 0) <= 0) {
    throw new Error('total debe ser mayor que cero');
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload, null, 2));
}

function sendStatic(res, filePath) {
  if (!filePath.startsWith(publicDir)) {
    return sendJson(res, 403, { error: 'Forbidden' });
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      return sendJson(res, 404, { error: 'Not found' });
    }

    const ext = path.extname(filePath);
    const contentTypes = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8'
    };

    res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'text/plain; charset=utf-8' });
    res.end(content);
  });
}

module.exports = { server };
