const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 真实 AI 后端（Cloudflare Worker）；前端在 GitHub Pages，AI 请求走这个地址
const API_BASE='https://qixin-community.xiaoqiflow.workers.dev';
const SPRITE_BG='https://aka.doubaocdn.com/s/UdEwQfLFs9';
// 开屏入场动画：4.2 秒后自动淡出，点击任意处立即跳过
(function(){
  const splash=document.getElementById('splash'); if(!splash) return;
  if(document.documentElement.classList.contains('direct-explore')){
    splash.remove();
    return;
  }
  window.addEventListener('pagehide',()=>splash.remove(),{once:true});
  let gone=false;
  function hide(){ if(gone)return; gone=true; splash.classList.add('hide'); setTimeout(()=>splash.remove(),1000); }
  splash.addEventListener('click',hide);
  setTimeout(hide,4200);
})();
let state={saved:[],custom:[],sessions:0};try{Object.assign(state,JSON.parse(localStorage.getItem('qixin-flow-v1')||'{}'))}catch{}function persist(){try{localStorage.setItem('qixin-flow-v1',JSON.stringify(state))}catch{toast('本机存储不可用，当前页面仍可继续体验')}}
const INTRO='找到一个舒服的姿势。你可以闭上眼睛，也可以让目光轻轻停在前方。随时可以暂停练习。呼吸保持自然，不必勉强。';const OUTRO='慢慢感受身体与周围的空间。动一动手指，留意房间里的声音。当你准备好了，把这份温柔带回今天。';
const practices=[{id:'rest',file:'assets/guided/rest.mp3',title:'把今天的疲惫，轻轻放下',tag:'日常放松',category:'focus',minutes:5,art:0,source:'original',paragraphs:[INTRO,'感受身体被座椅稳稳承托。把肩膀放低一点，让下颌也松开。此刻，你可以暂时不用回应世界。','留意空气经过鼻尖时的感觉。每次呼气，都给自己留一点空间。不必刻意深呼吸，跟随自然的节奏就好。','今天做完或没有做完的事情，可以先放到一旁。你不需要在这几分钟里解决它们。','如果思绪走远，温柔地说一句：我注意到了。再把注意力放回身体与呼吸。','问问自己，现在有什么简单的需要？一杯水、短暂休息，或一句表达。允许自己认真对待这个需要。',OUTRO]},
{id:'sleep',file:'assets/guided/sleep.mp3',title:'今晚，安心睡个好觉',tag:'睡前陪伴',category:'sleep',minutes:5,art:1,source:'original',paragraphs:[INTRO,'感受床铺承托身体的重量。留意头部、背部和腿部与床面的接触。不必立刻入睡，只是允许休息。','放松眼周和脸颊，让双手自然放在舒服的位置。留意每一次呼吸都在发生。','如果白天的念头出现，对它们说：我看见你们了，明天再来照顾。此刻先陪着自己的身体。','从脚趾到脚踝，慢慢留意身体的感觉。哪里紧绷，就给那里多一点温柔，不必强迫它放松。','允许清醒，也允许困倦。你不需要和任何一种状态对抗。接下来的时间，只是安静地休息。',OUTRO]},
{id:'kind',file:'assets/guided/kind.mp3',title:'你值得，被自己好好爱着',tag:'自我关怀',category:'self',minutes:3,art:2,source:'original',paragraphs:[INTRO,'留意此刻心里的感受。不急着给它名字，也不用判断它应该或不应该存在。','如果愿意，把手轻放在胸口。感受手掌的温度，感受身体仍在认真地陪伴你。','试着对自己说：这些感受都可以被看见。我不必完美，才值得被善待。','想一想，如果最亲近的人有同样的感受，你会如何回应？试着把那句话，也送给自己。','为自己选择一件温柔的小事。它可以很小，却同样值得。',OUTRO]},
{id:'focus',file:'assets/guided/focus.mp3',title:'把注意力，交还此刻',tag:'专注练习',category:'focus',minutes:3,art:1,source:'original',paragraphs:[INTRO,'选一个注意力的落点，可以是鼻尖的触感，或腹部轻微的起伏。','吸气时在心里数一，呼气时数二。慢慢数到十，再从一开始，不必赶。','走神是自然的。每次发现走神，都意味着你重新看见了自己的注意力。','留意眼前一件具体的小事。结束练习后，你可以只做它的第一步。',OUTRO]},
{id:'morning',file:'assets/guided/morning.mp3',title:'给新的一天，一个温柔开场',tag:'晨间唤醒',category:'self',minutes:5,art:2,source:'original',paragraphs:[INTRO,'留意今天的光线与温度。新的一天不要求你立刻充满能量。','慢慢伸展手指，感受肩膀的状态。只在舒适范围内活动。','问问自己：今天我需要怎样照顾自己？答案可以很简单，不必宏大。','给今天选一个温柔的意图。比如更清楚地表达需要，或在忙碌时停下来喝水。','跟着几次自然的呼吸，记住这个意图。它可以陪你开始今天。',OUTRO]},
{id:'night',file:'assets/guided/night.mp3',title:'心事，也可以明天再想',tag:'夜间安放',category:'sleep',minutes:10,art:0,source:'original',paragraphs:[INTRO,'留意今晚身体的状态。也许有些疲惫，也许思绪仍然活跃。它们都可以存在。','想象把今天的待办轻轻写在一张纸上。你可以先把这张纸放在一旁。','此刻无需得出答案，只是让身体得到一点休息。感受地面或床铺的支撑。','念头出现时，试着用一句话回应：现在是休息的时间。然后回到呼吸。','安静地停留一会儿。不必用力放空，只是感受呼吸来来回回。',OUTRO]}];
function renderPoem(element, text) {
  const [verse, credit] = text.split('\n——');
  element.textContent = verse;
  if (credit) {
    const source = document.createElement('cite');
    source.textContent = '\n' + credit;
    element.append(source);
  }
}
const quotes=[
  "我是天空里的一片云，\n偶尔投影在你的波心。\n——徐志摩\n《偶然》",
  "你有你的，\n我有我的，\n方向。\n——徐志摩\n《偶然》",
  "那河畔的金柳，\n是夕阳中的新娘。\n——徐志摩\n《再别康桥》",
  "在康河的柔波里，\n我甘心做一条水草！\n——徐志摩\n《再别康桥》",
  "你是四月早天里的云烟。\n——林徽因\n《你是人间的四月天》",
  "你是一树一树的花开，\n是燕在梁间呢喃。\n——林徽因\n《你是人间的四月天》",
  "夏日的飞鸟来到窗前，\n唱了歌，\n又飞走了。\n——泰戈尔\n《飞鸟集》",
  "秋天的黄叶，\n没有歌声，\n叹息着飘落。\n——泰戈尔\n《飞鸟集》",
  "小小的漂泊者啊，\n把你们的足印留在我的字里吧。\n——泰戈尔\n《飞鸟集》",
  "世界摘下浩瀚的面具，\n来与它所爱的人相见。\n——泰戈尔\n《飞鸟集》",
  "若为错过太阳而流泪，\n也会错过群星。\n——泰戈尔\n《飞鸟集》",
  "沙粒呀，\n别挡住小溪的歌。\n——泰戈尔\n《飞鸟集》",
  "青草寻找大地上的伙伴，\n树木寻找天空中的寂寞。\n——泰戈尔\n《飞鸟集》",
  "海呀，\n你说的是什么？是永远的疑问。\n——泰戈尔\n《飞鸟集》",
  "天空呀，\n你答的是什么？是永远的沉默。\n——泰戈尔\n《飞鸟集》",
  "忧愁在心里静下来，\n像暮色落在寂静的树林。\n——泰戈尔\n《飞鸟集》",
  "花的事业甜美，\n果的事业珍贵，\n让我做绿叶的事业吧。\n——泰戈尔\n《飞鸟集》",
  "露珠对湖水说，\n你是荷叶下的大露珠，\n我是荷叶上的小露珠。\n——泰戈尔\n《飞鸟集》",
  "白云谦逊地立在天边，\n晨光给它披上光彩。\n——泰戈尔\n《飞鸟集》",
  "瀑布唱道，\n我欢喜地献出全部的水，\n虽然口渴的人只需一点。\n——泰戈尔\n《飞鸟集》",
  "风经过我的时候，\n没有问我要去哪里。",
  "袖口晒得暖暖的，\n我把手藏进去。",
  "削坏的苹果，\n转个面，\n还是甜的。",
  "镜子蒙了雾，\n我给里面的人画了一顶帽子。",
  "今天也有人替我留了灯。走近才想起，\n是出门时的自己。",
  "我给自己盛了汤，\n也挑了那只最好看的碗。",
  "旧毛衣的手肘薄了，\n那是我伏案看书的地方。",
  "雨停在睫毛上，\n我眨眨眼，\n它就走了。",
  "今天的我，\n只想在树荫里坐靠窗的位置。",
  "在草稿纸的背面，\n一朵小花开得很随意。",
  "我把名字念慢些，\n像喊一个久别的朋友。",
  "口袋里一颗橘子，\n把整件大衣都染香了。",
  "走累了，\n影子也陪我在台阶上坐了一会儿。",
  "我允许今天的日记，\n只有天气。",
  "门轻轻一推就开了，\n原来我一直可以回来。",
  "我喜欢这双手，\n连它捧不稳水的样子也喜欢。",
  "月亮不赶时间，\n今晚的你也可以。",
  "楼上的脚步停了，\n雨声接着走。",
  "翻过枕头，\n脸颊碰到一小片凉夜。",
  "最后一班车开远，\n街道慢慢听见了蟋蟀。",
  "窗帘留了一指宽，\n够一颗星星看进来。",
  "我把眼镜摘下，\n远处的灯都开成了花。",
  "书签睡在两页纸之间，\n故事在这里等我。",
  "夜色替万物盖上被子，\n也没有忘记你。",
  "一滴水从屋檐落下，\n又过了很久，\n才有第二滴。",
  "月光走到床脚，\n就在那里安顿下来。",
  "河对岸还有一盏灯，\n水里也有一盏。",
  "风把晾衣绳摇了摇，\n像在试一张空吊床。",
  "白天写到一半的句子，\n今晚有了自己的枕头。",
  "黑暗渐渐有了层次，\n我看见窗外那棵树。",
  "夜里醒来，\n听见冰箱轻轻哼着熟悉的调子。",
  "我把今天轻轻放下，\n像一片叶子落回湖面。",
  "铅笔碰到纸，\n房间里有了第一场小雪。",
  "一壶水快开了，\n细小的声音先浮上来。",
  "阳光沿着桌边走，\n刚好走到我的指尖。",
  "把耳朵交给雨，\n能听出瓦片和树叶的分别。",
  "我停在这一页，\n看一个逗号托住半句话。",
  "碗底那一点青花，\n喝完水才看得见。",
  "指尖摸到木纹，\n一条小路通向树的从前。",
  "一只麻雀落下来，\n整根电线轻轻一颤。",
  "剥开橘子的一刻，\n我只闻见橘子。",
  "影子挪了半寸，\n原来午后一直在走。",
  "我数着针脚，\n散开的毛线又成了一行。",
  "一颗米贴在碗边，\n晚饭有了小小的句点。",
  "在嘈杂的车厢里，\n我听清了身边人翻书。",
  "今天的风从左边来，\n左边的袖口先知道。",
  "这一笔写完，\n墨水还亮着。",
  "手心贴着杯壁，\n知道茶正在慢慢变凉。",
  "解开鞋带，\n傍晚从脚背上轻轻漫过。",
  "我把背包搁下，\n椅子接过今天最后一段路。",
  "一声叹息落进风里，\n树叶替它响了一会儿。",
  "皱了的床单上，\n阳光一样躺得平坦。",
  "十字路口亮着红灯，\n我终于看见路旁卖花的人。",
  "雨天走慢些，\n水洼里还有一座倒过来的城。",
  "毛线打结的地方，\n松一松手才看得清。",
  "手掌摊开，\n捏皱的车票也舒展开来。",
  "让没想通的事，\n在茶壶旁边坐一会儿。",
  "今天的风很大，\n我把伞收了，\n进檐下听雨。",
  "一句话到了嘴边，\n我喝了口水，\n它也凉下来。",
  "岸上的草被风压低了一阵，\n又轻轻抬起头。",
  "日历卷起一角，\n露出背后干净的墙。",
  "电梯慢慢往上，\n我把肩膀慢慢放下来。",
  "我绕开那块石头，\n小溪也这样走。",
  "水面的皱纹，\n交给晚风慢慢抚平。",
  "花盆里的新叶，\n起初只是一道浅绿的折痕。",
  "去年够不到的树杈，\n今年擦过我的帽檐。",
  "我认得这条路了，\n从前要问路的那个转角，\n今天有人问我。",
  "学骑车那个下午，\n风第一次从身后赶上来。",
  "有颗种子藏在砖缝里，\n春天替它找到了地址。",
  "旧谱子上写满指法，\n今天手指自己找到了音。",
  "走到桥中间，\n才看见两岸的树都在长。",
  "手织的围巾一头宽一头窄，\n两头都很暖。",
  "我昨天写歪的那个字，\n今天站稳了一点。",
  "青番茄在窗边坐了几天，\n悄悄换了一件红衣裳。",
  "我们栽树那天，\n影子还只够一只猫乘凉。",
  "石阶的中央浅浅凹下去，\n记着许多人寻常的一步。",
  "芽尖顶起一小块泥，\n我蹲下来才看清。",
  "第一次做的面包有点扁，\n掰开时也冒了热气。",
  "我翻到旧本子的末页，\n那时的疑问，\n如今可以轻声回答。",
  "明年的枝条，\n已经在这个冬天留好了芽。"
];let qi=0,medTab='self',filter='all',meTab='custom';let current=null,playing=false,elapsed=0,timer=null,lastSegment=-1,repeat=false,voiceOn=true,ambientOn=true;let audioContext=null,master=null,modalFocus=null,requestController=null;
/* 声音花园 · 真实环境音（CC0 录音，循环背景），与 explore/ 同源 */
const ROOST_AUDIO='https://modestomckoan.github.io/roost/audio/';
const SOUNDSCAPES=[
  {id:'',name:'安静 · 仅人声'},
  {id:'birds',name:'林间鸟鸣'},{id:'stream',name:'山间溪流'},{id:'forest-stream',name:'林中潺潺'},
  {id:'wind',name:'旷野微风'},{id:'night',name:'夏夜虫鸣'},{id:'fire',name:'炉边暖火'},{id:'crackle-fire',name:'柴火噼啪'},
  {id:'rain',name:'细雨淅沥'},{id:'forest-rain',name:'林间阵雨'},{id:'heavy-rain',name:'大雨滂沱'},{id:'thunder-rain',name:'远雷雨夜'},
  {id:'waves',name:'潮汐海岸'},{id:'boat',name:'湖面轻舟'},{id:'cafe',name:'午后咖啡馆'},
  {id:'piano',name:'微光钢琴'},{id:'harp',name:'月下竖琴'},{id:'guitar',name:'晚风木吉他'}
];
const SOUNDSCAPE_MAP=Object.fromEntries(SOUNDSCAPES.map(s=>[s.id,{name:s.name,file:s.id?ROOST_AUDIO+s.id+'.ogg':null}]));
let bgmSrc=null,bgmBuf=null,bgmCurId=null,bgmGain=null,bgmBufferCache=null,voiceGain=null,voiceSource=null,voiceToken=0,audioGraphReady=false;
function bgmVol(){return Math.max(0,Math.min(1,(state.profile&&state.profile.ambientVolume)||.4))*.55;}
/* 统一音频图：人声与背景音都用 AudioBufferSourceNode（解码后由音频引擎直接调度，
   不受 <audio> 元素自动播放/焦点策略限制，解决安卓 WebView 声音互斥与人声被静音）。 */
