(()=>{
 const main=document.querySelector('#explore-main'),garden=document.querySelector('#garden-view');
 const categories=document.querySelector('#course-categories'),rows=document.querySelector('#course-rows');
 const groups={sleep:'睡前',night:'睡前',focus:'专注',rest:'放松',kind:'自我关怀',morning:'晨间'};
 const art={sleep:2,night:1,focus:3,rest:6,kind:5,morning:7};
 const recordedGroups=['自我关怀','睡前安心','找回专注','减轻压力','慢慢成长'];
 Object.assign(groups,{sleep:'睡前安心',night:'睡前安心',focus:'找回专注',rest:'减轻压力'});
 function openRecording(group,minutes,index){
  pause();
  openModal('<h2 id="dialog-title">'+group+'</h2><p>'+minutes+' 分钟 · 冥想引导</p><audio id="guided-recording" aria-label="'+group+'" controls preload="metadata" style="width:100%"></audio>');
  const audio=document.querySelector('#guided-recording');audio.src='assets/guided/'+String(index).padStart(2,'0')+'.mp3';audio.play().catch(()=>{});
  const observer=new MutationObserver(()=>{if(!audio.isConnected){audio.pause();observer.disconnect()}});
  observer.observe(document.querySelector('#modal-body'),{childList:true});
 }
 function courses(category){
  for(const button of categories.children)button.setAttribute('aria-pressed',String(button.textContent===category));
  rows.replaceChildren();
  recordedGroups.forEach((group,g)=>{
   if(category!=='全部'&&category!==group)return;
   [5,10,15].forEach((minutes,i)=>{
    const b=document.createElement('button');b.className='course-line';
    b.innerHTML='<img alt="" src="assets/quiet/scene-'+[5,2,3,6,7][g]+'.webp"><span><b>'+group+' · '+minutes+' 分钟</b><small>冥想引导</small></span>';
    b.onclick=()=>openRecording(group,minutes,g*3+i+1);rows.append(b);
   });
  });
  for(const p of practices.filter(p=>category==='全部'||groups[p.id]===category)){
   const b=document.createElement('button');b.className='course-line';b.innerHTML='<img alt="" src="assets/quiet/scene-'+(art[p.id]||1)+'.webp"><span><b>'+esc(p.title)+'</b><small>'+esc(p.tag)+' · '+p.minutes+' 分钟</small></span>';b.onclick=()=>select(p);rows.append(b);
  }
 }
 for(const name of ['全部',...new Set([...recordedGroups,...practices.map(p=>groups[p.id]||'其他')])]){const b=document.createElement('button');b.textContent=name;b.onclick=()=>courses(name);categories.append(b)}
 courses('全部');
 const list=garden.querySelector('.sound-list');
 const gardenScenes={
  "溪流与潮汐": [
    "浅溪",
    "湖水轻拍",
    "山间溪流",
    "林中潺潺",
    "潮汐海岸",
    "湖面轻舟"
  ],
  "风过草木": [
    "风过草地",
    "微风",
    "旷野微风"
  ],
  "听雨闻雷": [
    "轻柔细雨",
    "细雨淅沥",
    "林间阵雨",
    "大雨滂沱",
    "远雷雨夜"
  ],
  "林鸟与夜虫": [
    "林间鸟鸣",
    "夏夜虫鸣"
  ],
  "炉火轻响": [
    "炉边暖火",
    "柴火噼啪"
  ],
  "日常一隅": [
    "安静房间",
    "恒定气流",
    "低速吊扇",
    "午后咖啡馆"
  ],
  "琴弦余音": [
    "微光钢琴",
    "月下竖琴",
    "晚风木吉他"
  ]
};
 for(const sound of SOUNDSCAPES.filter(s=>s.id)){
  const b=document.createElement('button');b.className='sound-choice garden-original';b.dataset.sound=SOUNDSCAPE_MAP[sound.id].file;b.setAttribute('aria-pressed','false');b.innerHTML='<img class="catalog-cover" alt="" loading="lazy" src="assets/garden/'+sound.id+'.webp"><span class="sound-play" aria-hidden="true">▷</span><span><strong>'+esc(sound.name)+'</strong></span>';list.append(b);
 }
 const sounds=Array.from(list.children);
 const names=Object.keys(gardenScenes);
 for(const name of names){
  const cards=sounds.filter(b=>gardenScenes[name].includes(b.querySelector('strong').textContent));
  const section=document.createElement('section');section.dataset.purpose=name;
  section.innerHTML='<h3>'+name+'</h3><div class="garden-grid"></div>';
  const rail=section.lastElementChild;rail.tabIndex=0;rail.setAttribute('role','region');rail.setAttribute('aria-label',name+'声音列表');rail.append(...cards);list.append(section);
 }
 const hero=document.createElement('div');
 hero.className='garden-feature';
 const featured=sounds.find(card=>card.querySelector('strong').textContent==='湖水轻拍');
 hero.innerHTML='<div><small>花园选听</small><h3>湖水轻拍</h3></div><button type="button" aria-label="播放湖水轻拍">▷</button>';
 hero.style.backgroundImage='linear-gradient(0deg,rgba(20,45,37,.74),transparent 72%),url("'+featured.querySelector('img').getAttribute('src')+'")';
 list.before(hero);
 const featuredPlay=hero.querySelector('button');
 featuredPlay.onclick=()=>featured.click();
 function syncFeatured(){const on=featured.getAttribute('aria-pressed')==='true';featuredPlay.textContent=on?'Ⅱ':'▷';featuredPlay.setAttribute('aria-label',(on?'暂停':'播放')+'湖水轻拍');featuredPlay.setAttribute('aria-pressed',String(on))}
 new MutationObserver(syncFeatured).observe(featured,{attributes:true,attributeFilter:['aria-pressed']});syncFeatured();
 function showGarden(show){main.hidden=show;garden.hidden=!show;if(!show)garden.querySelector('audio').pause();window.scrollTo(0,0)}
 main.querySelector('.tool-tiles').onclick=e=>{const b=e.target.closest('[data-tool]');if(!b)return;if(b.dataset.tool==='garden')showGarden(true);else select(find(b.dataset.tool))};
 document.querySelector('#garden-back').onclick=()=>{showGarden(false);main.querySelector('[data-tool=garden]').focus()};
})();
