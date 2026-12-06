import { products, getCategories, ALL_CATEGORIES } from './data.js';
import { renderCatalog, renderCategoryOptions } from './ui.js';

const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const sortSelect = document.getElementById('sort');
const catalogEl = document.getElementById('catalog');
const emptyEl = document.getElementById('empty');
const countEl = document.getElementById('count');

// Search, filter and sort are applied together on every change.
function getVisibleProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categorySelect.value;
  const sort = sortSelect.value;

  let result = products.filter((p) => {
    const matchesName = p.name.toLowerCase().includes(query);
    const matchesCategory = category === ALL_CATEGORIES || p.category === category;
    return matchesName && matchesCategory;
  });

  if (sort === 'asc') result = [...result].sort((a, b) => a.price - b.price);
  if (sort === 'desc') result = [...result].sort((a, b) => b.price - a.price);
  return result;
}

function update() {
  renderCatalog(catalogEl, emptyEl, countEl, getVisibleProducts());
}

renderCategoryOptions(categorySelect, getCategories(products), ALL_CATEGORIES);
searchInput.addEventListener('input', update);
categorySelect.addEventListener('change', update);
sortSelect.addEventListener('change', update);
update();
