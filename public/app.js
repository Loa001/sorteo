const app = document.getElementById('app');

// ---------- utilidades ----------
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') el.className = value;
    else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value);
  }
  for (const child of children.flat()) el.append(child);
  return el;
}

async function api(path, options) {
  const res = await fetch(path, {
    ...options,
    headers: { 'content-type': 'application/json' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Algo salió mal.');
  return data;
}

function render(...nodes) {
  app.replaceChildren(...nodes);
  window.scrollTo({ top: 0 });
}

// ---------- vista: crear juego ----------
function createView() {
  const nameInput = h('input', { type: 'text', maxlength: '40', placeholder: 'Navidad en familia 2026' });
  const list = h('div');
  const error = h('div', { class: 'error', hidden: '' });
  const submit = h('button', { class: 'btn block', type: 'submit' }, '🎁 Hacer el sorteo');

  const addPerson = (value = '') => {
    const input = h('input', { type: 'text', maxlength: '40', placeholder: 'Nombre', value });
    const row = h('div', { class: 'person' }, input, h('button', {
      class: 'icon-btn', type: 'button', title: 'Quitar', 'aria-label': 'Quitar',
      onclick: () => row.remove(),
    }, '✕'));
    list.append(row);
    return input;
  };
  ['', '', ''].forEach(() => addPerson());

  const form = h('form', { class: 'card' },
    h('h2', {}, 'Nuevo sorteo'),
    h('p', { class: 'hint' }, 'Escribe a todos los que participan, incluyéndote. Usen nombres distintos (ej. "Ana R." y "Ana M.").'),
    h('label', {}, 'Nombre del intercambio'), nameInput,
    h('label', {}, 'Participantes'), list,
    h('button', { class: 'btn ghost small', type: 'button', onclick: () => addPerson().focus() }, '＋ Agregar persona'),
    error, submit,
  );

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;
    try {
      const participants = [...list.querySelectorAll('input')].map((i) => i.value).filter((v) => v.trim());
      const game = await api('/api/games', { method: 'POST', body: JSON.stringify({ name: nameInput.value, participants }) });
      history.pushState({}, '', `/admin/${game.adminToken}`);
      adminView(game, true);
    } catch (e) {
      error.textContent = e.message;
      error.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });

  render(form);
}

// ---------- vista: organizador ----------
function adminView(game, fresh = false) {
  const linkFor = (p) => `${location.origin}/g/${p.token}`;
  const messageFor = (p) =>
    `🎄 ¡Hola ${p.name}! Ya se hizo el sorteo del amigo secreto "${game.name}". ` +
    `Abre tu enlace personal para ver a quién le regalas (no se lo enseñes a nadie 🤫): ${linkFor(p)}`;

  const items = game.participants.map((p) => {
    const copy = h('button', { class: 'btn small', type: 'button' }, 'Copiar');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(messageFor(p));
        copy.textContent = '¡Copiado!';
      } catch {
        window.prompt('Copia el mensaje:', messageFor(p));
      }
      setTimeout(() => (copy.textContent = 'Copiar'), 1800);
    });
    const whatsapp = h('a', {
      class: 'btn green small', target: '_blank', rel: 'noopener',
      href: `https://wa.me/?text=${encodeURIComponent(messageFor(p))}`,
    }, 'WhatsApp');
    return h('div', { class: 'item' },
      h('div', {},
        h('div', { class: 'who' }, p.name),
        h('div', { class: `state${p.revealed ? ' done' : ''}` }, p.revealed ? '🎁 Ya vio a su amigo' : '⏳ Aún no abre su enlace'),
      ),
      h('div', { class: 'actions' }, copy, whatsapp),
    );
  });

  const refresh = h('button', { class: 'btn ghost small', type: 'button' }, '↻ Actualizar');
  refresh.addEventListener('click', async () => {
    const token = location.pathname.split('/').pop();
    try { adminView(await api(`/api/admin/${token}`)); } catch (e) { alert(e.message); }
  });

  render(
    h('section', { class: 'card' },
      h('h2', {}, game.name),
      fresh ? h('div', { class: 'notice' },
        '✅ ¡Sorteo hecho! Mándale a cada persona SOLO su enlace. ',
        h('strong', {}, 'Guarda esta página'), ' (está en tu navegador) para ver quién ya abrió el suyo. ',
        'No abras los enlaces de los demás: ahí aparece su amigo secreto.') : '',
      h('p', { class: 'hint' }, 'Aquí no se muestra a quién le toca a quién. Eso solo lo ve cada persona en su enlace.'),
      ...items,
      h('div', { style: 'margin-top:14px' }, refresh),
    ),
    h('a', { class: 'btn ghost', href: '/', style: 'color:#fff;border-color:#fff;background:transparent' }, 'Hacer otro sorteo'),
  );
}

