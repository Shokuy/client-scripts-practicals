// Catalog data. Prices are in rubles.
export const products = [
  { id: 1, name: 'Ноутбук Air 13', category: 'Электроника', price: 89990 },
  { id: 2, name: 'Беспроводные наушники', category: 'Электроника', price: 7490 },
  { id: 3, name: 'Смартфон Nova', category: 'Электроника', price: 34990 },
  { id: 4, name: 'Рюкзак городской', category: 'Аксессуары', price: 3290 },
  { id: 5, name: 'Кожаный ремень', category: 'Аксессуары', price: 1890 },
  { id: 6, name: 'Кроссовки беговые', category: 'Одежда и обувь', price: 6990 },
  { id: 7, name: 'Худи оверсайз', category: 'Одежда и обувь', price: 4590 },
  { id: 8, name: 'Книга «Чистый код»', category: 'Книги', price: 1290 },
  { id: 9, name: 'Книга «JavaScript для начинающих»', category: 'Книги', price: 990 },
  { id: 10, name: 'Настольная лампа', category: 'Дом', price: 2490 },
];

export const ALL_CATEGORIES = 'all';

export function getCategories(list) {
  return [...new Set(list.map((p) => p.category))].sort((a, b) => a.localeCompare(b, 'ru'));
}
