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
document.addEventListener('portfolio-language', () => { showTheme(); });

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

// Everything in the weekly walkthrough stays in this tab. No API calls or storage.
(() => {
  const get = id => document.getElementById(id);
  const tr = (uk, en) => document.documentElement.lang === 'uk' ? uk : en;
  const money = value => value.toLocaleString(tr('uk-UA','en-US')) + ' ₴';
  const amount = (id, n) => n + ' ' + (id === 'egg' ? tr('шт.', 'pcs') : tr('г','g'));
  // Each ingredient quantity is for two people at one sitting.
  const meals = {
    curd:['Сир із бананом','Cottage cheese and banana',{curd:400,banana:200}],
    fruit:['Яблуко з йогуртом','Apple and yogurt',{apple:300,yogurt:300}],
    omelet:['Омлет з овочами','Vegetable omelette',{egg:4,tomato:200,veg:140}],
    scramble:['Скрембл із квасолею','Egg and bean scramble',{egg:4,beans:210,tomato:150}],
    beanToast:['Тости з квасолею','Bean toast',{bread:180,beans:210,tomato:150}],
    beanStew:['Капуста з квасолею','Cabbage and bean stew',{cabbage:300,beans:210,paste:20,bread:100}],
    fastSoup:['Суп із консервованим нутом','Quick chickpea soup',{tinPea:400,veg:200,paste:40,bread:80}],
    skillet:['Курка з овочами на пательні','Chicken stir-fry',{fillet:300,veg:350,bread:100}],
    chickenSalad:['Салат із куркою','Chicken salad',{fillet:300,tomato:250,cucumber:200}],
    fishSalad:['Салат із тунцем','Tuna salad',{tuna:160,tomato:200,cucumber:250,beans:160}],
    tofuSalad:['Салат із тофу','Tofu salad',{tofu:300,tomato:250,cucumber:200}],
    fishPasta:['Паста з тунцем','Tuna pasta',{pasta:220,tuna:160,tomato:200}],
    vegPasta:['Паста з томатами','Tomato pasta',{pasta:220,tomato:250,curd:100}],
    tray:['Запечена курка з овочами','Chicken tray bake',{fillet:350,potato:450,veg:250}],
    vegTray:['Картопля з тофу й овочами','Tofu and potato bake',{tofu:250,potato:450,veg:250}],
    fishBowl:['Кускус із тунцем','Tuna couscous',{couscous:150,tuna:160,cucumber:200}],
    cheeseWrap:['Лаваш із сиром','Cottage cheese wraps',{wrap:150,curd:250,cucumber:200}],
    oats:['Вівсянка з яблуком','Apple porridge',{oats:120,apple:300}],
    egg:['Тости з яйцем','Eggs on toast',{egg:4,bread:120,tomato:180}],
    yogurt:['Йогурт із бананом','Banana yogurt',{yogurt:400,banana:250,oats:60}],
    soup:['Томатний суп із нутом','Tomato chickpea soup',{pea:150,carrot:60,paste:40,bread:50}],
    stew:['Капуста з куркою та квасолею','Chicken and bean stew',{cabbage:300,beans:210,paste:20,bread:50,fillet:275}],
    pasta:['Спагеті з куркою','Chicken spaghetti',{pasta:250,fillet:250,cream:100}],
    rice:['Рис з овочами','Vegetable rice',{rice:160,veg:300,egg:2}],
    tuna:['Лаваш із тунцем','Tuna wraps',{wrap:150,tuna:160,cucumber:200,yogurt:40}],
    hummus:['Лаваш із хумусом','Hummus wraps',{wrap:150,hummus:200,cucumber:200}],
    salad:['Салат із квасолею','Bean salad',{beans:210,tomato:250,cucumber:200,bread:100}],
    toast:['Тости з томатами','Tomato toast',{bread:150,tomato:250,egg:2}],
    bowl:['Боул із рисом та нутом','Chickpea rice bowl',{rice:150,pea:120,veg:250}]
  };
  const days = [['Пн','Mon'],['Вт','Tue'],['Ср','Wed'],['Чт','Thu'],['Пт','Fri'],['Сб','Sat'],['Нд','Sun']];
  const headings = [['Сніданок','Breakfast'],['Обід','Lunch'],['Вечеря','Dinner']];
  const form = get('preferences');
  const selection = name => form.elements[name].value;
  const hasMeat = () => ['all','meat'].includes(selection('diet'));
  const hasFish = () => ['all','fish'].includes(selection('diet'));
  const quick = () => selection('time') === 'quick';
  function goalHelp() {
    return {
      regular:tr('Чергую крупи, овочі й різні джерела білка.','Mix grains, vegetables and different protein sources.'),
      light:tr('Покажу легші страви. Демо не розраховує особисту норму калорій чи фактичний дефіцит.','See lighter meal ideas. This demo does not calculate your individual calorie needs or deficit.'),
      protein:tr('Додам страви з кисломолочним сиром, яйцями та бобовими.','Include cottage cheese, eggs and legumes.')
    }[selection('goal')];
  }
  function preferences() {
    const food={
      all:tr('Їмо і мʼясо, і рибу.','We eat meat and fish.'),
      meat:tr('Їмо мʼясо, а рибу не любимо.','We eat meat but skip fish.'),
      fish:tr('Мʼяса не їмо, рибу любимо.','We eat fish but no meat.'),
      veg:tr('Без мʼяса й риби. Яйця і молочні продукти їмо.','No meat or fish. Eggs and dairy are fine.')
    }[selection('diet')];
    const goal={
      regular:tr('Хочемо різноманітне меню.','We like variety.'),
      light:tr('Хочемо легші страви з овочами.','We’d like lighter meals with vegetables.'),
      protein:tr('Хочемо більше білка.','We’d like more protein.')
    }[selection('goal')];
    const time=quick()?tr('На одну страву є 20 хвилин.','We have 20 minutes per dish.'):tr('Можемо готувати до години й залишати порції на завтра.','We can spend up to an hour cooking and save portions for tomorrow.');
    return [food, goal, time].join(' ');
  }
  function updateBrief() {
    const request=tr('Склади меню на тиждень для двох. ','Plan a week of meals for two. ')+preferences()+
      tr(' Покажи сніданки, обіди й вечері.',' Include breakfast, lunch and dinner.');
    get('request').textContent=get('prompt').textContent=request;
    get('goal-help').textContent=goalHelp();
    const art=get('brief-art');
    const photos=hasMeat() ? ['chickpea-tomato-soup','beans-cabbage','roast-drumsticks'] : ['chickpea-tomato-soup'];
    art.innerHTML=photos.map(file=>'<img src="assets/meal-'+file+'.jpg" alt="">').join('');
  }
  function friday() {
    if (get('swap').checked) return hasFish() ? 'hummus' : 'cheeseWrap';
    return hasFish()?'tuna':'hummus';
  }
  function week() {
    const fish=hasFish(), meat=hasMeat(), fast=quick();
    const light=selection('goal')==='light', protein=selection('goal')==='protein';
    const main=meat?(fast?'skillet':'stew'):(fast?'beanToast':'beanStew');
    const pasta=light?(meat?'chickenSalad':fish?'fishSalad':'tofuSalad') :
      meat?'pasta':fish?'fishPasta':'vegPasta';
    const weekend=meat?(fast?'skillet':'tray'):fish?'fishBowl':(fast?'tofuSalad':'vegTray');
    const lunch=fast?'fastSoup':'soup';
    const breakfast=light?'fruit':protein?'curd':'oats';
    const thursday=protein?'scramble':light?'salad':'rice';
    return [
      [breakfast,lunch,main],
      [light?'omelet':'egg',fast?'salad':main,pasta],
      ['yogurt',fast?'beanToast':pasta,fast?'rice':lunch],
      [protein?'curd':light?'omelet':'toast',fast?'tofuSalad':lunch,thursday],
      [breakfast,fast?'fastSoup':thursday,friday()],
      ['yogurt',protein?'scramble':light?'tofuSalad':'salad',weekend],
      [protein?'curd':'egg',fast?(fish?'fishSalad':'omelet'):weekend,fast?'vegPasta':'bowl']
    ];
  }

  // Mock shelf. Each offer is [pack size, sale price in UAH, optional regular price].
  const shelf = {
    coffee:['Кава в зернах','Coffee beans',[[250,239,299]]],
    mango:['Манго','Mango',[[400,89,119]]],
    chocolate:['Чорний шоколад','Dark chocolate',[[90,69]]],
    nuts:['Мигдаль','Almonds',[[150,105,140]]],
    olives:['Оливки','Olives',[[300,87]]],
    pesto:['Зелене песто','Green pesto',[[190,99,165]]],
    fillet:['Куряче філе','Chicken breast',[[500,119],[1000,215,249]]],
    yogurt:['Йогурт без цукру','Plain yogurt',[[300,44],[900,109,129]]],
    tuna:['Тунець у власному соку','Tuna in spring water',[[160,92]]],
    hummus:['Хумус класичний','Classic hummus',[[200,59]]],
    curd:['Сир кисломолочний','Cottage cheese',[[350,78]]],
    tofu:['Тофу','Tofu',[[300,89]]],
    tinPea:['Нут консервований','Canned chickpeas',[[400,49]]],
    couscous:['Кускус','Couscous',[[500,69]]],
    paste:['Томатна паста','Tomato paste',[[80,27],[200,45]]],
    beans:['Квасоля в томаті','Beans in tomato sauce',[[420,48]]],
    bread:['Хліб злаковий','Multigrain bread',[[400,42]]],
    oats:['Вівсяні пластівці','Rolled oats',[[500,42]]],
    apple:['Яблука','Apples',[[100,5]]],
    egg:['Яйця','Eggs',[[10,69]]],
    banana:['Банани','Bananas',[[100,8]]],
    tomato:['Помідори','Tomatoes',[[100,12]]],
    cucumber:['Огірки','Cucumbers',[[100,10]]],
    pea:['Сухий нут','Dried chickpeas',[[450,65]]],
    carrot:['Морква','Carrots',[[100,3]]],
    cabbage:['Капуста','Cabbage',[[100,3]]],
    pasta:['Спагеті','Spaghetti',[[500,54]]],
    cream:['Вершки','Cream',[[200,51]]],
    rice:['Рис','Rice',[[500,62]]],
    veg:['Овочева суміш','Mixed vegetables',[[400,69],[1000,145]]],
    wrap:['Лаваш','Flatbread',[[200,35]]],
    potato:['Картопля','Potatoes',[[100,4]]]
  };
  const weighted = new Set(['apple','banana','tomato','cucumber','carrot','cabbage','potato']);
  const pantry = {fillet:550, oats:500, pea:600, potato:1000, rice:500, carrot:100, bread:150, egg:2, cucumber:400};
  const product = id => tr(...shelf[id]);
  function basket() {
    const needs = {};
    for (const key of week().flat()) {
      for (const [id, n] of Object.entries(meals[key][2])) needs[id] = (needs[id] || 0) + n;
    }
    for (const id of selected()) {
      const [size,,regular] = shelf[id][2][0];
      if (regular) needs[id] = size;
    }
    const lines = [], covered = [];
    for (const id of Object.keys(shelf)) {
      if (!needs[id]) continue;
      const have = get('stock').checked ? pantry[id] || 0 : 0;
      const missing = needs[id] - have;
      if (missing <= 0) { covered.push(id); continue; }
      // Choose the cheapest sufficient combination, including mixed packs.
      const offers = shelf[id][2];
      const packs = [];
      function visit(i, remaining, price, saving) {
        if (remaining <= 0) {
          if (!best || price < best.price || (price === best.price && remaining > best.remaining)) {
            best = {price, saving, remaining, packs:packs.slice()};
          }
          return;
        }
        if (i === offers.length) return;
        const [size, unit, normal=unit] = offers[i];
        for (let n=Math.ceil(remaining/size); n>=0; n--) {
          if (n) packs.push([size,n,unit]);
          visit(i+1,remaining-size*n,price+n*unit,saving+n*(normal-unit));
          if (n) packs.pop();
        }
      }
      let best;
      visit(0, missing, 0, 0);
      lines.push({id, need:needs[id], have, missing, ...best});
    }
    return {lines, covered, total:lines.reduce((sum,item)=>sum+item.price,0),
      saving:lines.reduce((sum,item)=>sum+item.saving,0)};
  }
  function packText(line) {
    return line.packs.map(([size,n,unit]) => weighted.has(line.id)
      ? amount(line.id,size*n)+' · '+money(unit*10)+tr('/кг','/kg')
      : (n>1 ? n+' × ' : '') + amount(line.id,size)).join(' + ');
  }
  function trace(data) {
    const dinner=tr(...meals[week()[1][2]]);
    const remaining=names(data.covered);
    return [
      [tr('Звіряю ваші вподобання','Checking preferences'),preferences()],
      [tr('Планую сніданки, обіди й вечері','Planning seven days'),quick()?
        tr('Беру консервований нут, щоб не замочувати його звечора. У вівторок на вечерю — ','I’ll use canned chickpeas to avoid overnight soaking. Tuesday dinner is ')+dinner.toLowerCase()+'.':
        tr('У вівторок на вечерю — ','Tuesday dinner is ')+dinner.toLowerCase()+tr('. Готуємо чотири порції, дві залишаємо на обід у середу.','. Cook four portions and save two for Wednesday lunch.')],
      [tr('Перевіряю запаси','Checking the pantry'),get('stock').checked?
        tr('Удома вже є ','We already have enough ')+remaining+'.':
        tr('Рахую всі основні продукти без домашніх запасів.','Planning to buy all key ingredients without pantry stock.')],
      [tr('Порівнюю пропозиції «Сільпо»','Comparing Silpo offers'),offerText(data)],
      [selected().length ? tr('Шукаю акції на улюблені продукти','Checking your favourites for deals') : tr('Звіряю список із меню','Checking the shopping list'),dealsText(data)],
      [tr('Збираю кошик','Building the cart'),tr('За списком виходить ','The grocery total is ')+money(data.total)+tr('. Перед замовленням перевірте кошик у «Сільпо».','. Review the cart in Silpo before placing your order.')]
    ];
  }
  function offerText(data) {
    const yogurt=data.lines.find(line=>line.id==='yogurt');
    const smallCost=Math.ceil(yogurt.need/300)*44;
    return tr('На тиждень треба '+yogurt.need+' г йогурту. Беру ','You need '+yogurt.need+' g of yogurt. I chose ')+packText(yogurt)+
      tr(' за ',' for ')+money(yogurt.price)+tr('. Лише маленькими упаковками по 300 г вийшло б ','. Buying only 300 g tubs would cost ')+money(smallCost)+'.';
  }
  const icons = {
    pesto:'🌿', mango:'🥭', coffee:'☕', chocolate:'🍫', nuts:'🌰', olives:'🫒',
    fillet:'🍗', yogurt:'🥛', tuna:'🐟', hummus:'🥣', curd:'🥣', tofu:'◻️',
    tinPea:'🥫', couscous:'🌾', paste:'🥫', beans:'🫘', bread:'🍞', oats:'🌾',
    apple:'🍎', egg:'🥚', banana:'🍌', tomato:'🍅', cucumber:'🥒', pea:'🫘',
    carrot:'🥕', cabbage:'🥬', pasta:'🍝', cream:'🥛', rice:'🍚', veg:'🥦',
    wrap:'🫓', potato:'🥔'
  };
  const favourites = ['pesto','mango','coffee','chocolate','nuts','olives'];
  const selected = () => favourites.filter(id=>get(id).checked);
  const listOf = values => new Intl.ListFormat(tr('uk','en')).format(values);
  const names = ids => listOf(ids.map(id=>product(id).toLowerCase()));
  const icon = id => '<span class="food-icon" aria-hidden="true">'+icons[id]+'</span>';
  get('favorites').innerHTML=favourites.map(id=>
    '<label><input type="checkbox" id="'+id+'" value="'+id+'"'+(id==='pesto'?' checked':'')+'>'+
    icon(id)+'<span id="name-'+id+'"></span></label>').join('');

  function dealsText(data) {
    const picks=selected();
    if (!picks.length) return tr('У кошику лише продукти для меню.','Only ingredients for the menu are in the cart.');
    const found=picks.filter(id=>data.lines.some(line=>line.id===id));
    const missed=picks.filter(id=>!found.includes(id));
    return [
      found.length ? tr('У кошику зі знижкою — ','Adding on sale — ')+names(found)+'.' : '',
      missed.length ? tr('Сьогодні без знижки, тому поза кошиком — ','Skipping ')+names(missed)+tr('.',' at full price today.') : ''
    ].join(' ').trim();
  }
  function renderPicks() {
    for(const id of favourites) get('name-'+id).textContent=product(id);
    const n=selected().length;
    get('deal-note').textContent=n ? tr('Вибрано '+n+' із 6','Selected '+n+' of 6')
      : tr('Купуємо тільки за меню.','Just the ingredients on the menu.');
    get('search').textContent=n ? tr('Знайти акції й зібрати кошик','Find deals and fill the cart')
      : tr('Зібрати кошик','Fill the cart');
  }
  function renderPlan() {
    get('chosen').textContent=tr('7 днів на двох','7 days for two')+' · '+
      Array.from(form.querySelectorAll('input:checked'),input=>input.nextElementSibling.textContent).join(' · ');
    get('swap-label').textContent=hasFish()
      ? tr('У пʼятницю замінити тунець у лаваші на хумус','Swap tuna for hummus in Friday’s wraps')
      : tr('У пʼятницю замінити хумус у лаваші на кисломолочний сир','Swap hummus for cottage cheese in Friday’s wraps');
    get('schedule').innerHTML='<caption class="sronly">'+tr('План харчування на 7 днів','Seven-day meal plan')+
      '</caption><thead><tr><th scope="col">'+tr('День','Day')+'</th>'+
      headings.map(h=>'<th scope="col">'+tr(...h)+'</th>').join('')+'</tr></thead><tbody>'+
      week().map((row,i)=>'<tr><th scope="row">'+tr(...days[i])+'</th>'+
        row.map((key,j)=>'<td data-label="'+tr(...headings[j])+'"'+(i===4&&j===2?' class="swappable"':'')+'>'+
          tr(...meals[key])+'</td>').join('')+'</tr>').join('')+'</tbody>';
    renderPicks();
  }
  function shoppingPrompt() {
    const picks=selected();
    return (get('stock').checked ? tr('Звір меню з тим, що є вдома. ','Check the pantry first. ') : '')+
      tr('Збери кошик у «Сільпо».','Fill the Silpo cart.')+
      (picks.length ? tr(' Улюблені продукти беру тільки зі знижкою — ',' If on sale, also add ')+names(picks)+'.':'');
  }
  function lineHTML(line) {
    const {id,need,have,price,saving} = line;
    const stockNote = have ? '<small>'+tr('Удома '+amount(id,have)+' із '+amount(id,need),'At home: '+amount(id,have)+' of '+amount(id,need))+'</small>' : '';
    return '<li>'+icon(id)+'<span>'+product(id)+'<small>'+packText(line)+'</small>'+stockNote+'</span><strong>'+
      (saving?'<del>'+money(price+saving)+'</del> ':'')+money(price)+'</strong></li>';
  }
  function renderCart() {
    const data=basket(), {lines,covered,total,saving}=data;
    const log=trace(data);
    const stockText = covered.length ? tr('Удома вже є ','Already at home: ')+names(covered)+'.'
      : tr('Рахую кошик без домашніх запасів.','The cart includes all ingredients regardless of pantry stock.');
    get('explain').innerHTML='<p>'+stockText+'</p><p>'+offerText(data)+'</p><p>'+dealsText(data)+'</p>'+
      (approved?'':'<p class="next-order">'+tr('Тепер ваша черга. Перевірте товари й натисніть «Замовити» в демоверсії кошика.','Your turn. Review the items and tap “Place order” in the demo cart.')+'</p>');
    get('history').innerHTML=log.map(([label,copy])=>'<li><strong>'+label+'</strong> '+copy+'</li>').join('');
    get('count').textContent=tr('Товарів у кошику — ','Items in cart — ')+lines.length;
    get('receipt').innerHTML=lines.map(lineHTML).join('');
    get('totals').innerHTML='<p>'+tr('Знижка','Discount')+'<span>−'+money(saving)+'</span></p><p><strong>'+tr('Разом','Total')+'</strong><strong>'+money(total)+'</strong></p>';
    renderApproval();
  }
  function renderApproval() {
    get('verdict').textContent=approved ? tr('Демо завершено','Demo complete') :
      tr('Кошик готовий. Перевірите?','Your cart is ready to review');
    get('approve').disabled=approved;
    get('approve').textContent=approved?tr('Готово ✓','Done ✓'):tr('Замовити','Place order');
    get('handoff').textContent=approved?tr('Демо завершено. Замовлення не надіслано, гроші не списано.','Demo complete. No order was sent and no payment was taken.'):
      tr('Демо без оплати й доставки','Demo only · No payment or delivery');
  }

  // Pause after the menu so visitors can adjust it before the shopping phase.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let view, step, timer, approved=false;
  const shopping=()=>step>=2;
  function renderRun() {
    const data=basket(), log=trace(data);
    get('prompt').textContent=shopping()?shoppingPrompt():get('request').textContent;
    get('log').innerHTML=log.map(([title],i)=>
      '<li class="'+(i<step?'done':i===step?'active':'')+'"><span aria-hidden="true">'+(i<step?'✓':i+1)+'</span>'+title+'</li>').join('');
    let visual;
    if(!shopping()) visual='<div class="dish-strip" aria-hidden="true">'+get('brief-art').innerHTML+'</div>';
    else {
      const yogurt=data.lines.find(line=>line.id==='yogurt');
      const deals=data.lines.filter(line=>favourites.includes(line.id));
      const finding=[
        [tr('Запаси вдома','In the pantry'),data.covered.length ? listOf(data.covered.slice(0,3).map(product)) : tr('Без запасів','No stock used')],
        [product('yogurt')+' · '+packText(yogurt),money(yogurt.price)],
        [tr('Улюблені продукти зі знижкою','Favourites on sale'),deals.length ? deals.map(line=>icons[line.id]+' '+money(line.price)).join(' · ') : tr('Без додаткових покупок','No extras')],
        [tr('Кошик у «Сільпо»','Silpo cart'),money(data.total)]
      ][step-2];
      visual='<div class="finding">'+finding[0]+'<strong>'+finding[1]+'</strong></div>';
    }
    get('preview').innerHTML=visual+'<p>'+log[step][1]+'</p>';
    get('week-status').textContent=log[step].join('. ');
  }
  function render() {
    updateBrief();
    const titles={
      preferences:tr('Меню на тиждень для двох','A week of meals for two'),
      run:shopping()?tr('Збираю кошик у «Сільпо»','Filling the Silpo cart'):tr('Складаю меню на тиждень','Planning your week'),
      result:tr('Ваше меню на тиждень','Your weekly menu'),
      checkout:tr('Покупки на тиждень','Groceries for the week')
    };
    get('menu-title').textContent=titles[view];
    if(view==='run') renderRun();
    if(view==='result') renderPlan();
    if(view==='checkout') renderCart();
  }
  function show(name) {
    clearTimeout(timer);
    view=name;
    for(const id of ['preferences','run','result','checkout']) get(id).hidden=name!==id;
    get('menu').hidden=false;
    get('change').hidden=name==='preferences';
    get('skip-run').hidden=name!=='run';
    render();
    get('menu-title').focus({preventScroll:true});
    get('menu').scrollIntoView({block:'start'});
    if(name!=='run') get('week-status').textContent=get('menu-title').textContent;
  }
  function finish() {
    if(shopping()) {
      get('trace').open=false;
      show('checkout');
      get('receipt').scrollTop=0;
    } else show('result');
  }
  function advance() {
    if(step===1 || step===5) return finish();
    step++;
    renderRun();
    timer=setTimeout(advance,1700);
  }
  function start(first) {
    approved=false;
    step=first;
    if(reduced.matches) return finish();
    show('run');
    timer=setTimeout(advance,1550);
  }
  function configure() {show('preferences');}
  document.querySelectorAll('a[href="#menu"]').forEach(anchor=>anchor.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(location.hash!=='#menu') history.pushState(null,'','#menu');
    configure();
  }));
  form.addEventListener('change',updateBrief);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    get('swap').checked=false;
    start(0);
  });
  get('skip-run').addEventListener('click',finish);
  get('change').addEventListener('click',configure);
  get('swap').addEventListener('change',()=>{
    renderPlan();
    get('week-status').textContent=tr('Вечеря в пʼятницю — ','Friday dinner — ')+tr(...meals[friday()]);
  });
  get('favorites').addEventListener('change',renderPicks);
  get('jump-deals').addEventListener('click',()=>{
    get('deals-title').focus({preventScroll:true});
    get('deals').scrollIntoView({block:'start'});
  });
  get('search').addEventListener('click',()=>start(2));
  get('back-plan').addEventListener('click',()=>show('result'));
  get('approve').addEventListener('click',()=>{
    approved=true;
    renderApproval();
    get('week-status').textContent=get('handoff').textContent;
    get('explain').querySelector('.next-order')?.remove();
  });
  document.addEventListener('portfolio-language',()=>{if(view)render();});
  window.addEventListener('hashchange',()=>{if(location.hash==='#menu' && get('menu').hidden)configure();});
  if(location.hash==='#menu') configure();
})();