// ---------- vista: participante ----------
function revealView(token) {
  const gift = h('button', { class: 'gift', type: 'button', 'aria-label': 'Abrir mi regalo' }, '🎁');
  const card = h('section', { class: 'card reveal' },
    h('h2', {}, 'Tu amigo secreto'),
    gift,
    h('div', { class: 'tap' }, 'Toca el regalo para descubrirlo'),
  );
  const error = h('div', { class: 'error', hidden: '' });
  card.append(error);

  gift.addEventListener('click', async () => {
    try {
      const data = await api(`/api/reveal/${token}`, { method: 'POST', body: '{}' });
      showResult(card, data);
      confetti();
    } catch (e) {
      error.textContent = e.message;
      error.hidden = false;
    }
  });
  render(card);
}

function showResult(card, data) {
  const hide = h('button', { class: 'btn ghost small', type: 'button', style: 'margin-top:12px' }, 'Ocultar');
  hide.addEventListener('click', () => revealView(location.pathname.split('/').pop()));
  card.replaceChildren(
    h('div', { class: 'hello' }, `Hola, ${data.giver} 👋`),
    h('div', { class: 'tap' }, `En "${data.gameName}" le regalas a:`),
    h('div', { class: 'target' }, data.receiver),
    h('div', { class: 'secret' }, '🤫 Es un secreto, no se lo digas a nadie.'),
    hide,
  );
}

// ---------- nieve y confeti ----------
const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');
let flakes = [];
let confettiBits = [];

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const count = Math.min(120, Math.floor(innerWidth / 8));
  flakes = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: 1 + Math.random() * 3, v: 0.4 + Math.random() * 1.1, d: Math.random() * Math.PI * 2,
  }));
}
addEventListener('resize', resize);
resize();

function confetti() {
  const colors = ['#f4c542', '#c0392b', '#ffffff', '#4dff91', '#5db7ff'];
  confettiBits = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2, y: innerHeight / 2.4,
    vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 11 - 2,
    s: 4 + Math.random() * 5, c: colors[Math.floor(Math.random() * colors.length)], life: 120,
  }));
}

function frame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const f of flakes) {
    f.y += f.v; f.d += 0.01; f.x += Math.sin(f.d) * 0.5;
    if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of confettiBits) {
    b.x += b.vx; b.y += b.vy; b.vy += 0.3; b.life--;
    ctx.fillStyle = b.c; ctx.fillRect(b.x, b.y, b.s, b.s);
  }
  confettiBits = confettiBits.filter((b) => b.life > 0);
  requestAnimationFrame(frame);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) frame();

// ---------- enrutador ----------
async function route() {
  const [, section, token] = location.pathname.split('/');
  try {
    if (section === 'g' && token) return revealView(token);
    if (section === 'admin' && token) return adminView(await api(`/api/admin/${token}`));
  } catch (e) {
    return render(h('section', { class: 'card' }, h('h2', {}, 'Ups'), h('div', { class: 'error' }, e.message),
      h('a', { class: 'btn', href: '/', style: 'margin-top:14px' }, 'Ir al inicio')));
  }
  createView();
}
addEventListener('popstate', route);
route();
