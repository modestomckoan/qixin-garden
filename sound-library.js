(()=>{
 const panel=document.querySelector('#sound-player'),audio=panel.querySelector('audio');
 const list=document.querySelector('.sound-list');
 let current=null;
 function paint(){
   for(const b of list.querySelectorAll(".sound-choice")){
     const playing=b===current&&!audio.paused;
     b.setAttribute('aria-pressed',String(playing));
     b.querySelector('.sound-play').textContent=playing?'Ⅱ':'▷';
   }
 }
 list.addEventListener('click',async e=>{
   const b=e.target.closest('[data-sound]');if(!b)return;
   if(current===b&&!audio.paused){audio.pause();return}
   if(current!==b){current=b;audio.src=b.dataset.sound}
   panel.hidden=false;document.querySelector('#sound-title').textContent=b.querySelector('strong').textContent;
   try{await audio.play()}catch(err){if(err.name!=='AbortError')document.querySelector('#sound-title').textContent='加载失败，点曲目重试'}
 });
 audio.volume=.45;audio.onplay=paint;audio.onpause=paint;
 new MutationObserver(()=>{if(!document.querySelector('#view-explore').classList.contains('active'))audio.pause()}).observe(document.querySelector('#view-explore'),{attributes:true,attributeFilter:['class']});
})();