function ensureAudio(){
  if(audioGraphReady)return;
  if(!audioContext)audioContext=new(window.AudioContext||window.webkitAudioContext)();
  if(!master){master=audioContext.createGain();master.gain.value=0;master.connect(audioContext.destination);[130.81,196,261.63].forEach((frequency,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=frequency;g.gain.value=[.035,.018,.009][i];o.connect(g);g.connect(master);o.start()});}
  if(!voiceGain){voiceGain=audioContext.createGain();voiceGain.gain.value=1;voiceGain.connect(audioContext.destination);}
  if(!bgmGain){bgmGain=audioContext.createGain();bgmGain.gain.value=0;bgmGain.connect(audioContext.destination);}
  if(!bgmBufferCache)bgmBufferCache=new Map();
  audioGraphReady=true;
}
function unlockVoice(){try{ensureAudio();if(audioContext.state==='suspended')audioContext.resume();}catch(e){}}
function getBgmBuffer(id){const f=SOUNDSCAPE_MAP[id]&&SOUNDSCAPE_MAP[id].file;if(!f)return Promise.reject(new Error('no bgm'));if(!bgmBufferCache.has(id))bgmBufferCache.set(id,decodeAudio(f));return bgmBufferCache.get(id);}
function stopBgmSource(){if(bgmSrc){try{bgmSrc.onended=null;bgmSrc.stop();}catch(e){}try{bgmSrc.disconnect();}catch(e){}bgmSrc=null;}}
function setBgm(id){try{ensureAudio();if(audioContext.state==='suspended')audioContext.resume();const f=id&&SOUNDSCAPE_MAP[id]&&SOUNDSCAPE_MAP[id].file;if(!f){bgmCurId=null;stopBgmSource();if(bgmGain)bgmGain.gain.setTargetAtTime(0,audioContext.currentTime,.3);return;}if(id!==bgmCurId){bgmCurId=id;stopBgmSource();getBgmBuffer(id).then(buf=>{if(bgmCurId!==id)return;bgmBuf=buf;if(playing){if(!bgmSrc){const s=audioContext.createBufferSource();s.buffer=buf;s.loop=true;s.connect(bgmGain);s.start();bgmSrc=s;}bgmGain.gain.setTargetAtTime(ambientOn?bgmVol():0,audioContext.currentTime,.6);}}).catch(()=>{});}else if(playing){if(bgmBuf&&!bgmSrc){const s=audioContext.createBufferSource();s.buffer=bgmBuf;s.loop=true;s.connect(bgmGain);s.start();bgmSrc=s;}bgmGain.gain.setTargetAtTime(ambientOn?bgmVol():0,audioContext.currentTime,.6);}else{if(bgmGain)bgmGain.gain.setTargetAtTime(0,audioContext.currentTime,.3);}}catch(e){}}
function stopBgm(){try{bgmCurId=null;stopBgmSource();if(bgmGain)bgmGain.gain.setTargetAtTime(0,audioContext.currentTime,.3);}catch(e){}}
function preloadBgm(id){if(id&&SOUNDSCAPE_MAP[id]&&SOUNDSCAPE_MAP[id].file){try{ensureAudio();getBgmBuffer(id);}catch(e){}}}
function bgmPicker(){openModal(`<div class="eyebrow">SOUND GARDEN · 声音花园</div><h2 id="dialog-title">为这段练习，选一层背景音。</h2><p>真实自然录音与柔和器乐，循环播放。人声引导时会自动压低。</p><div class="bgm-grid">${SOUNDSCAPES.map(s=>`<button type="button" class="bgm-opt${(!current||!current.bgm)&&s.id===''?' on':(current&&current.bgm===s.id)?' on':''}" data-bgm="${s.id}">${s.name}</button>`).join('')}</div>`);document.querySelectorAll('.bgm-opt').forEach(b=>b.onclick=()=>{if(!current){toast('请先生成或打开一段练习');return;}const id=b.dataset.bgm;current.bgm=id;persist&&persist();if(playing){ambient()}else{preloadBgm(id);stopBgm()}closeModal();toast(id?'背景音：'+SOUNDSCAPE_MAP[id].name:'已关闭背景音');});}
function format(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
let toastTimer;function toast(text){$('#toast').textContent=text;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',3500)}
const subpages=new Map();
let currentSubpage=null,subpageSequence=0,originScroll=0;
function displaySubpage(page){
 const outlet=$('#modal-body');
 if(currentSubpage){currentSubpage.scroll=window.scrollY;currentSubpage.nodes.append(...outlet.childNodes)}
 currentSubpage=page;
 document.body.classList.toggle('subpage-active',Boolean(page));
 $('#overlay').classList.toggle('open',Boolean(page));
 document.body.style.overflow=!page&&$('#full-player').classList.contains('open')?'hidden':'';
 if(page){outlet.append(page.nodes);$('#modal-close').focus({preventScroll:true})}
 else if(modalFocus?.isConnected)modalFocus.focus({preventScroll:true});
 window.scrollTo(0,page?page.scroll:originScroll);
}
function openModal(html){
 if(!currentSubpage){originScroll=window.scrollY;modalFocus=document.activeElement}
 const template=document.createElement('template');template.innerHTML=html;
 const title=template.content.querySelector('h2')?.textContent||'详情';
 const replace=currentSubpage?.title===title;
 const id=replace?currentSubpage.id:++subpageSequence;
 const page={id,title,nodes:template.content,scroll:replace?window.scrollY:0};
 subpages.set(id,page);
 if(!replace)history.pushState({qixinSubpage:id},'','#page/'+encodeURIComponent(title));
 displaySubpage(page);
}
function closeModal(){
 if(!currentSubpage)return;
 requestController?.abort();requestController=null;
 displaySubpage(null);
 const view=document.querySelector('.view.active')?.id.replace('view-','')||'home';
 history.replaceState(null,'','#'+view);
}
window.addEventListener('popstate',event=>{
 const page=subpages.get(event.state?.qixinSubpage);
 if(page||currentSubpage){event.stopImmediatePropagation();requestController?.abort();requestController=null;displaySubpage(page||null)}
});
$('#modal-close').onclick=()=>history.back();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(currentSubpage)history.back();else closePlayer()}});
const guidedTitles=[
 ['手放心口，抱抱自己','像对朋友那样对自己','让暖光照进心里'],
 ['从眉心开始放松','把心事放进床边的小篮子','让疲惫顺着身体流走'],
 ['从一数起，跟着呼吸','听见声音，回到呼吸','走神了，再回来就好'],
 ['呼出身体里的紧绷','去心里那个安心的地方','压力是云，你是天空']
];
const recordedCourses=['自我关怀','睡前安心','找回专注','减轻压力','慢慢成长'].flatMap((title,g)=>[5,10,15].map((minutes,i)=>{
 const index=g*3+i+1;
 return {id:'guided-'+index,title:guidedTitles[g]?.[i]??(title+' · '+minutes+' 分钟'),minutes,tag:title,category:['self','sleep','focus','focus','self'][g],art:g%3,source:'recording',paragraphs:[''],file:'assets/guided/'+String(index).padStart(2,'0')+'.mp3'};
}));
function all(){return [...practices,...recordedCourses,...state.custom]}function find(id){return all().find(p=>p.id===id)}
function artStyle(p){return `background-image:url('${SPRITE_BG}');background-position:${p.art===0?'0':p.art===1?'50':'100'}% 50%`}
function card(p){return `<article class="card"><div class="cover" data-play="${esc(p.id)}" role="button" tabindex="0" aria-label="播放${esc(p.title)}"><div class="art" style="${artStyle(p)}"></div><button class="heart ${state.saved.includes(p.id)?'on':''}" data-save="${esc(p.id)}" aria-label="${state.saved.includes(p.id)?'取消收藏':'收藏'}${esc(p.title)}">${state.saved.includes(p.id)?'♥':'♡'}</button><div class="cover-text"><div class="tag">${esc(p.tag||'专属冥想')}</div><h3>${esc(p.title)}</h3><div class="cover-bottom"><span class="time-pill">${p.minutes} MIN</span><button class="play-card" data-play="${esc(p.id)}" aria-label="播放">▶</button></div></div></div><div class="caption"><span>${p.source==='ai'?'AI 定制引导':p.source==='sample'?'示例练习':'原创中文引导'} · ${p.minutes} 分钟</span><span>留一点时间给自己</span></div></article>`}
function render(){ $('#home-cards').innerHTML=practices.slice(0,3).map(card).join('');const libGrid=$('#library-cards');if(libGrid)libGrid.innerHTML=practices.filter(p=>filter==='all'||p.category===filter).map(card).join('');renderMeditate();$('#stat-sessions').textContent=state.sessions;$('#stat-saved').textContent=all().filter(p=>state.saved.includes(p.id)).length;$('#stat-custom').textContent=state.custom.length;const list=meTab==='custom'?state.custom:all().filter(p=>state.saved.includes(p.id));$('#history').innerHTML=list.length?list.map(p=>`<div class="history-row"><div>${esc(p.title)}<small>${p.minutes} 分钟 · ${p.source==='ai'?'AI 定制':p.source==='sample'?'明确标注的示例':'原创练习'}</small></div><button data-play="${esc(p.id)}">聆听 ▶</button></div>`).join(''):`<div class="empty">${meTab==='custom'?'从首页写下一句心事，创建第一段专属冥想。':'还没有收藏。点一下练习上的 ♡，留住喜欢的片刻。'}</div>`;renderPoem($('#affirm-text'),quotes[qi]);if(current)$('#player-favorite').textContent=state.saved.includes(current.id)?'♥':'♡'}
function go(view){$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+view));$$('.dock button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));window.scrollTo({top:0,behavior:'instant'})}
function save(id){state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];persist();render();toast(state.saved.includes(id)?'已收藏，随时回来听':'已取消收藏')}
document.addEventListener('click',e=>{const nav=e.target.closest('[data-view]');if(nav)go(nav.dataset.view);const saveButton=e.target.closest('[data-save]');if(saveButton){save(saveButton.dataset.save);return}const playButton=e.target.closest('[data-play]');if(playButton)select(find(playButton.dataset.play));const prompt=e.target.closest('[data-prompt]');if(prompt){$('#intention').value=prompt.dataset.prompt;customize(prompt.dataset.prompt)}const filterButton=e.target.closest('[data-filter]');if(filterButton){filter=filterButton.dataset.filter;$$('[data-filter]').forEach(b=>b.classList.toggle('active',b===filterButton));render()}const me=e.target.closest('[data-me]');if(me){meTab=me.dataset.me;$$('[data-me]').forEach(b=>b.classList.toggle('active',b===me));render()}if(e.target.closest('[data-action="favorites"]')){meTab='saved';$$('[data-me]').forEach(b=>b.classList.toggle('active',b.dataset.me==='saved'));render();go('me')}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.cover[data-play]')){e.preventDefault();select(find(e.target.dataset.play))}});
let status={configured:false,provider:'待配置'};
async function loadStatus(tries){for(let i=0;i<(tries||3);i++){try{const r=await fetch(API_BASE+'/api/status',{cache:'no-store'});if(!r.ok)throw Error(r.status);const s=await r.json();if(s&&typeof s.configured==='boolean'){status=s;return s;}}catch(e){}await new Promise(r=>setTimeout(r,1600));}return null;}
loadStatus();
$('#intention-form').onsubmit=e=>{e.preventDefault();customize($('#intention').value.trim())};
function customize(intention){openModal(`<div class="eyebrow">CREATE YOUR PERSONAL MEDITATION</div><h2 id="dialog-title">让这一段声音，为你而来。</h2><p>把此刻的需要，变成一段可以聆听的中文正念引导。</p><form id="generate-form"><label for="custom-intention">你的感受或期待</label><textarea id="custom-intention" required maxlength="500">${esc(intention)}</textarea><div class="form-cols"><div><label for="custom-name">希望如何称呼你（选填）</label><input id="custom-name" maxlength="20" placeholder="你的昵称"></div><div><label for="custom-minutes">留给自己的时间</label><select id="custom-minutes"><option value="3">3 分钟</option><option value="5" selected>5 分钟</option><option value="10">10 分钟</option></select></div></div><label for="custom-goal">今天想练习的方向</label><select id="custom-goal"><option>日常放松</option><option>睡前安放</option><option>自我关怀</option><option>专注与清晰</option></select><div class="status" style="margin-top:18px">${status.configured?'模型服务已连接 · '+esc(status.provider):'AI 服务待连接：已准备服务端接口，尚未配置模型密钥。你仍可体验单独标注的示例练习。'}</div><label class="consent"><input type="checkbox" id="consent">我同意将本次输入发送给模型服务，用于生成引导词。请勿填写敏感身份信息。</label><div id="generate-error" role="alert"></div><div class="result-actions"><button class="primary" type="submit" id="generate-button">生成我的专属冥想 ↗</button><button class="pill-btn" type="button" id="sample-button">先听一段示例</button></div></form>`);
$('#sample-button').onclick=()=>{const minutes=Number($('#custom-minutes').value);const goal=$('#custom-goal').value;const base=goal==='睡前安放'?practices[1]:goal==='自我关怀'?practices[2]:goal==='专注与清晰'?practices[3]:practices[0];showResult({...base,id:'sample-'+Date.now(),title:'体验示例 · '+base.title,minutes,source:'sample',tag:'示例体验'})};
$('#generate-form').onsubmit=async e=>{e.preventDefault();const error=$('#generate-error');if(!$('#consent').checked){error.innerHTML='<div class="error">请先确认本次生成的数据使用说明。</div>';return}if(!$('#custom-intention').value.trim())return;const body={intention:$('#custom-intention').value.trim(),name:$('#custom-name').value.trim(),minutes:Number($('#custom-minutes').value),goal:$('#custom-goal').value,consent:true};const button=$('#generate-button');button.disabled=true;$('#sample-button').disabled=true;button.innerHTML='<span class="generation-spinner"></span>正在为你写下……';error.innerHTML='';requestController=new AbortController();try{const r=await fetch(API_BASE+'/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:requestController.signal});const result=await r.json();if(!r.ok)throw Error(result.error||'生成失败，请稍后重试');requestController=null;const p={...result,id:'ai-'+Date.now(),tag:'AI 专属冥想',art:body.goal==='睡前安放'?1:body.goal==='自我关怀'?2:0};state.custom.unshift(p);persist();render();showResult(p)}catch(err){if(err.name!=='AbortError'){error.innerHTML='<div class="error">'+esc(err.message)+'</div>';button.disabled=false;$('#sample-button').disabled=false;button.textContent='重新生成 ↗'}}};}
function showResult(p){openModal(`<div class="eyebrow">${p.source==='ai'?'CREATED FOR YOU · AI 生成':'SAMPLE EXPERIENCE · 示例体验'}</div><h2 id="dialog-title">${esc(p.title)}</h2><p>${p.minutes} 分钟 · ${p.source==='ai'?'根据你的输入生成，建议先阅读后聆听':'原创固定示例，未调用 AI，也未根据输入生成'}</p><div class="script">${esc(p.paragraphs.join('\n\n'))}</div><div class="result-actions"><button class="primary" id="listen-result">开始聆听 ▶</button><button class="pill-btn" id="copy-result">复制引导词</button></div>`);$('#listen-result').onclick=()=>{if(p.source==='sample'&&!state.custom.some(x=>x.id===p.id)){state.custom.unshift(p);persist();render()}closeModal();select(p)};$('#copy-result').onclick=()=>copy(p.paragraphs.join('\n\n'))}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('已复制到剪贴板')}catch{openModal(`<h2 id="dialog-title">长按或选中文字复制</h2><textarea readonly style="height:260px">${esc(text)}</textarea>`);$('#modal-body textarea').select()}}
$('#prev-affirm').onclick=()=>{qi=(qi+quotes.length-1)%quotes.length;render()};$('#next-affirm').onclick=()=>{qi=(qi+1)%quotes.length;render()};$('#copy-affirm').onclick=()=>copy(quotes[qi]);
function renderMeditate(){const grid=$('#meditate-grid');if(!grid)return;if(!grid.children.length)grid.innerHTML='<div class="meditate-empty">这个方向的练习正在为你温柔准备<br>请稍后再来看看</div>';$$('[data-med-tab]').forEach(b=>{const on=b.dataset.medTab===medTab;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on))})}
document.addEventListener('click',e=>{const mt=e.target.closest('[data-med-tab]');if(mt){medTab=mt.dataset.medTab;const grid=$('#meditate-grid');if(grid)grid.innerHTML='';renderMeditate()}});
function openPlayer(){if(!current)return;$('#full-player').classList.add('open');document.body.style.overflow='hidden';$('#close-player').focus()}
function closePlayer(){$('#full-player').classList.remove('open');document.body.style.overflow='';$('#open-player').focus()}
$('#close-player').onclick=closePlayer;$('#open-player').onclick=openPlayer;$('#open-player').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openPlayer()}};
function select(p){if(!p)return;pause();current=p;elapsed=0;lastSegment=-1;lastPhraseKey='';if(!p.file){preloadTTS(p);preloadBgm(p.bgm);unlockVoice()}$('#mini-player').classList.add('visible');$('#player-bg').style.backgroundImage=`linear-gradient(#27352544,#142511cc),url('${SPRITE_BG}')`;$('#player-bg').style.backgroundSize='cover,300% 100%';$('#player-bg').style.backgroundPosition=`center,${p.art===0?0:p.art===1?50:100}% center`;update();openPlayer();start()}
function segment(){if(!current)return 0;return Math.min(current.paragraphs.length-1,Math.floor(elapsed/(current.minutes*60/current.paragraphs.length)))}
let lastPhraseKey='';
function splitSentences(text){if(!text)return [];const m=text.match(/[^。！？；…\.!?;]+[。！？；…\.!?;]?/g);return(m||[text]).map(s=>s.trim()).filter(Boolean);}
function renderPhrase(){const el=$('#player-phrase');if(!el||!current)return;if(current.file){
 const cues=courseCaptions[current.file.split('/').pop().replace(/\.mp3$/,'')]||[];
 const time=elapsed;
 const cue=cues.find(row=>row[0]<=time&&time<row[1]);
 const line=cue?cue[2]:'';
 if(el.textContent!==line)el.textContent=line;
 return;
}const segIdx=segment();const segCount=current.paragraphs.length;const segDur=current.minutes*60/segCount;const p=Math.min(1,Math.max(0,(elapsed-segIdx*segDur)/segDur));const sents=splitSentences(current.paragraphs[segIdx]||'');if(!sents.length){el.textContent='';return;}const weights=sents.map(s=>Math.max(1,(s.match(/[\u4e00-\u9fa5]/g)||[]).length||s.length));const totalW=weights.reduce((a,b)=>a+b,0);let acc=0,cut=sents.length-1;for(let k=0;k<sents.length;k++){if(p<acc+weights[k]/totalW){cut=k;break;}acc+=weights[k]/totalW;}const key=segIdx+'_'+cut;if(key===lastPhraseKey)return;lastPhraseKey=key;el.textContent=sents[cut];el.classList.remove('ph-fade');void el.offsetWidth;el.classList.add('ph-fade');}
function update(){if(!current)return;const duration=current.minutes*60;$('#mini-title').textContent=current.title;$('#elapsed').textContent=format(elapsed);$('#remaining').textContent='−'+format(Math.max(0,duration-elapsed));$('#mini-time').textContent=format(elapsed)+' / '+format(duration);$('#progress').max=duration;$('#progress').value=elapsed;$('#big-play').textContent=$('#mini-play').textContent=playing?'Ⅱ':'▶';$('#big-play').setAttribute('aria-label',playing?'暂停':'播放');$('#mini-play').setAttribute('aria-label',playing?'暂停':'播放');$('#player-favorite').textContent=state.saved.includes(current.id)?'♥':'♡';renderPhrase();}
function ambient(){try{if(!audioContext){audioContext=new(window.AudioContext||window.webkitAudioContext)();master=audioContext.createGain();master.gain.value=0;master.connect(audioContext.destination);[130.81,196,261.63].forEach((frequency,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=frequency;g.gain.value=[.035,.018,.009][i];o.connect(g);g.connect(master);o.start()})}audioContext.resume();if(current&&current.bgm){master.gain.setTargetAtTime(0,audioContext.currentTime,.3);setBgm(current.bgm)}else{stopBgm();const quiet=isAiPractice(current);master.gain.setTargetAtTime(!quiet&&ambientOn?.7:0,audioContext.currentTime,.3)}}catch{toast('当前设备无法播放底音，可继续阅读引导词')}}
const AUDIO_BASE='assets/audio/';
const AUDIO_SRC={};
function stopVoiceAudio(){voiceToken++;if(voiceSource){try{voiceSource.onended=null;voiceSource.stop();}catch(e){}try{voiceSource.disconnect();}catch(e){}voiceSource=null;}}
/* ===== IndexedDB 人声持久化缓存 =====
   把合成好的人声存到本机，刷新页面或重开 App 后，同一段引导词直接读本地、
   不再请求语音合成、不重复花钱。环境不支持时自动退回纯内存/在线模式。 */
