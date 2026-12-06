'use strict';

// Storage keys
const LIST_KEY = 'readingList.items';
const FILTER_KEY = 'readingList.filter';
const DRAFT_KEY = 'readingList.draft';

const STATUSES = ['toread', 'read'];
const FILTERS = ['all', 'toread', 'read'];
const STATUS_LABELS = { toread: 'К прочтению', read: 'Прочитано' };
const EMPTY_TEXT = {
  all: 'Список пуст. Добавьте первую запись.',
  toread: 'Нет записей «К прочтению».',
  read: 'Нет прочитанных записей.',
};

const form = document.getElementById('add-form');
const input = document.getElementById('title-input');
const formError = document.getElementById('form-error');
const listEl = document.getElementById('list');
const emptyEl = document.getElementById('empty');
const warningEl = document.getElementById('warning');
const filterButtons = document.querySelectorAll('.filter-btn');

let items = [];
let currentFilter = 'all';

function showWarning(text) {
  warningEl.textContent = text;
  warningEl.hidden = false;
}

// An item is valid when it has a non-empty string id, a non-empty title and a known status.
function isValidItem(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' && item.id.length > 0 &&
    typeof item.title === 'string' && item.title.trim().length > 0 &&
    STATUSES.includes(item.status)
  );
}

function loadItems() {
  let raw;
  try {
    raw = localStorage.getItem(LIST_KEY);
  } catch (err) {
    console.error('Не удалось прочитать localStorage:', err);
    showWarning('Хранилище недоступно. Работаем с пустым списком в памяти.');
    return [];
  }
  if (raw === null) return []; // nothing saved yet

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Сохранённые данные не являются массивом');
    if (!parsed.every(isValidItem)) throw new Error('У записей некорректные поля');
    const ids = new Set(parsed.map((i) => i.id));
    if (ids.size !== parsed.length) throw new Error('Повторяющиеся идентификаторы');
    return parsed;
  } catch (err) {
    console.warn('Повреждённый список в localStorage:', err.message);
    showWarning('Сохранённый список повреждён. Открыт пустой список.');
    return [];
  }
}

function loadFilter() {
  try {
    const saved = localStorage.getItem(FILTER_KEY);
    return FILTERS.includes(saved) ? saved : 'all';
  } catch (err) {
    console.error('Не удалось прочитать фильтр:', err);
    return 'all';
  }
}

function saveItems() {
  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(items));
  } catch (err) {
    console.error('Не удалось сохранить список:', err);
    showWarning('Не удалось сохранить список. Изменения останутся только до закрытия страницы.');
  }
}

function saveFilter() {
  try {
    localStorage.setItem(FILTER_KEY, currentFilter);
  } catch (err) {
    console.error('Не удалось сохранить фильтр:', err);
    showWarning('Не удалось сохранить выбранный фильтр.');
  }
}

function loadDraft() {
  try {
    return sessionStorage.getItem(DRAFT_KEY) ?? '';
  } catch (err) {
    console.error('Не удалось прочитать черновик:', err);
    return '';
  }
}

function saveDraft(value) {
  try {
    if (value === '') sessionStorage.removeItem(DRAFT_KEY);
    else sessionStorage.setItem(DRAFT_KEY, value);
  } catch (err) {
    console.error('Не удалось сохранить черновик:', err);
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch (err) {
    console.error('Не удалось удалить черновик:', err);
  }
}

function createId() {
  if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function createItemElement(item) {
  const li = document.createElement('li');
  li.className = 'item' + (item.status === 'read' ? ' read' : '');
  li.dataset.id = item.id;

  const title = document.createElement('span');
  title.className = 'title';
  title.textContent = item.title; // user text only via textContent

  const status = document.createElement('span');
  status.className = 'status';
  status.textContent = STATUS_LABELS[item.status];

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'toggle-btn';
  toggleBtn.textContent = item.status === 'read' ? 'Вернуть' : 'Прочитано';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Удалить';

  li.append(title, status, toggleBtn, deleteBtn);
  return li;
}

function render() {
  filterButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });

  const visible = currentFilter === 'all'
    ? items
    : items.filter((item) => item.status === currentFilter);

  listEl.replaceChildren(...visible.map(createItemElement));

  emptyEl.hidden = visible.length > 0;
  emptyEl.textContent = visible.length > 0 ? '' : EMPTY_TEXT[currentFilter];
}

function showFormError(text) {
  formError.textContent = text;
  formError.hidden = text === '';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (title === '') {
    showFormError('Введите название (пустой ввод не принимается).');
    return;
  }
  showFormError('');
  items.push({ id: createId(), title, status: 'toread' });
  saveItems();
  input.value = '';
  clearDraft();
  render();
});

input.addEventListener('input', () => {
  if (input.value.trim() !== '') showFormError('');
  saveDraft(input.value);
});

listEl.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.closest('.item').dataset.id;

  if (button.classList.contains('delete-btn')) {
    items = items.filter((item) => item.id !== id);
  } else if (button.classList.contains('toggle-btn')) {
    const item = items.find((i) => i.id === id);
    if (item) item.status = item.status === 'read' ? 'toread' : 'read';
  } else {
    return;
  }
  saveItems();
  render();
});

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    saveFilter();
    render();
  });
});

// Startup: restore list, filter and draft
items = loadItems();
currentFilter = loadFilter();
input.value = loadDraft();
render();
