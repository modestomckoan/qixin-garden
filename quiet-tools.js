function memoryGame(){
  const board=document.querySelector('#pair-board'),status=document.querySelector('#pair-status');
  const cards=['🌿','🌿','🌙','🌙','🌊','🌊'];let first=null,locked=false,pairs=0;
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
  cards.forEach((symbol,i)=>{const card=document.createElement('button');card.className='memory';card.textContent='？';card.setAttribute('aria-label','翻开第'+(i+1)+'张牌');board.append(card);
   card.onclick=()=>{if(locked||card===first)return;card.textContent=symbol;card.setAttribute('aria-label',symbol);
    if(!first){first=card;return}
    const other=first;first=null;
    if(other.textContent===symbol){other.disabled=card.disabled=true;if(++pairs===3){status.textContent='全部配对成功';const again=document.createElement('button');again.className='action';again.textContent='再玩一次';again.onclick=render;board.after(again)}}
    else{locked=true;setTimeout(()=>{for(const c of [other,card]){c.textContent='？';c.setAttribute('aria-label','翻牌')}locked=false},800)}
   };
  });
 }
const content=document.querySelector('#content'),back=document.querySelector('#back');
const games={
 water:['指尖听澜','湖区漫游','划过湖面，让水纹沿途散开。',6],
 sprout:['一株春意','自然养成','轻点浇水，陪一颗种子慢慢开花。',5],
 memory:['林间拾对','记忆专注','翻开两张牌，找到相同的自然图案。',8]
};
let ticker;
const photo=n=>'url("assets/quiet/scene-'+n+'.webp")';
function timerPage(){
 let t={mode:25,left:1500,end:0};
 try{const saved=JSON.parse(sessionStorage.getItem('flow-focus'));if(saved&&[5,25].includes(saved.mode)&&Number.isFinite(saved.left)&&Number.isFinite(saved.end))t=saved}catch{}
 const save=()=>{try{sessionStorage.setItem('flow-focus',JSON.stringify(t))}catch{}};
 content.innerHTML='<h1>番茄钟</h1><section class="clock-panel"><div class="modes"><button data-min="25">专注</button><button data-min="5">短休息</button></div><div class="dial"><div><small id="phase"></small><strong id="clock"></strong></div></div><button class="action" id="toggle"></button><button class="secondary" id="reset">重置</button></section>';
 const clock=document.querySelector('#clock'),toggle=document.querySelector('#toggle');
 function paint(){
  if(t.end){t.left=Math.max(0,Math.ceil((t.end-Date.now())/1000));if(!t.left){t.end=0;save()}}
  clock.textContent=String(Math.floor(t.left/60)).padStart(2,'0')+':'+String(t.left%60).padStart(2,'0');
  document.querySelector('.dial').style.setProperty('--fill',100*t.left/(t.mode*60)+'%');
  document.querySelector('#phase').textContent=t.left?(t.mode===25?'专注':'短休息'):'本轮已完成';
  toggle.textContent=t.end?'暂停':!t.left?'再来一轮':t.left===t.mode*60?'开始计时':'继续';
  document.querySelectorAll('[data-min]').forEach(b=>{b.disabled=Boolean(t.end);b.setAttribute('aria-pressed',Number(b.dataset.min)===t.mode)});
 }
 function reset(n){t={mode:n,left:n*60,end:0};save();paint()}
 document.querySelectorAll('[data-min]').forEach(b=>b.onclick=()=>reset(Number(b.dataset.min)));
 toggle.onclick=()=>{paint();if(!t.left)t.left=t.mode*60;t.end=t.end?0:Date.now()+t.left*1000;save();paint()};
 document.querySelector('#reset').onclick=()=>reset(t.mode);paint();ticker=setInterval(paint,250);
}
function render(){
 if(location.hash==="#water"){location.replace("lake.html");return}
 clearInterval(ticker);
 const page=location.hash.slice(1),g=games[page];
 back.href=g?'#games':'index.html#explore';back.textContent=g?'‹　返回小游戏':'‹　返回探索';
 if(page==='timer')timerPage();
 else if(!g){content.innerHTML='<h1>小游戏</h1>'+Object.entries(games).map(([id,[name,type,,n]])=>'<a class="game-card" style=\'--photo:'+photo(n)+'\' href="'+(id==="water"?"lake.html":"#"+id)+'"><span><b>'+name+'</b></span><i aria-hidden="true">›</i></a>').join('')}
 else{
  content.innerHTML='<h1>'+g[0]+'</h1><p>'+g[2]+'</p>';
  if(page==='memory'){content.insertAdjacentHTML('beforeend','<div id="pair-board"></div><p id="pair-status" role="status"></p>');memoryGame()}
  else{
   content.insertAdjacentHTML('beforeend','<button class="stage" aria-label="浇水"></button><p role="status" id="note"></p>');
   const stage=document.querySelector('.stage'),note=document.querySelector('#note');stage.style.setProperty('--photo',photo(g[3]));
   const steps=['🌰','🌱','🌿','🌷','🌸'],names=['一颗种子','新芽破土','舒展叶片','含苞待放','花开了'];let step=0;
    function grow(){stage.innerHTML='<span class="plant" aria-hidden="true">'+steps[step]+'</span>';note.textContent=names[step];stage.setAttribute('aria-label',step===4?'种下一颗新种子':'浇水')}
    stage.onclick=()=>{step=(step+1)%steps.length;grow()};grow()
  }
 }
 document.title=content.querySelector('h1').textContent+' · 栖心 Flow';window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);render();
