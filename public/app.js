const form = document.querySelector('#orderForm');
const result = document.querySelector('#result');
const eventsEl = document.querySelector('#events');
const dlqEl = document.querySelector('#dlq');
const dlqCount = document.querySelector('#dlqCount');
const refreshBtn = document.querySelector('#refreshBtn');
const sku = document.querySelector('#sku');
const cantidad = document.querySelector('#cantidad');
const total = document.querySelector('#total');

sku.addEventListener('change', updateTotal);
cantidad.addEventListener('input', updateTotal);
refreshBtn.addEventListener('click', refreshStatus);
form.addEventListener('submit', submitOrder);

updateTotal();
refreshStatus();
setInterval(refreshStatus, 2500);

async function submitOrder(event) {
  event.preventDefault();

  const payload = {
    clienteEmail: form.clienteEmail.value,
    items: [
      {
        sku: form.sku.value,
        cantidad: Number(form.cantidad.value)
      }
    ],
    total: Number(form.total.value)
  };

  result.textContent = 'Publicando pedido en el broker...';

  const response = await fetch('/ordenar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok) {
    result.textContent = data.error || 'No se pudo crear el pedido.';
    return;
  }

  result.textContent = `Pedido ${data.pedidoId} aceptado. PaymentWorker lo procesara de forma asincrona.`;
  setTimeout(refreshStatus, 350);
}

async function refreshStatus() {
  const [eventsResponse, dlqResponse] = await Promise.all([
    fetch('/events'),
    fetch('/dlq')
  ]);

  const eventsData = await eventsResponse.json();
  const dlqData = await dlqResponse.json();

  renderEvents(eventsData.events || []);
  renderDlq(dlqData.messages || []);
}

function renderEvents(events) {
  eventsEl.innerHTML = '';

  if (events.length === 0) {
    eventsEl.append(emptyState('Sin eventos todavia.'));
    return;
  }

  for (const event of events.slice(0, 18)) {
    eventsEl.append(renderEvent(event.step, event));
  }
}

function renderDlq(messages) {
  dlqCount.textContent = String(messages.length);
  dlqEl.innerHTML = '';

  if (messages.length === 0) {
    dlqEl.append(emptyState('No hay mensajes fallidos.'));
    return;
  }

  for (const message of messages) {
    dlqEl.append(renderEvent('DLQ', message));
  }
}

function renderEvent(title, data) {
  const node = document.createElement('article');
  node.className = 'event';

  const heading = document.createElement('strong');
  heading.textContent = `${title} - ${data.pedidoId || 'N/A'}`;

  const code = document.createElement('code');
  code.textContent = JSON.stringify(data, null, 2);

  node.append(heading, code);
  return node;
}

function emptyState(text) {
  const node = document.createElement('article');
  node.className = 'event';
  node.textContent = text;
  return node;
}

function updateTotal() {
  const selected = sku.options[sku.selectedIndex];
  const price = Number(selected.dataset.price);
  const units = Number(cantidad.value || 1);
  total.value = (price * units).toFixed(2);
}
