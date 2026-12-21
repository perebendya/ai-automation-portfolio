const night = document.querySelector('#night');
const today = document.querySelector('#today');
function showTheme() {
  const suffix = night.getAttribute('aria-pressed') === 'true' ? 'night' : 'day';
  today.src = 'assets/meal-planner-' + suffix + '.jpg?v=full';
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
    showZoom(false);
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
  // Three 3x3 photo sheets. Coordinates follow the recipe IDs used by week().
  const sheets=[
    ['fishPasta','fishSalad','fishBowl',null,null,null,'vegPasta','tofuSalad','vegTray'],
    ['oats','curd','fruit','egg','scramble','omelet','skillet','chickenSalad','tray'],
    ['yogurt','toast','beanToast','salad','bowl','rice','beanStew','fastSoup','stew']
  ];
  function dishPhoto(key) {
    const wrap = ['tuna', 'hummus', 'cheeseWrap'].indexOf(key);
    if (wrap !== -1) {
      return '<span class="food-photo" aria-hidden="true" style="background-image:url(assets/meal-lavash.webp);'+
        'background-size:153% 306%;background-position:50% '+(wrap * 50)+'%"></span>';
    }
    const sheet=sheets.findIndex(row=>row.includes(key));
    if(sheet<0) {
      const file=key==='pasta'?'chicken-spaghetti':'chickpea-tomato-soup';
      return '<img src="assets/meal-'+file+'.jpg?v=2" alt="">';
    }
    const index=sheets[sheet].indexOf(key);
    return '<span class="food-photo" aria-hidden="true" style="background-image:url(assets/meal-dishes-'+
      (sheet+1)+'.webp);background-position:'+(index%3*50)+'% '+(Math.floor(index/3)*50)+'%"></span>';
  }
  function previewPhotos() {
    const plan=week();
    const [breakfast,lunch,main]=plan[0];
    const dinner=plan[1][2],weekend=plan[5][2];
    const goal=selection('goal');
    const fish=quick()?plan[6][1]:weekend;
    const picks={
      all:[goal==='light'?dinner:main,plan[4][2],quick()&&goal==='light'?plan[1][0]:breakfast],
      meat:[goal==='light'?dinner:main,breakfast,quick()?lunch:weekend],
      fish:[goal==='protein'?fish:dinner,breakfast,quick()?plan[4][2]:fish],
      veg:[goal==='protein'?plan[3][2]:dinner,breakfast,weekend]
    }[selection('diet')];
    const keys=[...new Set([...picks,main,lunch,...plan.flat()])].slice(0,3);
    return keys.map(key=>'<figure data-dish="'+key+'"><div>'+dishPhoto(key)+
      '</div><figcaption>'+tr(...meals[key])+'</figcaption></figure>').join('');
  }
  function updateBrief() {
    const request=tr('Склади меню на тиждень для двох. ','Plan a week of meals for two. ')+preferences()+
      tr(' Покажи сніданки, обіди й вечері.',' Include breakfast, lunch and dinner.');
    get('request').textContent=get('prompt').textContent=request;
    get('goal-help').textContent=goalHelp();
    get('brief-art').innerHTML=previewPhotos();
  }
  let editedWeek=null;
  const undoStack=[];
  const week=()=>editedWeek || initialWeek();
  function initialWeek() {
    const fish=hasFish(), meat=hasMeat(), fast=quick();
    const light=selection('goal')==='light', protein=selection('goal')==='protein';
    const main=meat?(fast?'skillet':'stew'):(fast?'beanToast':'beanStew');
    const pasta=light?(meat?'chickenSalad':fish?'fishSalad':'tofuSalad') :
      meat?(fast?'chickenSalad':'pasta'):fish?'fishPasta':'vegPasta';
    const weekend=meat?(fast?'skillet':'tray'):fish?'fishBowl':(fast?'tofuSalad':'vegTray');
    const lunch=fast?'fastSoup':'soup';
    const breakfast=light?'fruit':protein?'curd':'oats';
    const thursday=protein?'scramble':light?'salad':'rice';
    return [
      [breakfast,lunch,main],
      [light?'omelet':'egg',fast?'salad':main,pasta],
      ['yogurt',fast?'beanToast':pasta,fast?'rice':lunch],
      [protein?'curd':light?'omelet':'toast',fast?'tofuSalad':lunch,thursday],
      [breakfast,fast?'fastSoup':thursday,fish?'tuna':'hummus'],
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
    const plan=week();
    const dinner=tr(...meals[plan[1][2]]);
    const paired=!quick() && plan[1][2]===plan[2][1];
    const remaining=names(data.covered);
    return [
      [tr('Звіряю ваші вподобання','Checking preferences'),preferences()],
      [tr('Планую сніданки, обіди й вечері','Planning seven days'),
        tr('У вівторок на вечерю — ','Tuesday dinner is ')+dinner.toLowerCase()+'.'+
        (paired ? tr(' Готуємо чотири порції, дві залишаємо на обід у середу.',' Cook four portions and save two for Wednesday lunch.') :
          tr(' У середу на обід — ',' Wednesday lunch is ')+tr(...meals[plan[2][1]]).toLowerCase()+'.')],
      [tr('Перевіряю запаси','Checking the pantry'),get('stock').checked ?
        (remaining ? tr('Удома вже є ','We already have enough ')+remaining+'.' :
          tr('Кожен продукт зі списку потрібно докупити.','Every item on the list needs topping up.')) :
        tr('Рахую всі основні продукти без домашніх запасів.','Planning to buy all key ingredients without pantry stock.')],
      [tr('Порівнюю пропозиції «Сільпо»','Comparing Silpo offers'),offerText(data)],
      [selected().length ? tr('Шукаю акції на улюблені продукти','Checking your favourites for deals') : tr('Звіряю список із меню','Checking the shopping list'),dealsText(data)],
      [tr('Збираю кошик','Building the cart'),tr('За списком виходить ','The grocery total is ')+money(data.total)+tr('. Перед замовленням перевірте кошик у «Сільпо».','. Review the cart in Silpo before placing your order.')]
    ];
  }
  function sampleLine(data) {
    return data.lines.find(line=>line.id==='yogurt') ||
      data.lines.find(line=>!favourites.includes(line.id) && !weighted.has(line.id)) || data.lines[0];
  }
  function offerText(data) {
    const yogurt=data.lines.find(line=>line.id==='yogurt');
    if(!yogurt || yogurt.need<=600) {
      const item=sampleLine(data);
      return product(item.id)+tr(' на тиждень — ',' for the week — ')+amount(item.id,item.need)+
        (item.have?tr('. Удома є ','. Already at home: ')+amount(item.id,item.have):'')+
        tr('. У кошику — ','. In the cart: ')+packText(item)+tr(' за ',' for ')+money(item.price)+'.';
    }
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
    const original=initialWeek();
    get('undo-edit').hidden=!undoStack.length;
    get('schedule').innerHTML='<caption class="sronly">'+tr('План харчування на 7 днів','Seven-day meal plan')+
      '</caption><thead><tr><th scope="col">'+tr('День','Day')+'</th>'+
      headings.map(h=>'<th scope="col">'+tr(...h)+'</th>').join('')+'</tr></thead><tbody>'+
      week().map((row,i)=>'<tr><th scope="row">'+tr(...days[i])+'</th>'+
        row.map((key,j)=>{
          const index=i*3+j;
          const label=tr(...meals[key]);
          return '<td data-label="'+tr(...headings[j])+'"><button type="button" data-edit="'+index+
            '" aria-haspopup="dialog" aria-label="'+slotLabel(index)+' · '+label+tr(' · Замінити',' · Swap')+
            '" class="'+(original[i][j]!==key?'changed':'')+'">'+label+'</button></td>';
        }).join('')+'</tr>').join('')+'</tbody>';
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
    const stockText = log[2][1];
    get('explain').innerHTML='<p>'+stockText+'</p><p>'+offerText(data)+'</p><p>'+dealsText(data)+'</p>'+
      '<p class="next-order">'+tr('Тепер ваша черга. Перевірте товари й натисніть «Замовити» в демоверсії кошика.','Your turn. Review the items and tap “Place order” in the demo cart.')+'</p>';
    get('history').innerHTML=log.map(([label,copy])=>'<li><strong>'+label+'</strong> '+copy+'</li>').join('');
    get('count').textContent=tr('Товарів у кошику — ','Items in cart — ')+lines.length;
    get('receipt').innerHTML=lines.map(lineHTML).join('');
    get('totals').innerHTML='<p>'+tr('Знижка','Discount')+'<span>−'+money(saving)+'</span></p><p><strong>'+tr('Разом','Total')+'</strong><strong>'+money(total)+'</strong></p>';
    get('verdict').textContent=tr('Кошик готовий. Перевірите?','Your cart is ready to review');
    get('approve').textContent=tr('Замовити','Place order');
    get('handoff').textContent=tr('Демо без оплати й реальної доставки','Simulation only · No payment or real delivery');
  }

  // Pause after the menu so visitors can adjust it before the shopping phase.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let view, step, timer;
  const shopping=()=>step>=2;
  function renderRun() {
    const data=basket(), log=trace(data);
    get('prompt').textContent=shopping()?shoppingPrompt():get('request').textContent;
    get('log').innerHTML=log.map(([title],i)=>
      '<li class="'+(i<step?'done':i===step?'active':'')+'"><span aria-hidden="true">'+(i<step?'✓':i+1)+'</span>'+title+'</li>').join('');
    let visual;
    if(!shopping()) visual='<div class="dish-strip">'+get('brief-art').innerHTML+'</div>';
    else {
      const sample=sampleLine(data);
      const deals=data.lines.filter(line=>favourites.includes(line.id));
      const finding=[
        [tr('Запаси вдома','In the pantry'),data.covered.length ? listOf(data.covered.slice(0,3).map(product)) : tr('Без запасів','No stock used')],
        [product(sample.id)+' · '+packText(sample),money(sample.price)],
        [tr('Улюблені продукти зі знижкою','Favourites on sale'),deals.length ? deals.map(line=>icons[line.id]+' '+money(line.price)).join(' · ') : tr('Без додаткових покупок','No extras')],
        [tr('Кошик у «Сільпо»','Silpo cart'),money(data.total)]
      ][step-2];
      visual='<div class="finding">'+finding[0]+'<strong>'+finding[1]+'</strong></div>';
    }
    get('preview').innerHTML=visual+'<p>'+log[step][1]+'</p>';
    get('week-status').textContent=log[step].join('. ');
    fitStage();
  }
  function render() {
    updateBrief();
    const titles={
      preferences:tr('Меню на тиждень для двох','A week of meals for two'),
      run:shopping()?tr('Збираю кошик у «Сільпо»','Filling the Silpo cart'):tr('Складаю меню на тиждень','Planning your week'),
      result:tr('Ваше меню на тиждень','Your weekly menu'),
      journey:tr('Покупки їдуть додому','Groceries on the way'),
      kitchen:tr('План на тиждень','Your weekly plan'),
      checkout:tr('Покупки на тиждень','Groceries for the week')
    };
    get('menu-title').textContent=titles[view];
    if(view==='run') renderRun();
    if(view==='result') renderPlan();
    if(view==='checkout') renderCart();
    if(view==='journey') renderJourney();
    if(view==='kitchen') renderKitchen();
    layoutDemo();
  }
  function show(name) {
    clearTimeout(timer);
    cancelFlights();
    view=name;
    get('menu').dataset.view=name;
    if(name==='result') showingDeals=false;
    if(name==='checkout') {cartPage=0;showInfo=false;}
    if(name==='preferences') prefPage=0;
    get('skip-delivery').hidden=!(name==='journey'||(name==='kitchen'&&introducing));
    for(const id of ['preferences','run','result','checkout','journey','kitchen']) get(id).hidden=name!==id;
    get('menu').hidden=false;
    get('change').hidden=name==='preferences';
    get('skip-run').hidden=name!=='run';
    render();
    get('menu-title').focus({preventScroll:true});
    fitStage();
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
    step=first;
    if(reduced.matches) return finish();
    show('run');
    timer=setTimeout(advance,1550);
  }
  const demo=get('demo'), stage=get('stage'), menu=get('menu');
  const guided=matchMedia('(max-width:760px), (max-height:500px) and (max-width:900px)');
  const split=matchMedia('(max-width:990px)');
  let prefPage=0, planDay=0, cartPage=0, stockPage=0, stageScale=1;
  let showingDeals=false, showInfo=false;
  function fitStage() {
    if(!demo.open) return;
    const scale=Math.min(1,(stage.clientHeight-4)/menu.offsetHeight);
    stageScale=scale;
    menu.style.transform='scale('+scale+')';
  }
  new ResizeObserver(fitStage).observe(menu);
  function updatePreferences() {
    const small=guided.matches;
    Array.from(form.querySelectorAll('fieldset')).forEach((field,i)=>field.hidden=small&&i!==prefPage);
    get('next-pref').hidden=!small||prefPage===2;
    get('prev-pref').hidden=!small||prefPage===0;
    form.querySelector('[type=submit]').hidden=small&&prefPage!==2;
    form.dataset.page=prefPage;
  }
  function goPref(delta) {
    prefPage=Math.max(0,Math.min(2,prefPage+delta));
    updatePreferences();
    fitStage();
    form.querySelector('fieldset:not([hidden]) :checked').focus({preventScroll:true});
  }
  function updatePlanDay() {
    const list=get('plan-days');
    list.innerHTML=days.map((day,i)=>'<button data-date="'+i+'" aria-pressed="'+(i===planDay)+'">'+tr(...day)+'</button>').join('');
    Array.from(get('schedule').tBodies[0].rows).forEach((row,i)=>row.hidden=split.matches&&i!==planDay);
  }
  // Change the visible rows instead of scrolling a second surface inside the demo.
  function paginate() {
    const stock=view==='kitchen'&&inPantry;
    if(!stock && view!=='checkout') return;
    const controls=get(stock?'stock-pages':'cart-pages');
    const rows=Array.from(menu.querySelectorAll(stock?'#inventory tbody tr':'#receipt li'));
    const height=stage.clientHeight;
    const size=height<430 ? (stock?4:3) : stock ? (innerWidth<=680?(height>685?4:3):Math.max(5,Math.min(11,Math.floor((height-250)/55)))) :
      (height<620?3:height<800?4:5);
    const pages=Math.ceil(rows.length/size);
    const page=Math.max(0,Math.min(pages-1,stock?stockPage:cartPage));
    if(stock) stockPage=page; else cartPage=page;
    rows.forEach((row,i)=>row.hidden=Math.floor(i/size)!==page);
    controls.innerHTML='<button data-by="-1" aria-label="'+tr('Попередня сторінка','Previous page')+'" '+(!page?'disabled':'')+'>‹</button>'+
      '<span aria-live="polite">'+(page*size+1)+'–'+Math.min(rows.length,(page+1)*size)+tr(' з ',' of ')+rows.length+'</span>'+
      '<button data-by="1" aria-label="'+tr('Наступна сторінка','Next page')+'" '+(page+1>=pages?'disabled':'')+'>›</button>';
    controls.hidden=pages<=1;
  }
  function layoutDemo() {
    if(!demo.open) return;
    const index={preferences:1,run:shopping()?3:2,result:2,checkout:3,journey:4,kitchen:5}[view];
    get('progress-label').textContent=tr('Крок ','Step ')+index+tr(' із 5',' of 5');
    get('demo-lang').textContent=tr('EN','UA');
    get('demo-lang').setAttribute('aria-label',tr('Switch to English','Перейти на українську'));
    if(view==='preferences') updatePreferences();
    if(view==='result') {
      get('result').classList.toggle('pick-deals',split.matches&&showingDeals);
      updatePlanDay();
    }
    if(view==='checkout') {
      get('checkout').classList.toggle('show-info',guided.matches&&showInfo);
      get('cart-info').textContent=showInfo?tr('← До кошика','← Back to cart'):tr('Як агент зібрав кошик?','How did the agent shop?');
    }
    paginate();
    fitStage();
  }
  for(const id of ['cart-pages','stock-pages']) get(id).addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    const by=Number(button.dataset.by);
    if(id==='cart-pages') cartPage+=by; else stockPage+=by;
    paginate();fitStage();
    const target=get(id).querySelector('[data-by="'+by+'"]:enabled')||get(id).querySelector('button:enabled');
    target?.focus({preventScroll:true});
  });
  get('prev-pref').addEventListener('click',()=>goPref(-1));
  get('next-pref').addEventListener('click',()=>goPref(1));
  get('plan-days').addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    planDay=Number(button.dataset.date);
    updatePlanDay();
    get('plan-days').children[planDay].focus({preventScroll:true});
  });
  get('back-deals').addEventListener('click',()=>{
    showingDeals=false;layoutDemo();
    get('jump-deals').focus({preventScroll:true});
  });
  get('cart-info').addEventListener('click',()=>{showInfo=!showInfo;layoutDemo();});
  get('demo-lang').addEventListener('click',()=>get('lang').click());
  window.addEventListener('resize',layoutDemo);
  function configure() {planDay=0;show('preferences');}
  function openDemo() {
    if(demo.open) return;
    clearEdits();
    if(location.hash!=='#menu') history.pushState({mealDemo:true},'','#menu');
    // Prepare the photo sheets before the first swap, including on reduced motion.
    for(const file of ['meal-dishes-1.webp','meal-dishes-2.webp','meal-dishes-3.webp','meal-lavash.webp',
                       'meal-chicken-spaghetti.jpg?v=2','meal-chickpea-tomato-soup.jpg?v=2']) {
      const image=new Image();
      image.src='assets/'+file;
      image.decode().catch(()=>{});
    }
    demo.showModal();
    configure();
  }
  function closeDemo() {
    picker.close();
    clearTimeout(timer);
    cancelFlights();
    view=null;
    menu.hidden=true;
    demo.close();
    if(location.hash==='#menu') {
      if(history.state?.mealDemo) history.back();
      else history.replaceState(null,'',location.pathname+location.search);
    }
    document.querySelector('.hero a[href="#menu"]').focus({preventScroll:true});
  }
  get('exit-demo').addEventListener('click',closeDemo);
  demo.addEventListener('cancel',event=>{event.preventDefault();closeDemo();});
  function syncDemo() {
    if(location.hash==='#menu') openDemo();
    else if(demo.open) closeDemo();
  }

  document.querySelectorAll('a[href="#menu"]').forEach(anchor=>anchor.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    openDemo();
  }));
  form.addEventListener('change',()=>{clearEdits();updateBrief();fitStage();});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(guided.matches&&prefPage<2) {goPref(1);return;}
    start(0);
  });
  get('skip-run').addEventListener('click',finish);
  get('change').addEventListener('click',configure);
  const picker=get('meal-picker');
  let editing, companion;
  function clearEdits() {
    editedWeek=null;
    undoStack.length=0;
  }
  function alternatives(index,plan) {
    const current=plan[index], goal=selection('goal');
    const breakfast={
      light:['omelet','fruit','yogurt','curd','toast'],
      protein:['curd','scramble','omelet','egg','cheeseWrap'],
      regular:['oats','egg','yogurt','toast','omelet','curd','fruit']
    };
    const main={
      light:['fishSalad','chickenSalad','tofuSalad','salad','omelet','fastSoup','hummus','cheeseWrap'],
      protein:['fishBowl','skillet','scramble','tofuSalad','beanToast','tuna','cheeseWrap','salad'],
      regular:['fishPasta','tray','vegTray','fishBowl','skillet','rice','soup','vegPasta','salad','beanToast','hummus','cheeseWrap']
    };
    const wraps=['tuna','hummus','cheeseWrap'];
    const pool=index%3===0 ? breakfast[goal] : [...(wraps.includes(current)?wraps:[]),...main[goal]];
    const slow=['soup','stew','tray','vegTray','beanStew','bowl','pasta'];
    const candidates=[...new Set(pool)].filter(key=>{
      const ingredients=meals[key][2];
      return key!==current && (!ingredients.fillet || hasMeat()) && (!ingredients.tuna || hasFish()) &&
        (!quick() || !slow.includes(key));
    });
    // Prefer variety within the day and week. Keep another filling easy to find.
    const sameDay=plan.slice(dayOf(index)*3,dayOf(index)*3+3);
    if(sameDay.includes('soup')) sameDay.push('fastSoup');
    const preferred=key=>Boolean((hasFish() && meals[key][2].tuna) || (hasMeat() && meals[key][2].fillet));
    const rank=key=>(sameDay.includes(key)?20:0)-(preferred(key)?2:0)+(wraps.includes(current)&&wraps.includes(key)?-10:0)
      +plan.filter(other=>other===key).length;
    candidates.sort((a,b)=>rank(a)-rank(b));
    const original=initialWeek().flat()[index];
    if(current!==original) candidates.unshift(original);
    return [...new Set(candidates)].slice(0,3);
  }
  function editMeal(index) {
    const plan=week().flat();
    editing=index;
    const other=index%3===2?index+2:index-2;
    companion=!quick() && index%3!==0 && plan[index]===plan[other] ? other : null;
    get('picker-date').textContent=tr(...dayNames[dayOf(index)])+' · '+tr(...headings[index%3]);
    get('picker-current').textContent=tr('Зараз у меню — ','On the menu now — ')+tr(...meals[plan[index]]).toLowerCase();
    get('dismiss-picker').setAttribute('aria-label',tr('Закрити без заміни','Close without swapping'));
    get('pair-option').hidden=companion===null;
    get('also-pair').checked=false;
    if(companion!==null) {
      const when=['в понеділок','у вівторок','у середу','в четвер','у пʼятницю','в суботу','в неділю'];
      const day=dayOf(companion);
      get('pair-text').textContent=tr('Замінити також '+(companion%3===1?'обід ':'вечерю ')+when[day],
        'Also swap '+dayNames[day][1]+' '+headings[companion%3][1].toLowerCase());
    }
    get('replacements').innerHTML=alternatives(index,plan).map(key=>
      '<button data-replace="'+key+'"><span class="swap-image">'+dishPhoto(key)+'</span>'+
      '<span>'+tr(...meals[key])+'</span></button>').join('');
    picker.showModal();
  }
  function refreshEdits(index) {
    planDay=dayOf(index);
    renderPlan();
    layoutDemo();
    get('schedule').querySelector('[data-edit="'+index+'"]').focus({preventScroll:true});
    get('week-status').textContent=slotLabel(index)+' · '+tr(...meals[week()[planDay][index%3]]);
  }
  get('schedule').addEventListener('click',event=>{
    const button=event.target.closest('[data-edit]');
    if(button) editMeal(Number(button.dataset.edit));
  });
  get('dismiss-picker').addEventListener('click',()=>picker.close());
  picker.addEventListener('click',event=>{if(event.target===picker) picker.close();});
  get('replacements').addEventListener('click',event=>{
    const chosen=event.target.closest('[data-replace]');
    if(!chosen) return;
    undoStack.push({index:editing,previous:editedWeek});
    editedWeek=week().map(row=>row.slice());
    const targets=[editing];
    if(companion!==null && get('also-pair').checked) targets.push(companion);
    for(const index of targets) editedWeek[dayOf(index)][index%3]=chosen.dataset.replace;
    picker.close();
    refreshEdits(editing);
  });
  get('undo-edit').addEventListener('click',()=>{
    const {index,previous}=undoStack.pop();
    editedWeek=previous;
    refreshEdits(index);
  });
  get('favorites').addEventListener('change',renderPicks);
  get('jump-deals').addEventListener('click',()=>{
    showingDeals=true;layoutDemo();
    get('deals-title').focus({preventScroll:true});
  });
  get('search').addEventListener('click',()=>start(2));
  get('back-plan').addEventListener('click',()=>show('result'));
  // Quantities in the delivered order include surplus from whole packs.
  const dayNames=[['Понеділок','Monday'],['Вівторок','Tuesday'],['Середа','Wednesday'],
    ['Четвер','Thursday'],['Пʼятниця','Friday'],['Субота','Saturday'],['Неділя','Sunday']];
  const dayOf=slot=>Math.floor(slot/3);
  const slotLabel=slot=>tr(...days[dayOf(slot)])+' · '+tr(...headings[slot%3]);
  const dishIcons={
    curd:'🍌',fruit:'🍎',omelet:'🍳',scramble:'🍳',beanToast:'🍞',beanStew:'🥘',
    fastSoup:'🍲',skillet:'🥘',chickenSalad:'🥗',fishSalad:'🥗',tofuSalad:'🥗',
    fishPasta:'🍝',vegPasta:'🍝',tray:'🍗',vegTray:'🥔',fishBowl:'🥗',cheeseWrap:'🌯',
    oats:'🥣',egg:'🍳',yogurt:'🥣',soup:'🍲',stew:'🥘',pasta:'🍝',rice:'🍚',
    tuna:'🌯',hummus:'🌯',salad:'🥗',toast:'🍞',bowl:'🥗'
  };
  let kitchen, introducing=false, cooking=false, inPantry=false, arrived=false;
  const flights=new Set();
  function cancelFlights() {
    for(const flight of flights) flight.cancel();
    flights.clear();
    get('kitchen').querySelectorAll('.unpacking').forEach(node=>node.remove());
  }
  function fly(from,to,delay) {
    if(reduced.matches) return;
    const a=from.getBoundingClientRect(), b=to.getBoundingClientRect();
    const dx=(b.left+b.width/2-a.left-a.width/2)/stageScale, dy=(b.top+b.height/2-a.top-a.height/2)/stageScale;
    const flight=from.animate([
      {transform:'translate(0,0) scale(1)',opacity:1},
      {transform:'translate('+dx*.48+'px,'+(dy*.45-48)+'px) rotate(14deg) scale(1.35)',opacity:1,offset:.5},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.4)',opacity:0}
    ],{duration:760,delay,easing:'ease-in-out',fill:'forwards'});
    flights.add(flight);
  }
  function newKitchen() {
    const order=basket();
    const stock={};
    for(const id of [...order.lines.map(line=>line.id),...order.covered]) {
      const line=order.lines.find(item=>item.id===id);
      const delivery=line ? line.packs.reduce((n,[size,count])=>n+size*count,0) : 0;
      const home=get('stock').checked ? pantry[id]||0 : 0;
      stock[id]={home,delivery,used:0};
    }
    const slots=week().flat().map((key,i)=>({key,group:[i],used:null}));
    // Cook dinner and the following lunch together only for a planned batch.
    if(!quick()) for(let i=2;i+2<slots.length;i+=3) {
      if(slots[i].key===slots[i+2].key) slots[i].group=slots[i+2].group=[i,i+2];
    }
    return {order,stock,slots,active:1};
  }
  function ingredients(slot) {
    if(slot.used) return slot.used;
    return Object.entries(meals[slot.key][2]).map(([id,portion])=>{
      const n=portion*slot.group.length;
      const item=kitchen.stock[id];
      const home=Math.min(n,Math.max(0,item.home-item.used));
      return {id,home,delivery:n-home};
    });
  }
  function cookBatch() {
    const slot=kitchen.slots[kitchen.active];
    if(slot.used) return;
    const used=ingredients(slot);
    for(const item of used) kitchen.stock[item.id].used+=item.home+item.delivery;
    for(const i of slot.group) kitchen.slots[i].used=used;
  }
  function renderJourney() {
    get('van-state').textContent=arrived ? tr('Доставлено ✓','Delivered ✓') : tr('У дорозі','On the way');
    const {lines,total}=kitchen.order;
    const sample=lines.filter(line=>Object.hasOwn(meals[kitchen.slots[1].key][2],line.id));
    const contents=sample.concat(lines.filter(line=>!sample.includes(line))).slice(0,5);
    get('parcel').innerHTML='<div class="parcel-items">'+contents.map(line=>icon(line.id)).join('')+
      '<span>+'+(lines.length-contents.length)+'</span></div><b>'+
      tr('Товарів у доставці — ','Items in delivery — ')+lines.length+' · '+money(total)+'</b>';
  }
  function deliver() {
    get('meal-grid').classList.remove('filling');
    get('recipe-view').classList.remove('is-cooking');
    kitchen=newKitchen();
    inPantry=arrived=cooking=false;
    introducing=true;
    if(reduced.matches) return skipDelivery();
    show('journey');
    timer=setTimeout(()=>{
      arrived=true;
      renderJourney();
      timer=setTimeout(()=>{
        const parcel=[...get('parcel').querySelectorAll('.food-icon')].map(node=>({
          icon:node.textContent, rect:node.getBoundingClientRect()
        }));
        show('kitchen');
        const frame=get('kitchen').getBoundingClientRect();
        parcel.forEach(({icon,rect},index)=>{
          const token=document.createElement('span');
          token.textContent=icon;
          token.className='unpacking';
          token.setAttribute('aria-hidden','true');
          token.style.left=(rect.left-frame.left)/stageScale+'px';
          token.style.top=(rect.top-frame.top)/stageScale+'px';
          get('kitchen').append(token);
          fly(token,get('pantry-tab'),90*index);
        });
        timer=setTimeout(()=>{
          cancelFlights();
          startCooking();
        },1170);
      },650);
    },3350);
  }
  function skipDelivery() {
    clearTimeout(timer);
    cancelFlights();
    introducing=cooking=inPantry=false;
    get('recipe-view').classList.remove('is-cooking');
    cookBatch();
    show('kitchen');
  }
  function renderGrid() {
    const {slots,active}=kitchen;
    const grid=get('meal-grid');
    grid.innerHTML=days.map((day,i)=>{
      const isDay=i===dayOf(active);
      return '<div class="meal-day'+(isDay?' chosen-day':'')+'" style="--day:'+i+'">'+
        '<button class="day-label" data-day="'+i+'" aria-label="'+tr(...dayNames[i])+'" aria-pressed="'+isDay+'">'+tr(...day)+'</button>'+
        slots.slice(i*3,i*3+3).map((slot,j)=>{
          const n=i*3+j,title=tr(...meals[slot.key]);
          const description=slotLabel(n)+' · '+title+(slot.used?tr(' · Готово',' · Ready'):'');
          return '<button class="dish-cell'+(slot.used?' cooked':'')+'" data-slot="'+n+
            '" aria-label="'+description+'" aria-pressed="'+(active===n)+'"><small>'+
            tr(...headings[j])+'</small><span class="meal-name">'+title+'</span>'+
            (slot.used?'<span class="tick" aria-hidden="true">✓</span>':'')+'</button>';
        }).join('')+'</div>';
    }).join('');
    grid.classList.toggle('waiting',introducing);
  }
  function renderStock() {
    const quantity=(id,n)=>n ? amount(id,n) : '—';
    get('inventory').innerHTML='<table><thead><tr>'+[
      tr('Продукт','Item'),tr('Було','At home'),tr('Доставлено','Delivered'),
      tr('Використано','Used'),tr('Залишок','Left')
    ].map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+
      Object.entries(kitchen.stock).map(([id,{home,delivery,used}])=>
        '<tr data-item="'+id+'"><th scope="row">'+icon(id)+product(id)+'</th><td>'+quantity(id,home)+
        '</td><td>'+quantity(id,delivery)+'</td><td>'+quantity(id,used)+'</td><td><b>'+
        amount(id,home+delivery-used)+'</b></td></tr>').join('')+'</tbody></table>';
    const labels=get('inventory').querySelectorAll('thead th');
    get('inventory').querySelectorAll('td').forEach(cell=>{
      cell.dataset.title=labels[cell.cellIndex].textContent;
    });
  }
  const pot='<svg class="pot" viewBox="0 0 200 150" aria-hidden="true">'+
    '<ellipse cx="100" cy="134" rx="83" ry="9" fill="#4d201a" opacity=".15"/>'+
    '<g fill="none" stroke="white" stroke-width="6" stroke-linecap="round">'+
    '<path d="M72 47q-12-9 0-21t0-19"/><path d="M100 44q-12-9 0-21t0-19"/><path d="M128 47q-12-9 0-21t0-19"/></g>'+
    '<path d="M42 73H9Q2 92 42 92M158 73h33q7 19-33 19" fill="none" stroke="#653a2b" stroke-width="9"/>'+
    '<path d="M29 56h142l-7 59q-2 19-27 20H63q-25-1-27-20Z" fill="#bf502a"/>'+
    '<path d="M44 76l4 34q1 13 15 13" stroke="#ef9664" stroke-width="6" fill="none" stroke-linecap="round"/>'+
    '<ellipse cx="100" cy="58" rx="71" ry="15" stroke="#ffce91" stroke-width="5" fill="#6b301d"/>'+
    '<ellipse cx="100" cy="62" rx="59" ry="8" fill="#ea8b35"/></svg>';
  function renderRecipe() {
    const {slots,active}=kitchen;
    const slot=slots[active],ready=!!slot.used,group=slot.group;
    const title=tr(...meals[slot.key]);
    const source=(id,n,label)=>n?'<span>'+label+' · '+amount(id,n)+'</span>':'';
    const rows=ingredients(slot).map(({id,home,delivery})=>'<li data-ingredient="'+id+'">'+icon(id)+
      '<div><b>'+product(id)+'</b><div class="sources">'+source(id,delivery,tr('Із «Сільпо»','From Silpo'))+
      source(id,home,tr('Удома','At home'))+'</div></div></li>').join('');
    const plate=dishPhoto(slot.key);
    const portions=group.length===2?tr('4 порції','4 servings'):tr('2 порції','2 servings');
    const when=group.map(i=>slotLabel(i)).join(' / ');
    const action=introducing&&!cooking?tr('Розкладаємо покупки…','Unpacking…'):ready?tr('Готово ✓','Ready ✓'):cooking||introducing?tr('Готуємо…','Cooking…'):
      tr('Приготувати','Cook')+' · '+portions;
    get('recipe-view').innerHTML='<div class="recipe-info"><div class="recipe-when">'+when+
      (ready?' · '+portions:'')+'</div><h3>'+title+'</h3><ul id="food-sources">'+rows+'</ul></div>'+
      '<div class="recipe-output"><div id="dish-art">'+(ready?plate:pot)+'</div>'+
      '<button id="cook" '+(ready||cooking||introducing?'disabled':'')+'>'+action+'</button></div>';
  }
  function renderKitchen() {
    cancelFlights();
    get('plan-tab').setAttribute('aria-pressed',String(!inPantry));
    get('pantry-tab').setAttribute('aria-pressed',String(inPantry));
    get('week-view').hidden=inPantry;
    get('inventory').hidden=!inPantry;
    const busy=introducing||cooking;
    get('plan-tab').disabled=get('pantry-tab').disabled=busy;
    get('meal-grid').inert=busy;
    get('kitchen-info').textContent=introducing?
      (cooking ? cookingMessage() : tr('Додаємо покупки до запасів…','Unpacking your delivery…')):
      inPantry?tr('Залишки після готування','Stock after cooking'):
      tr('Виберіть страву в календарі','Pick a meal in the calendar');
    get('stock-pages').hidden=!inPantry;
    if(inPantry) { renderStock();paginate();fitStage();return; }
    renderGrid();
    renderRecipe();
    fitStage();
    if(cooking) animateIngredients();
  }
  function animateIngredients() {
    const target=get('dish-art');
    get('recipe-view').classList.add('is-cooking');
    get('food-sources').querySelectorAll('.food-icon').forEach((node,i)=>fly(node,target,100*i));
  }
  const cookingMessage=()=>tr('Готуємо обід на понеділок…','Cooking Monday’s lunch…');
  function startCooking() {
    const slot=kitchen.slots[kitchen.active];
    if(cooking||slot.used) return;
    cooking=true;
    if(introducing) get('kitchen-info').textContent=cookingMessage();
    get('meal-grid').inert=true;
    get('plan-tab').disabled=get('pantry-tab').disabled=true;
    get('cook').disabled=true;
    get('cook').textContent=tr('Готуємо…','Cooking…');
    if(reduced.matches) return serve();
    animateIngredients();
    timer=setTimeout(serve,1450);
  }
  function serve() {
    const first=introducing;
    cookBatch();
    cooking=introducing=false;
    get('skip-delivery').hidden=true;
    get('recipe-view').classList.remove('is-cooking');
    renderKitchen();
    const grid=get('meal-grid');
    if(first&&!reduced.matches) grid.classList.add('filling');
    if(!first) grid.querySelector('[data-slot="'+kitchen.active+'"]').focus({preventScroll:true});
    const slot=kitchen.slots[kitchen.active];
    get('week-status').textContent=tr('Готово! ','Ready! ')+tr(...meals[slot.key])+' · '+slot.group.map(slotLabel).join(', ');
    if(!reduced.matches) {
      const art=get('dish-art');
      art.animate([{opacity:0,transform:'scale(.87)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'ease-out'});
      for(const i of slot.group) {
        const cell=grid.querySelector('[data-slot="'+i+'"]');
        if(!cell.offsetWidth) continue;
        const token=document.createElement('span');
        token.className='serving-token';
        token.textContent=dishIcons[slot.key];
        token.setAttribute('aria-hidden','true');
        art.append(token);
        fly(token,cell,210);
      }
    }
    timer=setTimeout(()=>{
      cancelFlights();
      grid.classList.remove('filling');
      get('dish-art').querySelectorAll('.serving-token').forEach(node=>node.remove());
    },first?2550:1100);
  }
  function selectDish(n) {
    if(cooking||introducing) return;
    clearTimeout(timer);
    get('meal-grid').classList.remove('filling');
    kitchen.active=n;
    renderKitchen();
  }
  get('meal-grid').addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button) return;
    const {day,slot}=button.dataset;
    if(day!==undefined) selectDish(+day*3+kitchen.active%3);
    else selectDish(+slot);
    const selector=day!==undefined?'[data-day="'+day+'"]':'[data-slot="'+slot+'"]';
    get('meal-grid').querySelector(selector).focus({preventScroll:true});
  });
  get('recipe-view').addEventListener('click',event=>{
    if(event.target.closest('#cook')) startCooking();
  });
  for(const tab of ['plan-tab','pantry-tab']) get(tab).addEventListener('click',()=>{
    stockPage=0;inPantry=tab==='pantry-tab';
    renderKitchen();
  });
  get('approve').addEventListener('click',deliver);
  get('replay-delivery').addEventListener('click',deliver);
  get('return-cart').addEventListener('click',()=>show('checkout'));
  get('skip-delivery').addEventListener('click',skipDelivery);

  document.addEventListener('portfolio-language',()=>{if(view)render();});
  window.addEventListener('hashchange',syncDemo);
  syncDemo();
})();
