const bot = createBot();
const log = document.getElementById('log');
const options = document.getElementById('options');
const field = document.getElementById('text');

function add(text, who) {
  const el = document.createElement('div');
  el.className = 'msg ' + who;
  el.textContent = text; // textContent stops HTML injection
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
}

function show({ text, options: list }) {
  add(text, 'bot');
  options.replaceChildren(...list.map(label => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = () => submit(label);
    return button;
  }));
}

function submit(value) {
  if (!value.trim()) return;
  add(value, 'user');
  show(bot.send(value));
}

document.getElementById('form').onsubmit = (event) => {
  event.preventDefault();
  submit(field.value);
  field.value = '';
};

show(bot.greet());
