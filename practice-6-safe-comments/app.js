'use strict';

const LIMITS = {
  name: { min: 2, max: 30 },
  text: { min: 1, max: 200 },
};

const form = document.getElementById('comment-form');
const nameInput = document.getElementById('name');
const textInput = document.getElementById('text');
const errorEl = document.getElementById('form-error');
const listEl = document.getElementById('comment-list');
const counterEl = document.getElementById('counter');
const emptyEl = document.getElementById('empty');
const lengthEl = document.getElementById('text-length');

let comments = [];
let nextId = 1;

const timeFormat = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

// Returns error messages per field; an empty object means the input is valid.
function validate(name, text) {
  const errors = {};
  if (name.length === 0) errors.name = 'Введите имя.';
  else if (name.length < LIMITS.name.min || name.length > LIMITS.name.max) {
    errors.name = `Имя должно быть от ${LIMITS.name.min} до ${LIMITS.name.max} символов (сейчас ${name.length}).`;
  }
  if (text.length === 0) errors.text = 'Комментарий не может быть пустым или состоять только из пробелов.';
  else if (text.length > LIMITS.text.max) {
    errors.text = `Комментарий должен быть не длиннее ${LIMITS.text.max} символов (сейчас ${text.length}).`;
  }
  return errors;
}

function showErrors(errors) {
  errorEl.textContent = Object.values(errors).join(' ');
  nameInput.classList.toggle('invalid', Boolean(errors.name));
  textInput.classList.toggle('invalid', Boolean(errors.text));
}

// Builds a comment element. User strings go in only through textContent.
function createCommentElement(comment, index) {
  const li = document.createElement('li');
  li.className = 'comment';
  li.dataset.id = String(comment.id);

  const head = document.createElement('div');
  head.className = 'comment-head';

  const number = document.createElement('span');
  number.className = 'comment-number';
  number.textContent = `#${index + 1}`;

  const author = document.createElement('span');
  author.className = 'comment-author';
  author.textContent = comment.name;

  const time = document.createElement('time');
  time.className = 'comment-time';
  time.dateTime = comment.createdAt.toISOString();
  time.textContent = timeFormat.format(comment.createdAt);

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Удалить';
  deleteBtn.setAttribute('aria-label', 'Удалить комментарий');

  const text = document.createElement('p');
  text.className = 'comment-text';
  text.textContent = comment.text;

  head.append(number, author, time, deleteBtn);
  li.append(head, text);
  return li;
}

function render() {
  listEl.replaceChildren(...comments.map(createCommentElement));
  counterEl.textContent = String(comments.length);
  emptyEl.hidden = comments.length > 0;
}

function updateLengthHint() {
  const length = textInput.value.trim().length;
  lengthEl.textContent = `${length} / ${LIMITS.text.max}`;
  lengthEl.classList.toggle('over', length > LIMITS.text.max);
}

form.addEventListener('submit', (event) => {
  event.preventDefault(); // no page reload

  const name = nameInput.value.trim();
  const text = textInput.value.trim();
  const errors = validate(name, text);

  if (Object.keys(errors).length > 0) {
    console.warn('Валидация не пройдена:', errors);
    showErrors(errors);
    return;
  }

  const comment = { id: nextId++, name, text, createdAt: new Date() };
  comments.push(comment);
  console.log('Добавлен комментарий:', comment);

  form.reset();
  showErrors({});
  updateLengthHint();
  render();
  nameInput.focus();
});

listEl.addEventListener('click', (event) => {
  const button = event.target.closest('.delete-btn');
  if (!button) return;
  const id = Number(button.closest('.comment').dataset.id);
  comments = comments.filter((c) => c.id !== id);
  console.log('Удалён комментарий id =', id);
  render();
});

textInput.addEventListener('input', updateLengthHint);

render();
