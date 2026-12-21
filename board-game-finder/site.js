const el = id => document.getElementById(id);
const lang = () => document.documentElement.lang === "uk" ? "uk" : "en";
const tr = (en, uk) => lang() === "uk" ? uk : en;
const number = value => new Intl.NumberFormat(lang()).format(value);
const rules = new Map();
function textElement(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function filters() {
  const group = el("players").value;
  return {players: group === "custom" ? el("customPlayers").valueAsNumber : Number(group),
    minutes:Number(el("minutes").value), weight:Number(el("weight").value), rating:el("rating").valueAsNumber || 0};
}

const play=el('play'), form=el('finder'), answers=el('answers');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const rounds=[];
let worker, ready=false, failed=false, loadProgress, result, request=0, pending=false;
let mode='setup', maxQuestions=12, page=0, nextFocus, direction=1, entering=false;
const pieces=()=>innerHeight<610 ? 2 : innerHeight<740 || innerWidth<520 ? 3 : 4;
const focus=id=>el(id).focus({preventScroll:true});
const isValid=()=>form.checkValidity();
const on=(id,callback)=>el(id).addEventListener('click',callback);
const coverHost='https://cf.geekdo-images.com/';

function animate(node,frames,duration=340) {
  if(reduce.matches || !node || !node.getClientRects().length) return;
  node.getAnimations().forEach(a=>a.cancel());
  node.animate(frames,{duration,easing:'cubic-bezier(.2,.75,.23,1)'});
}
function enter(node,sign=1) {
  animate(node,[{opacity:0,transform:'translateX('+sign*22+'px)'},{opacity:1,transform:'none'}]);
}
function cover(g) {
  if(!g.image?.startsWith(coverHost)) return null;
  const img=new Image();
  img.alt='';
  img.referrerPolicy='no-referrer';
  img.onerror=()=>img.remove();
  img.src=g.image;
  return img;
}
function facts(g,full=false) {
  const parts=[];
  if(g.min>0 && g.max>0){
    const range=g.min===g.max?g.min:g.min+'–'+g.max;
    const plural=new Intl.PluralRules('uk').select(g.max);
    parts.push(range+' '+tr(g.max===1?'player':'players',({one:'гравець',few:'гравці',many:'гравців'})[plural]));
  }
  if(g.minutes>0) parts.push(number(g.minutes)+tr(' min',' хв'));
  if(full && g.weight>0) parts.push(tr('Complexity ','Складність ')+number(+g.weight.toFixed(1))+'/5');
  if(full && g.rating>0) parts.push('BGG '+number(+g.rating.toFixed(2))+'/10');
  return parts.join('  ·  ');
}
function reasons(g) {
  return g.matches.slice(0,3).map(key=>rules.get(key)['label_'+lang()]).join(', ');
}
function showGame(g) {
  const info=el('game-info');
  const name=textElement('h2',g.name);
  name.id='game-name';
  info.replaceChildren();
  const img=cover(g);
  if(img)info.append(img);
  info.append(name,textElement('p',facts(g,true),'facts'));
  const fields=[[tr('Matches','Збіги з відповідями'),reasons(g)],[tr('Year','Рік'),g.year],
    [tr('Categories','Категорії'),g.categories],[tr('Mechanics','Механіки'),g.mechanics]];
  for(const [label,value] of fields) if(value){
    const row=textElement('p','');
    row.append(textElement('b',label+' · '),String(value).replaceAll(' | ',', '));
    info.append(row);
  }
  const link=textElement('a',tr('View on BoardGameGeek ↗','На BoardGameGeek ↗'),'game-link');
  link.href='https://boardgamegeek.com/boardgame/'+g.id;
  link.target='_blank';link.rel='noopener noreferrer';
  info.append(link);
  el('details').showModal();
  el('details').scrollTop=0;
  enter(info);
}

// Keep the same DOM node for a returning game so its cover and focus survive a rerank.
function gameRows(list,games,offset=0,motion=true) {
  const full=list.id==='games';
  const old=new Map(Array.from(list.children,row=>[row.dataset.game,{row,y:row.getBoundingClientRect().top}]));
  const rows=games.map((game,i)=>{
    const key=String(game.id);
    let row=old.get(key)?.row;
    if(!row) {
      row=document.createElement('li');
      row.dataset.game=key;
      const button=document.createElement('button');
      button.setAttribute('aria-haspopup','dialog');
      button.append(textElement('span','','place'));
      const image=cover(game);
      if(image)button.append(image);
      button.append(textElement('span','','description'));
      row.append(button);
    }
    const button=row.firstChild;
    button.onclick=()=>showGame(game);
    button.firstChild.textContent=String(offset+i+1).padStart(2,'0');
    const desc=button.lastChild;
    desc.replaceChildren(textElement('b',game.name),textElement('span',facts(game,full),'facts'));
    if(full && reasons(game)) desc.append(textElement('span',reasons(game),'reasons'));
    return row;
  });
  const stillFocused=list.contains(document.activeElement)?document.activeElement:null;
  list.replaceChildren(...rows);
  if(stillFocused?.isConnected)stillFocused.focus({preventScroll:true});
  if(!motion || reduce.matches)return;
  rows.forEach((row,i)=>{
    const previous=old.get(row.dataset.game);
    if(previous && !full) {
      const dy=previous.y-row.getBoundingClientRect().top;
      if(dy)animate(row,[{transform:'translateY('+dy+'px)'},{transform:'none'}],430);
    } else {
      animate(row,[{opacity:0,transform:'translate('+direction*16+'px,6px)'},{opacity:1,transform:'none'}],300+i*65);
    }
  });
}
function pageResults(motion=true) {
  const size=pieces(), total=Math.ceil(result.results.length/size);
  page=Math.max(0,Math.min(page,total-1));
  const list=el('games');
  const items=result.results.slice(page*size,(page+1)*size);
  gameRows(list,items,page*size,motion);
  // Keep the paging controls in place when the last page has fewer games.
  if(!motion)delete list.dataset.fullHeight;
  if(items.length===size)list.dataset.fullHeight=list.offsetHeight;
  const reserved=Number(list.dataset.fullHeight)||0;
  list.style.marginBottom=page && items.length<size && motion
    ? Math.max(0,reserved-list.offsetHeight)+'px' : '';
  el('page').textContent=(page+1)+' / '+total;
  el('prev-page').disabled=page===0;
  el('next-page').disabled=page+1>=total;
  el('page').parentElement.hidden=total<=1;
  el('prev-page').ariaLabel=tr('Previous page','Попередня сторінка');
  el('next-page').ariaLabel=tr('Next page','Наступна сторінка');
}
function status() {
  const busy=failed || !ready || !result;
  el('loading').hidden=!busy;
  el('retry').hidden=!failed;
  el('load-bar').hidden=failed || !isValid();
  el('status').textContent=failed ? tr('Could not load the catalogue.','Не вдалося завантажити каталог.') :
    !isValid()?tr('Check the filters.','Перевірте умови гри.') :
    !ready?tr('Loading games…','Завантажую ігри…') : tr('Finding games…','Підбираю ігри…');
  if(loadProgress)el('load-bar').value=loadProgress.loaded/loadProgress.total;
  else el('load-bar').removeAttribute('value');
  el('direct').hidden=busy || mode!=='setup' || !result.count;
  el('clear').hidden=busy || !!result.count;
  el('leaders').hidden=busy || !result.count;
  el('count').hidden=busy;
  el('rank-title').textContent=!busy && !result.count ? tr('No games found','Ігор не знайдено') :
    mode==='setup'?tr('For your table',filters().players===1?'Для одного гравця':'Для вашої компанії'):tr('Top picks','Зараз у топі');
  form.querySelector('.go').disabled=failed||(!busy && !result.count);
}
function fit() {
  if(!play.open)return;
  const box=el('workspace');
  const scale=Math.min(1,(el('stage').clientHeight-6)/box.offsetHeight);
  box.style.transform='scale('+scale+')';
}
new ResizeObserver(fit).observe(el('workspace'));
function render(motion=true) {
  if(!play.open)return;
  const quiz=mode==='quiz', list=mode==='list';
  el('switch').textContent=tr('UA','EN');
  el('switch').ariaLabel=tr('Перейти на українську','Switch to English');
  el('close-game').ariaLabel=tr('Close','Закрити');
  el('workspace').dataset.mode=mode;
  form.hidden=mode!=='setup';
  el('preferences').hidden=!quiz;
  el('ranking').hidden=list;
  el('list').hidden=!list;
  for(const [i,item] of Array.from(el('steps').children).entries()){
    if(i===['setup','quiz','list'].indexOf(mode))item.setAttribute('aria-current','step');
    else item.removeAttribute('aria-current');
  }
  (list?el('summary'):el('rank-title').parentElement).append(el('edit-filters'));
  el('edit-filters').hidden=mode==='setup';
  (list?el('actions'):el('finish').parentElement).prepend(el('back'));
  el('back').hidden=list && !rounds.length;
  status();
  if(!result || failed){fit();return;}
  const {count,results,next}=result;
  const summary=tr('Matching games · ','Ігор за вашими умовами · ')+number(count);
  el('count').textContent=count?summary:tr('Try more time or a lower rating.','Спробуйте збільшити час або знизити рейтинг.');
  if(list){
    const label=textElement('span',tr('Showing ','Відібрано ')+results.length+tr(' of ',' з ')+number(count));
    el('summary').replaceChildren(label,el('edit-filters'));
    el('resume').hidden=!next;
    el('restart').hidden=!rounds.length;
    el('back').textContent=tr('← Undo last answer','← Змінити відповідь');
    pageResults(motion);
  } else {
    gameRows(el('leaders'),results.slice(0,3),0,motion);
    if(quiz && next){
      const q=rules.get(next);
      el('step').textContent=tr('Question ','Запитання ')+(rounds.length+1)+tr(' of ',' з ')+maxQuestions;
      const track=el('progress');
      if(track.children.length!==maxQuestions)track.replaceChildren(...Array.from({length:maxQuestions},()=>document.createElement('i')));
      Array.from(track.children).forEach((bar,i)=>bar.classList.toggle('lit',i<=rounds.length));
      el('question').textContent=q[lang()==='uk'?'question':'en'];
      const hint={
        is_light_game:tr('Rules you can explain in a few minutes.','Правила можна пояснити за кілька хвилин.'),
        is_medium_weight:tr('Some rules to learn, with room to plan.','Трохи часу на правила й простір для планування.'),
        is_heavy_game:tr('Detailed rules and several moves to plan ahead.','Детальні правила й планування на кілька ходів уперед.')
      };
      el('hint').textContent=hint[next]||'';
      el('back').textContent=rounds.length?tr('← Back','← Назад'):tr('← Filters','← До умов');
      if(motion && !entering)enter(el('prompt'),direction);
    }
  }
  fit();
  if(motion && entering)enter(list?el('list'):quiz?el('preferences'):form,direction);
  entering=false;
  if(nextFocus) {focus(nextFocus);nextFocus=null;}
}
function switchMode(next,dir=1){
  entering=mode!==next;
  mode=next;direction=dir;page=0;
  nextFocus=({setup:'setup-title',quiz:'question',list:'results-title'})[mode];
}
function update(){
  const id=++request;
  if(!isValid()){result=null;mode='setup';pending=false;render();return;}
  if(!ready){render();return;}
  pending=true;
  answers.inert=true;
  el('direct').disabled=true;
  worker.postMessage({type:'rank',id,filters:filters(),answers:rounds,ml:el('model').checked,
    limit:Number(el('limit').value),finished:false});
}
function load(){
  worker?.terminate();
  ready=failed=false;loadProgress=result=null;
  render(false);
  const error=()=>{
    failed=true;ready=pending=false;mode='setup';result=null;nextFocus=null;render(false);
  };
  try{worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});}
  catch{error();return;}
  worker.onerror=error;
  worker.onmessage=({data})=>{
    if(data.type==='error'){error();return;}
    if(data.type==='progress'){loadProgress=data;status();return;}
    if(data.type==='ready'){
      for(const q of data.questions)rules.set(q.feature,q);
      maxQuestions=data.limit;ready=true;
      if(play.open)update();
    }
    if(data.type!=='ranked' || data.id!==request || !play.open)return;
    result=data;pending=false;
    if(awaitingQuiz){awaitingQuiz=false;switchMode("quiz");}
    answers.inert=false;el('direct').disabled=false;
    if(!result.count && mode!=='setup')switchMode('setup');
    if(mode==='quiz' && !result.next)switchMode('list');
    render();
    if(mode==='quiz')el('feedback').textContent=tr('First pick · ','На першому місці · ')+result.results[0].name;
  };
  worker.postMessage({type:'load'});
}
function setup(){
  rounds.length=0;
  switchMode('setup',-1);
  result=null;
  render();update();
}
function submit(){
  awaitingQuiz=true;
  update();
}
let awaitingQuiz=false;
function resetCustom(){
  const custom=el('players').value==='custom';
  el('custom-size').hidden=!custom;
  el('customPlayers').disabled=!custom;
}
el('customPlayers').required=true;
resetCustom();
form.addEventListener('input',()=>{
  awaitingQuiz=false;
  resetCustom();
  rounds.length=0;
  update();
});
form.addEventListener('submit',event=>{event.preventDefault();submit();});
answers.addEventListener('click',event=>{
  const button=event.target.closest('[data-answer]');
  if(!button || pending || !result?.next)return;
  rounds.push({feature:result.next,value:button.dataset.answer});
  nextFocus='question';direction=1;
  update();
});
on('back',()=>{
  if(!rounds.length)return setup();
  rounds.pop();switchMode('quiz',-1);update();
});
on('restart',()=>{rounds.length=0;switchMode('quiz',-1);update();});
on('edit-filters',setup);
on('clear',()=>{
  for(const key of ['players','minutes','weight','rating'])el(key).value='0';
  resetCustom();rounds.length=0;switchMode('quiz');update();
});
for(const key of ['finish','direct'])on(key,()=>{switchMode('list');update();});
on('resume',()=>{switchMode('quiz',-1);update();});
for(const [id,dir] of [['prev-page',-1],['next-page',1]])on(id,()=>{
  page+=dir;direction=dir;pageResults();fit();
  if(el(id).disabled)focus(dir===1?'prev-page':'next-page');
});
for(const key of ['model','limit'])el(key).addEventListener('change',()=>{page=0;update();});
on('settings',()=>{el('options').showModal();enter(el('options').firstElementChild);});
on('close-game',()=>el('details').close());
for(const id of ['details','options'])on(id,event=>{if(event.target===el(id))el(id).close();});
on('switch',()=>el('lang').click());
document.addEventListener('portfolio-language',()=>render(false));
window.addEventListener('resize',()=>{
  if(!play.open)return;
  if(mode==='list' && result?.count)pageResults(false);
  fit();
});
for(const img of document.querySelectorAll('.shelf img')){
  img.addEventListener('error',()=>img.remove(),{once:true});
  if(img.complete && !img.naturalWidth)img.remove();
}
function openFinder(){
  if(play.open)return;
  play.showModal();
  mode='setup';rounds.length=0;result=null;awaitingQuiz=false;nextFocus=null;
  render(false);focus('setup-title');
  if(!worker||failed)load();
  else update();
  enter(el('finder'));enter(el('ranking'));
}
function closeFinder(){
  request++;
  el('options').close();el('details').close();play.close();
  if(['#finder','#setup-title'].includes(location.hash)){
    if(window.history.state?.finder)window.history.back();
    else window.history.replaceState(null,'',location.pathname+location.search);
  }
  focus('start');
}
on('exit',closeFinder);
play.addEventListener('cancel',event=>{event.preventDefault();closeFinder();});
on('start',()=>{
  window.history.pushState({finder:true},'','#finder');
  openFinder();
});
function revealAnchor(){
  if(['#finder','#setup-title'].includes(location.hash))openFinder();
  else if(play.open)closeFinder();
  if(location.hash==='#method')el('method').open=true;
}
window.addEventListener('hashchange',revealAnchor);
form.querySelector('.advanced').addEventListener('toggle',event=>{
  if(event.target.open)enter(form.querySelector('.extra-fields'));
  fit();
});
el('start').hidden=false;
revealAnchor();
