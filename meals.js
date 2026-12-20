// Selected ingredients from the recipes, in grams. Pantry figures are illustrative.
const recipes = {
  soup: {chickpeas:450, carrots:180, paste:120, bread:150},
  stew: {cabbage:600, beans:420, paste:40, bread:100, fillet:550},
  chicken: {drumsticks:1000, potatoes:1000, tomatoes:250, cucumbers:400}
};
const pantry = {chickpeas:450, carrots:100, bread:150, fillet:550, potatoes:1000, cucumbers:400};
const ingredients = {
  chickpeas:['Сухий нут','Dried chickpeas'], carrots:['Морква','Carrots'],
  paste:['Томатна паста','Tomato paste'], bread:['Злаковий хліб','Multigrain bread'],
  cabbage:['Капуста','Cabbage'], beans:['Квасоля в томаті','Beans in tomato sauce'],
  fillet:['Куряче філе','Chicken breast'], drumsticks:['Курячі гомілки','Chicken drumsticks'],
  potatoes:['Картопля','Potatoes'], tomatoes:['Помідори','Tomatoes'], cucumbers:['Огірки','Cucumbers']
};
const dishes = document.querySelector('#dishes');
const useStock = document.querySelector('#use-stock');
const items = document.querySelector('#items');
function buildList() {
  const uk = document.documentElement.lang === 'uk';
  const label = (ukrainian, english) => uk ? ukrainian : english;
  const totals = {};
  for (const meal of dishes.querySelectorAll('input:checked')) {
    for (const [id, grams] of Object.entries(recipes[meal.value])) {
      totals[id] = (totals[id] || 0) + grams;
    }
  }
  const list = document.createElement('ul');
  const stocked = [];
  for (const [id, grams] of Object.entries(totals)) {
    const name = label(...ingredients[id]);
    const amount = grams - (useStock.checked ? pantry[id] || 0 : 0);
    if (amount <= 0) {
      stocked.push(name.toLowerCase());
      continue;
    }
    const row = document.createElement('li');
    const product = document.createElement('span');
    product.textContent = name;
    const used = grams - amount;
    if (used > 0) {
      const detail = document.createElement('small');
      detail.textContent = label(`Потрібно ${grams} г, удома ${used} г`, `${used} g of ${grams} g on hand`);
      product.append(detail);
    }
    const value = document.createElement('strong');
    value.textContent = amount + label(' г',' g');
    row.append(product, value);
    list.append(row);
  }
  const count = list.childElementCount;
  document.querySelector('#cart-count').textContent = '(' + count + ')';
  document.querySelector('#list-update').textContent = label('Кількість позицій у списку покупок — ', 'Items to buy: ') + count;
  if (!count) {
    items.textContent = label('Обери хоча б одну страву, щоб побачити список покупок.', 'Choose a meal to see its shopping list.');
    return;
  }
  items.replaceChildren(list);
  if (stocked.length) {
    const note = document.createElement('p');
    note.textContent = label('Вдома вже є ', 'Already in the pantry: ') + new Intl.ListFormat(uk ? 'uk' : 'en').format(stocked) + '.';
    items.append(note);
  }
}
dishes.addEventListener('change', buildList);
useStock.addEventListener('change', buildList);
buildList();

const night = document.querySelector('#night');
const today = document.querySelector('#today');
function showTheme() {
  const suffix = night.getAttribute('aria-pressed') === 'true' ? 'night' : 'day';
  today.src = 'assets/meal-planner-' + suffix + '.jpg';
  today.parentElement.href = today.src;
}
night.addEventListener('click', () => {
  night.setAttribute('aria-pressed', String(night.getAttribute('aria-pressed') !== 'true'));
  showTheme();
});
document.addEventListener('portfolio-language', () => { showTheme(); buildList(); });

const choices = document.querySelectorAll('.choices button');
const notes = document.querySelectorAll('.notes p');
const screens = document.querySelectorAll('.screens a');
choices.forEach((button, index) => button.addEventListener('click', () => {
  choices.forEach((option, i) => {
    option.setAttribute('aria-pressed', String(i === index));
    notes[i].hidden = screens[i].hidden = i !== index;
  });
}));

const zoom = document.querySelector('#zoom');
const enlarged = zoom.querySelector('img');
document.querySelectorAll('#today-link, .screens a').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !zoom.showModal) return;
    event.preventDefault();
    enlarged.src = link.href;
    enlarged.alt = link.querySelector('img').alt;
    zoom.setAttribute('aria-label', enlarged.alt);
    zoom.showModal();
    showZoom(true);
  });
});
zoom.addEventListener('click', event => { if (event.target === zoom) zoom.close(); });

const zoomFit = document.querySelector('#zoom-fit');
const zoomScroll = document.querySelector('.zoom-scroll');
function showZoom(large) {
  const uk = document.documentElement.lang === 'uk';
  zoomFit.textContent = large ? (uk ? 'Умістити' : 'Fit image') : (uk ? 'Збільшити' : 'Zoom in');
  zoomScroll.setAttribute('aria-label', uk ? 'Перегляд скриншота' : 'Screenshot viewer');
  zoomScroll.classList.toggle('large', large);
  zoomScroll.scrollTo(0, 0);
}
zoomFit.addEventListener('click', () => showZoom(!zoomScroll.classList.contains('large')));
document.querySelector('#open-screen').addEventListener('click', () => {
  document.querySelector('.screens a:not([hidden])').click();
});