const TTS_DB='qixin-tts-cache', TTS_STORE='clips';
let ttsDBPromise=null;
function ttsDB(){
  if(!ttsDBPromise){
    ttsDBPromise=new Promise(resolve=>{
      if(!('indexedDB' in window)){resolve(null);return;}
      const req=indexedDB.open(TTS_DB,1);
      req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(TTS_STORE))db.createObjectStore(TTS_STORE);};
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>resolve(null);
    });
  }
  return ttsDBPromise;
}
function idbGet(key){return ttsDB().then(db=>new Promise(resolve=>{
  if(!db){resolve(null);return;}
  const rq=db.transaction(TTS_STORE,'readonly').objectStore(TTS_STORE).get(key);
  rq.onsuccess=()=>resolve(rq.result||null);rq.onerror=()=>resolve(null);
}));}
function idbPut(key,val){return ttsDB().then(db=>new Promise(resolve=>{
  if(!db){resolve();return;}
  const tx=db.transaction(TTS_STORE,'readwrite');
  tx.objectStore(TTS_STORE).put(val,key);
  tx.oncomplete=()=>resolve();tx.onerror=()=>resolve();
}));}
const ttsCache=new Map();
const clipCache=new Map();
function isAiPractice(p){return !!(p&&(p.source==='ai'||(typeof p.id==='string'&&p.id.startsWith('ai-'))));}
function decodeAudio(url){ensureAudio();return fetch(url).then(r=>{if(!r.ok)throw Error('audio '+r.status);return r.arrayBuffer();}).then(ab=>new Promise((res,rej)=>{try{audioContext.decodeAudioData(ab,res,rej);}catch(e){rej(e);}}));}
function ttsBuffer(text){
  if(!ttsCache.has(text)){
    const p=(async()=>{
      const decode=ab=>new Promise((res,rej)=>{try{ensureAudio();audioContext.decodeAudioData(ab,res,rej);}catch(e){rej(e);}});
      // 1) 本机持久化缓存命中（刷新/重开后仍在）：直接解码本地录音，不再花钱
      const saved=await idbGet(text);
      if(saved)return decode(saved);
      // 2) 未命中：请求语音合成（只有这一步才花钱）。带 12 秒超时，连不上就快速失败走兜底
      const ttsCtrl=new AbortController();
      const ttsTimer=setTimeout(()=>ttsCtrl.abort(),12000);
      const ab=await fetch(API_BASE+'/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:ttsCtrl.signal}).then(r=>{if(!r.ok)throw Error('tts '+r.status);return r.arrayBuffer();}).finally(()=>clearTimeout(ttsTimer));
      // 复制一份存本机（decodeAudioData 会消费原始 buffer，故先复制）
      idbPut(text,ab.slice(0)).catch(()=>{});
      return decode(ab);
    })().catch(e=>{ttsCache.delete(text);throw e;});
    ttsCache.set(text,p);
  }
  return ttsCache.get(text);
}
function clipBuffer(clip){const url=AUDIO_BASE+clip+'.mp3';if(!clipCache.has(clip))clipCache.set(clip,decodeAudio(url));return clipCache.get(clip);}
function preloadTTS(p){if(isAiPractice(p)&&p.paragraphs&&p.paragraphs[0])ttsBuffer(p.paragraphs[0]);}
function deviceSpeak(i,rate,volume){if(!('speechSynthesis'in window))return;stopVoiceAudio();window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(current.paragraphs[i]);u.lang='zh-CN';u.rate=rate||.8;if(volume!=null)u.volume=volume;const voices=window.speechSynthesis.getVoices();const v=voices.find(v=>v.voiceURI===voiceChoice)||voices.find(v=>v.lang.startsWith('zh'));if(v)u.voice=v;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('设备语音暂不可用，可跟随屏幕阅读练习')};window.speechSynthesis.speak(u);}
function playVoiceBuffer(buffer,offset,volume,myToken){if(!audioContext||!voiceGain)return;if(myToken!==undefined&&myToken!==voiceToken)return;if(voiceSource){try{voiceSource.onended=null;voiceSource.stop();}catch(e){}try{voiceSource.disconnect();}catch(e){}voiceSource=null;}const src=audioContext.createBufferSource();src.buffer=buffer;src.connect(voiceGain);voiceGain.gain.value=volume!=null?volume:1;voiceSource=src;const off=Math.max(0,Math.min(offset||0,buffer.duration-.05));try{src.start(0,off);}catch(e){}}
function playVoiceSegment(i,offset,rate,volume){if('speechSynthesis'in window)window.speechSynthesis.cancel();const myToken=++voiceToken,seg=i;const clip=AUDIO_SRC[current.id]&&AUDIO_SRC[current.id][i];const bufP=clip?clipBuffer(clip):(isAiPractice(current)?ttsBuffer(current.paragraphs[i]):null);if(!bufP){if(seg===lastSegment)deviceSpeak(seg,rate,volume);return;}bufP.then(buf=>{if(!current||seg!==lastSegment||myToken!==voiceToken)return;playVoiceBuffer(buf,offset,volume,myToken);if(!clip&&current.paragraphs[i+1])ttsBuffer(current.paragraphs[i+1]);}).catch(()=>{if(seg===lastSegment&&myToken===voiceToken)deviceSpeak(seg,rate,volume);});}
function aiSpeak(i,rate,volume){playVoiceSegment(i,0,rate,volume);}
function speak(){if(current?.file||practices.includes(current))return;const i=segment();if(i===lastSegment)return;lastSegment=i;if(!voiceOn)return;const r=state.profile?state.profile.rate:.8,v=state.profile?state.profile.volume:1;const clip=AUDIO_SRC[current.id]&&AUDIO_SRC[current.id][i];if(clip||isAiPractice(current)){playVoiceSegment(i,0,r,v);}else{deviceSpeak(i,r,v);}}
function start(){if(!current)return;if(elapsed>=current.minutes*60)elapsed=0;playing=true;ambient();speak();clearInterval(timer);timer=setInterval(()=>{elapsed++;if(elapsed>=current.minutes*60){state.sessions++;persist();render();if(repeat){elapsed=0;lastSegment=-1;lastPhraseKey='';speak()}else{pause();toast('练习完成。谢谢你把这段时间留给自己。')}}else speak();update()},1000);update()}
function pause(){playing=false;clearInterval(timer);if('speechSynthesis'in window)window.speechSynthesis.cancel();stopVoiceAudio();if(master)master.gain.setTargetAtTime(0,audioContext.currentTime,.3);stopBgm();update()}
function toggle(){if(playing){pause()}else{unlockVoice();start()}}$('#mini-play').onclick=toggle;$('#big-play').onclick=toggle;$('#mini-close').onclick=()=>{pause();$('#mini-player').classList.remove('visible')};function seek(n){if(!current)return;elapsed=Math.min(current.minutes*60-1,Math.max(0,n));lastSegment=-1;lastPhraseKey='';if(playing)speak();update()}$('#back').onclick=()=>seek(elapsed-10);$('#forward').onclick=()=>seek(elapsed+10);$('#progress').oninput=e=>seek(Number(e.target.value));$('#repeat').onclick=()=>{repeat=!repeat;$('#repeat').setAttribute('aria-pressed',repeat);$('#repeat').style.opacity=repeat?'1':'.5';toast(repeat?'循环播放已开启':'循环播放已关闭')};$('#ambient-toggle').onclick=()=>{ambientOn=!ambientOn;$('#ambient-toggle').setAttribute('aria-pressed',ambientOn);$('#ambient-toggle').style.opacity=ambientOn?'1':'.5';if(playing)ambient();else{if(master)master.gain.setTargetAtTime(0,audioContext.currentTime,.3);stopBgm()}};$('#voice-toggle').onclick=()=>{voiceOn=!voiceOn;$('#voice-toggle').textContent=voiceOn?'人声已开启':'人声已关闭';$('#voice-toggle').setAttribute('aria-pressed',voiceOn);if(!voiceOn){if('speechSynthesis'in window)window.speechSynthesis.cancel();stopVoiceAudio();}lastSegment=-1;if(playing&&voiceOn)speak()};$('#player-favorite').onclick=()=>{if(current)save(current.id)};$('#read-script').onclick=()=>{if(current)openModal(`<div class="eyebrow">YOUR MEDITATION SCRIPT</div><h2 id="dialog-title">${esc(current.title)}</h2><p>${current.source==='ai'?'AI 生成内容':'原创引导词'} · 段落之间可以安静停留</p><div class="script">${esc(current.paragraphs.join('\n\n'))}</div>`)};$('#copy-script').onclick=()=>{if(current)copy(current.paragraphs.join('\n\n'))};$('#bgm-picker').onclick=()=>bgmPicker();
let voiceChoice='';$('#voice-settings').onclick=()=>{const voices='speechSynthesis'in window?window.speechSynthesis.getVoices().filter(v=>v.lang.startsWith('zh')):[];openModal(`<div class="eyebrow">CHOOSE YOUR VOICE</div><h2 id="dialog-title">选一份听着舒服的陪伴。</h2><p>使用设备浏览器提供的中文语音，不同设备的声音与可用性可能不同。没有中文声音时，可以阅读引导词，配合环境底音练习。</p><label for="voice-choice">中文声音</label><select id="voice-choice"><option value="">设备默认中文声音</option>${voices.map(v=>`<option value="${esc(v.voiceURI)}">${esc(v.name)}</option>`).join('')}</select><button class="primary" id="save-voice">使用这个声音</button>`);$('#voice-choice').value=voiceChoice;$('#save-voice').onclick=()=>{voiceChoice=$('#voice-choice').value;closeModal();toast('声音已更新');lastSegment=-1;if(playing)speak()}};
let breathTimer=null,breathSeconds=0;$('#breath-start').onclick=()=>{if(breathTimer){stopBreath();return}breathSeconds=0;$('#breath-orb').classList.add('running');$('#breath-orb').textContent='吸气';$('#breath-start').textContent='结束练习';$('#breath-hint').textContent='自然呼吸，无需屏息 · 60 秒';breathTimer=setInterval(()=>{breathSeconds++;$('#breath-orb').textContent=breathSeconds%8<4?'吸气':'呼气';$('#breath-hint').textContent='自然呼吸，无需屏息 · '+(60-breathSeconds)+' 秒';if(breathSeconds>=60){stopBreath();state.sessions++;persist();render();toast('一分钟完成，带着这份安静继续吧')}},1000)};function stopBreath(){clearInterval(breathTimer);breathTimer=null;$('#breath-orb').classList.remove('running');$('#breath-orb').textContent='呼吸';$('#breath-start').textContent='开始一分钟练习 ↗';$('#breath-hint').textContent='不用做得更好，只要回到当下。'}
$('#clear-data').onclick=()=>{openModal('<h2 id="dialog-title">清除本机记录？</h2><p>将删除收藏、专属引导词与完成次数。此操作无法恢复。</p><button class="primary" id="confirm-clear">确认清除</button>');$('#confirm-clear').onclick=()=>{pause();current=null;state={saved:[],custom:[],sessions:0};persist();render();$('#mini-player').classList.remove('visible');closeModal();toast('本机记录已清除')}};
$('#privacy').onclick=()=>openModal('<div class="eyebrow">PRIVACY & GENERATION</div><h2 id="dialog-title">让陪伴，清晰而安心。</h2><p>栖心 Flow 是独立创作的中文正念网页，与 Stella 无关联。示例与预设练习均为原创固定内容，只有成功调用模型服务返回的内容才标记为「AI 定制」。</p><p>AI 生成前，需要你同意把本次感受、昵称、方向与时长发送到站点所配置的模型服务。站点程序不写入服务器数据库，模型服务和托管平台可能依各自政策处理请求及日志。请避免填写敏感身份信息。</p><p>收藏、生成结果和练习次数保存在本机浏览器。可在「我的」清除。设备语音服务由浏览器或系统提供，处理方式取决于设备设置。</p><p>这是产品体验版本，尚无账号或付费功能。本产品用于日常正念放松，不提供诊断、治疗或现实结果保证。</p>');
window.addEventListener('pagehide',()=>{pause();stopBreath()});render();
