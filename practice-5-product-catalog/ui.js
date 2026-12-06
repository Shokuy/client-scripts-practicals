const priceFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

function createCard(product) {
  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h2');
  title.className = 'card-title';
  title.textContent = product.name;

  const category = document.createElement('span');
  category.className = 'card-category';
  category.textContent = product.category;

  const price = document.createElement('p');
  price.className = 'card-price';
  price.textContent = priceFormat.format(product.price);

  card.append(title, category, price);
  return card;
}

export function renderCatalog(container, emptyEl, countEl, list) {
  container.replaceChildren(...list.map(createCard));
  emptyEl.hidden = list.length > 0;
  countEl.textContent = `Найдено товаров: ${list.length}`;
}

export function renderCategoryOptions(select, categories, allValue) {
  const allOption = new Option('Все', allValue);
  const options = categories.map((c) => new Option(c, c));
  select.replaceChildren(allOption, ...options);
}
