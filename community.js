(()=>{
const c$=s=>document.querySelector(s);const c$$=s=>[...document.querySelectorAll(s)];
const svg='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7" r="3.2"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M16 4a3 3 0 0 1 0 6M19 14a6 6 0 0 1 3 5v2"/></svg>';
const communityButton=document.createElement('button');communityButton.dataset.view='community';communityButton.innerHTML=svg+'同频';$('.dock [data-view="affirm"]').before(communityButton);
$('.header-right').innerHTML='<span class="community-preview-label">交互预览 · 示例社区</span><button class="pill-btn" id="headband-connect">接入头环</button><button class="community-avatar header-avatar" id="community-profile" aria-label="我的社区主页">我</button>';
const section=document.createElement('section');section.id='view-community';section.className='view';section.innerHTML=`

<div class="community-layout"><div class="community-main"><div class="community-toolbar" id="community-toolbar"><div class="community-feed-tabs" role="tablist" aria-label="社区内容"><button data-feed="following" role="tab" aria-selected="false">关注</button><button class="active" data-feed="discover" role="tab" aria-selected="true">发现</button><button data-feed="checkin" role="tab" aria-selected="false">打卡</button></div><label class="community-search"><span>⌕</span><input id="community-search" placeholder="搜感受、话题或伙伴" aria-label="搜索社区"></label><button class="primary compose-desktop" data-compose>＋ 发布</button></div>
<div class="community-topics" id="topic-pills"></div><div class="feed-status" id="feed-status" role="status"></div><div class="community-feed" id="community-feed"></div><div class="community-end">一屏生活，一点共鸣。<span>慢慢看，不用赶。</span></div></div>
</div><button class="community-fab" data-compose aria-label="发布一篇社区笔记">＋</button>`;
$('#view-affirm').before(section);
const seed=[
{id:'p1',author:'小满慢慢来',uid:'u1',initial:'满',tone:'sage',art:0,shape:'tall',title:'把手机放远一点，原来五分钟可以这么长。',text:'今天下班后没有马上刷手机，坐在窗边听完了一段五分钟的引导。\n\n中间还是走神了好几次，但这一次没有责怪自己。听到「再回来就好」的时候，真的松了一口气。\n\n原来练习不是一直专注，而是一次次发现自己走远，再温柔地回来。',topic:'我的安静角落',likes:128,kind:'photo',date:'示例 · 今天',comments:[{name:'晚风有信',text:'「再回来就好」，我也想把这句话送给自己。'},{name:'听雨的小树',text:'窗边这个角落看着就很安静。'}]},
{id:'p2',author:'一颗松果',uid:'u2',initial:'松',tone:'olive',kind:'quote',quote:'今天没有变得更厉害，\n但我对自己\n温柔了一点。',title:'不再把冥想，变成另一张待办清单。',text:'以前一断打卡就觉得前面的努力都白费了。这周试着放下连续天数，想练的时候就回来。\n\n今天只坐了三分钟，也想认真说一句：这三分钟，很好。',topic:'与情绪相处',likes:86,shape:'short',art:8,date:'示例 · 今天',comments:[{name:'小岛',text:'不用为休息也打分，记住了。'}]},
{id:'p3',author:'晚风有信',uid:'u3',initial:'晚',tone:'blue',art:13,shape:'medium',title:'睡不着的那晚，我先允许自己醒着。',text:'没有逼自己马上睡着，只是把灯调暗，听完一段睡前练习。\n\n不去看时间，摸一摸被子的纹理，告诉自己：即使现在还醒着，也可以先休息。\n\n这是我的个人体验，不是睡眠建议。如果你也有相似的时刻，希望你今晚能对自己温柔一点。',topic:'睡前五分钟',likes:203,kind:'photo',date:'示例 · 昨天',comments:[{name:'阿禾',text:'不和自己较劲，真的需要慢慢练。'}]},
{id:'p4',author:'阿禾',uid:'u4',initial:'禾',tone:'sand',art:4,shape:'medium',title:'早起十分钟，不为了自律，只想听听风。',text:'路过楼下的小竹林，停下来感受了一会儿风。\n\n没有特别的感悟，就是发现：平时一直赶路，原来错过了这么多声音。\n\n今天的小进步，是认真听见了一阵风。',topic:'微小的好',likes:64,kind:'photo',date:'示例 · 今天',comments:[]},
{id:'p5',author:'听雨的小树',uid:'u5',initial:'树',tone:'sage',art:2,shape:'short',title:'给自己泡一杯茶，也是一种认真生活。',text:'把水烧开、等茶慢慢舒展、感受杯子的温度。\n\n今天没有正式坐下来冥想，就从这一杯茶开始照顾自己吧。',topic:'我的安静角落',likes:97,kind:'photo',date:'示例 · 昨天',comments:[{name:'小满慢慢来',text:'这也算我的一种日常正念了。'}]},
{id:'p6',author:'慢半拍的阿宁',uid:'u6',initial:'宁',tone:'peach',kind:'checkin',minutes:5,quote:'给今天的自己，\n一小段不被打扰的时间。',title:'第一个五分钟，完成。没有想象中那么难。',text:'第一次认真跟完一段引导。最喜欢的部分，是最后重新听见房间里的声音。\n\n不立大目标了，明天如果愿意，再来一小段。',topic:'新手练习室',likes:42,shape:'medium',art:6,date:'示例 · 今天',comments:[{name:'一颗松果',text:'欢迎，按自己的节奏来就好。'}]},
{id:'p7',author:'小岛',uid:'u7',initial:'岛',tone:'blue',art:12,shape:'tall',title:'一个人的周末，给心情留一点空白。',text:'找了一张能看见远处的长椅，什么也没做。\n\n原本觉得一个人出门有点孤单，后来发现，独处的感觉也会一点点变化。\n\n今天先不急着定义它。',topic:'与情绪相处',likes:115,kind:'photo',date:'示例 · 昨天',comments:[]},
{id:'p8',author:'拾光',uid:'u8',initial:'光',tone:'sand',kind:'checkin',minutes:3,quote:'一次呼吸，\n也是一次重新开始。',title:'开会前的三分钟，把自己轻轻接住。',text:'今天会议很多，中间留了三分钟感受脚下的地面。\n\n问题没有消失，但我愿意先把注意力放在眼前的一步。\n\n记录这个普通又有点不同的下午。',topic:'微小的好',likes:58,shape:'short',art:3,date:'示例 · 今天',comments:[]}
];
let cs={liked:[],saved:[],followed:[],posts:[],comments:{},checkins:[],hidden:[]};try{Object.assign(cs,JSON.parse(localStorage.getItem('qixin-community-preview-v1')||'{}'))}catch{}let feed='discover',topic='全部',query='',activePost=null;
function persistCommunity(){try{localStorage.setItem('qixin-community-preview-v1',JSON.stringify(cs))}catch{toast('本机空间不足，本次互动暂未保存')}}
const key=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
function posts(){return[...cs.posts,...seed].filter(p=>!cs.hidden.includes(p.id)).map(p=>p.uid==='me'&&state.profile?.name?{...p,author:state.profile.name,initial:Array.from(state.profile.name)[0]}:p)}function post(id){return posts().find(p=>p.id===id)}function comments(p){return [...(p.comments||[]),...(cs.comments[p.id]||[])]}function totalLikes(p){return p.likes+(cs.liked.includes(p.id)?1:0)}
const avatarKey='qixin.community.avatar';
function avatarImage(){const src=localStorage.getItem(avatarKey)||'';return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src)?'<img alt="" src="'+src+'" class="personal-avatar-image">':''}
function refreshAvatar(){$('#me-photo').innerHTML=avatarImage();const el=$('#community-profile');el.innerHTML=avatarImage()||'我';el.setAttribute('aria-label','我的主页与头像设置')}
refreshAvatar();
const nameButton=$('#me-display-name'),nameForm=$('#me-name-form'),nameInput=$('#me-nickname');
function showName(){nameButton.textContent=state.profile?.name||'我';nameButton.setAttribute('aria-label',nameButton.textContent+'，点击编辑昵称');nameButton.hidden=false;nameForm.hidden=true}
function syncName(){showName();renderCommunity()}
showName();
$('#me-camera').onclick=()=>$('#me-photo-file').click();
nameButton.onclick=()=>{nameInput.value=state.profile?.name||'';nameButton.hidden=true;nameForm.hidden=false;nameInput.focus();nameInput.select()};
function finishName(save,returnFocus){
 if(nameForm.hidden)return;
 const value=nameInput.value.trim();
 if(save&&value!==(state.profile.name||'')){
  state.profile.name=value;persist();render();syncName();toast('昵称已保存');
 }else showName();
 if(returnFocus)nameButton.focus({preventScroll:true});
}
let composingName=false;
nameInput.oncompositionstart=()=>{composingName=true};
nameInput.oncompositionend=()=>{composingName=false};
nameInput.onkeydown=e=>{
 if(composingName||e.isComposing||e.keyCode===229)return;
 if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();finishName(e.key==='Enter',true)}
};
nameInput.onblur=()=>{if(!nameForm.hidden)finishName(true,false)};
nameForm.onsubmit=e=>{e.preventDefault();if(!composingName)finishName(true,true)};
document.addEventListener('profile-name-updated',syncName);
document.addEventListener('change',async event=>{
 const input=event.target;if(!['me-photo-file','personal-avatar-file'].includes(input.id)||!input.files.length)return;
 const url=URL.createObjectURL(input.files[0]);
 try{const img=new Image();img.src=url;await img.decode();
 const size=Math.min(img.naturalWidth,img.naturalHeight),canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#f5f6ef';ctx.fillRect(0,0,256,256);ctx.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,256,256);
 localStorage.setItem(avatarKey,canvas.toDataURL('image/jpeg',.86));refreshAvatar();renderCommunity();if(input.id==='personal-avatar-file')myCommunity();toast('头像已保存');
 }catch{toast('头像保存失败，请尝试较小的 JPG、PNG 或 WebP 图片')}finally{URL.revokeObjectURL(url);input.value=''}
});
function avatar(p,small=false){return `<span class="community-avatar ${p.tone||'sage'}${small?' small':''}">${(p.uid==='me'&&avatarImage())||esc(p.initial)}</span>`}
function card(p){return `<article class="community-post" tabindex="0" role="button" data-post="${esc(p.id)}" aria-label="阅读：${esc(p.title)}"><div class="post-cover ${p.shape} ${p.kind} ${p.tone||''}"${p.kind==='photo'?` style="background-image:url('${p.image||CARD_IMAGES[p.art]}')"`:''}>${p.kind==='photo'?`<span class="post-image-topic">${p.topic==='睡前五分钟'?'☾':'✧'} ${esc(p.topic)}</span>`:p.kind==='quote'?`<span class="cover-kicker">A NOTE TO MYSELF</span><div class="cover-quote">${esc(p.quote)}</div><span class="quote-leaf">♧</span>`:`<span class="cover-kicker">MY MINDFUL MOMENT</span><div class="checkin-number">${p.minutes}<span>MIN</span></div><span class="checkin-cover-line">今天的练习，完成。</span><span class="checkin-sticker">✧ 与自己好好相处</span>`}<button class="post-bookmark ${cs.saved.includes(p.id)?'on':''}" data-post-save="${esc(p.id)}" aria-label="${cs.saved.includes(p.id)?'取消收藏':'收藏'}笔记">${cs.saved.includes(p.id)?'▣':'▢'}</button></div><div class="post-content"><span class="post-topic"># ${esc(p.topic)}</span><h3>${esc(p.title)}</h3><div class="post-author-row"><button class="post-author" data-author="${esc(p.uid)}">${avatar(p,true)}<span>${esc(p.author)}</span></button><button class="post-like ${cs.liked.includes(p.id)?'on':''}" data-post-like="${esc(p.id)}" aria-label="${cs.liked.includes(p.id)?'取消点赞':'点赞'}">${cs.liked.includes(p.id)?'♥':'♡'} <span>${totalLikes(p)}</span></button></div></div></article>`}
function renderCommunity(){const topics=['全部','我的安静角落','睡前五分钟','与情绪相处','新手练习室','微小的好'];$('#topic-pills').innerHTML=topics.map(t=>`<button class="community-topic-pill ${t===topic?'active':''}" data-topic="${t}">${t==='全部'?'为你推荐':'# '+t}</button>`).join('');const list=posts().filter(p=>(feed!=='following'||cs.followed.includes(p.uid))&&(feed!=='checkin'||p.kind==='checkin')&&(topic==='全部'||p.topic===topic)&&(!query||[p.title,p.text,p.author,p.topic].join(' ').includes(query)));$('#community-feed').innerHTML=list.length?list.map(card).join(''):`<div class="community-empty"><span>♧</span><h3>${feed==='following'?'先认识一位同频的朋友。':'这里暂时安静了一点。'}</h3><p>${feed==='following'?'在笔记详情里关注喜欢的作者，他们的分享就会出现在这里。':'试试其他话题，或者分享你的第一个片刻。'}</p><button class="pill-btn" id="reset-community-feed">去发现一些共鸣 ↗</button></div>`;$('#feed-status').textContent=query?'找到 '+list.length+' 篇相关分享':topic==='全部'?'':('# '+topic+' · '+list.length+' 篇分享');c$$('[data-feed]').forEach(b=>{b.classList.toggle('active',b.dataset.feed===feed);b.setAttribute('aria-selected',String(b.dataset.feed===feed))});}
function like(id){cs.liked=cs.liked.includes(id)?cs.liked.filter(x=>x!==id):[...cs.liked,id];persistCommunity();renderCommunity();syncDetail()}function bookmark(id){cs.saved=cs.saved.includes(id)?cs.saved.filter(x=>x!==id):[...cs.saved,id];persistCommunity();renderCommunity();syncDetail();toast(cs.saved.includes(id)?'已留在你的社区收藏':'已取消收藏')}
function follow(uid){cs.followed=cs.followed.includes(uid)?cs.followed.filter(x=>x!==uid):[...cs.followed,uid];persistCommunity();renderCommunity();syncDetail()}
function syncDetail(){document.querySelectorAll('#note-reader article').forEach(article=>{const p=post(article.dataset.note);if(!p)return;const $=selector=>article.querySelector(selector);$('[data-reader="detail-like"]').textContent=(cs.liked.includes(p.id)?'♥ ':'♡ ')+totalLikes(p);$('[data-reader="detail-save"]').textContent=cs.saved.includes(p.id)?'▣ 已收藏':'▢ 收藏';$('[data-reader="detail-follow"]').textContent=cs.followed.includes(p.uid)?'已关注':'＋ 关注';$('[data-reader="detail-follow"]').classList.toggle('following',cs.followed.includes(p.uid));$('[data-reader="detail-comments"]').innerHTML=comments(p).map(c=>`<div class="comment-row"><span class="comment-avatar">${esc(c.name.slice(0,1))}</span><div><b>${esc(c.name)}</b><p>${esc(c.text)}</p></div></div>`).join('')||'<div class="comments-empty">留下第一句温柔的回应吧。</div>';$('[data-reader="comment-count"]').textContent=comments(p).length+' 条回应'})}

let readerY=0;
function closeReader(){
 const reader=document.getElementById('note-reader');if(!reader)return;
 reader.remove();document.body.classList.remove('reading-notes');window.scrollTo(0,readerY);
}
window.addEventListener('popstate',closeReader);
function detail(id){
 const first=post(id);if(!first)return;
 closeModal();readerY=window.scrollY;
 const visible=Array.from(document.querySelectorAll('#community-feed [data-post]'),el=>el.dataset.post);
 const rest=visible.filter(note=>note!==id);
 const index=visible.indexOf(id);if(index>0)rest.push(...rest.splice(0,index));
 const reader=document.createElement('main');reader.id='note-reader';reader.innerHTML='<header><button type="button" aria-label="返回帖子列表">‹　返回</button></header>';
 document.body.append(reader);document.body.classList.add('reading-notes');history.pushState({noteReader:true},'','');
 reader.querySelector('button').onclick=()=>history.back();
 for(const note of [id,...rest]){const p=post(note);if(p)appendNote(reader,p)}
 syncDetail();window.scrollTo(0,0);reader.querySelector('button').focus({preventScroll:true});
}
function appendNote(reader,p){
 const article=document.createElement('article');article.dataset.note=p.id;reader.append(article);
 const $=selector=>article.querySelector(selector);
 article.innerHTML=`<div class="community-detail"><div class="detail-author">${avatar(p)}<div><b>${esc(p.author)}</b><small>${esc(p.date)}</small></div><button class="detail-follow" data-reader="detail-follow"></button></div>${p.kind==='photo'?`<div class="detail-image" style="background-image:url('${p.image||CARD_IMAGES[p.art]}')"></div>`:`<div class="detail-quote ${p.tone}">${p.kind==='checkin'?`<b>${p.minutes}<small> MIN</small></b><span>今天的练习，完成。</span>`:esc(p.quote)}</div>`}<h2>${esc(p.title)}</h2><div class="detail-body">${esc(p.text)}</div><button class="post-topic detail-topic" data-detail-topic="${esc(p.topic)}"># ${esc(p.topic)}</button><div class="detail-actions"><button data-reader="detail-like"></button><button data-reader="detail-save"></button><button data-reader="detail-share">↗ 分享</button><button data-reader="detail-more" aria-label="更多操作">⋯</button></div><div class="comments-heading"><h3>听听大家怎么说</h3><span data-reader="comment-count"></span></div><div data-reader="detail-comments"></div><form class="comment-form" data-reader="comment-form"><input data-reader="comment-input" aria-label="写一条回应" placeholder="真诚地回应，比完美的建议更重要……" maxlength="300" required><button type="submit">发送 ↑</button></form><p class="local-preview-note">互动仅保存在本机，预览内容不会公开发布。</p></div>`;$('[data-reader="detail-like"]').onclick=()=>like(p.id);$('[data-reader="detail-save"]').onclick=()=>bookmark(p.id);$('[data-reader="detail-follow"]').onclick=()=>follow(p.uid);$('[data-reader="comment-form"]').onsubmit=e=>{e.preventDefault();const text=$('[data-reader="comment-input"]').value.trim();if(!text)return;cs.comments[p.id]=[...(cs.comments[p.id]||[]),{name:'我',text}];persistCommunity();syncDetail();$('[data-reader="comment-input"]').value='';toast('回应已保存在本机预览')};$('[data-reader="detail-share"]').onclick=()=>copy('想与你分享：'+p.title+'\n'+p.text+'\n\n栖心 Flow · 社区示例');$('[data-reader="detail-more"]').onclick=()=>{openModal(`<h2 id="dialog-title">管理这条笔记</h2><p>在此预览中，你可以选择不再显示这条内容。</p><button class="primary" id="hide-this-post">不再显示这条笔记</button>`);document.querySelector('#hide-this-post').onclick=()=>{cs.hidden.push(p.id);persistCommunity();renderCommunity();closeModal();article.remove();if(!reader.querySelector('article'))history.back();toast('已在本机隐藏')}};}
const baseModal=openModal;openModal=function(html){$('.modal').classList.remove('community-detail-modal');baseModal(html)};
function author(uid){const p=posts().find(p=>p.uid===uid);if(!p)return;openModal(`<div class="community-profile-card">${avatar(p)}<h2 id="dialog-title">${esc(p.author)}</h2><p>${uid==='me'?'我的分享与同频片刻':'在自己的节奏里，记录一点真实的生活。'}</p><span class="status">${uid==='me'?'本机个人主页':'演示用户 · 非真实账号'}</span></div><div class="profile-posts">${posts().filter(x=>x.uid===uid).map(x=>`<button data-open-profile-post="${x.id}">${esc(x.title)}<span>↗</span></button>`).join('')}</div>${uid!=='me'?`<button class="primary" id="profile-follow">${cs.followed.includes(uid)?'取消关注':'＋ 关注这位伙伴'}</button>`:''}`);if(uid!=='me')$('#profile-follow').onclick=()=>{follow(uid);author(uid)}}
function myCommunity(){openModal(`<button type="button" class="personal-avatar-edit" onclick="document.getElementById('personal-avatar-file').click()"><span class="community-avatar">${avatarImage()||'我'}</span><span>${avatarImage()?'更换头像':'设置头像'}</span></button><input type="file" id="personal-avatar-file" hidden accept="image/jpeg,image/png,image/webp"><h2 id="dialog-title">我与同频的片刻。</h2><div class="community-mini-stats"><span><b>${cs.posts.length}</b>我的分享</span><span><b>${cs.saved.length}</b>收藏笔记</span><span><b>${cs.followed.length}</b>关注伙伴</span></div><h3 class="preview-list-title">我的分享</h3><div class="profile-posts">${cs.posts.map(p=>`<button data-open-profile-post="${p.id}">${esc(p.title)}<span>↗</span></button>`).join('')||'<p>还没有分享。记录一个真实的小片刻吧。</p>'}</div><h3 class="preview-list-title">我的收藏</h3><div class="profile-posts">${posts().filter(p=>cs.saved.includes(p.id)).map(p=>`<button data-open-profile-post="${p.id}">${esc(p.title)}<span>↗</span></button>`).join('')||'<p>遇到喜欢的内容，点一下收藏。</p>'}</div><button class="primary" data-compose>＋ 发布</button><p class="local-preview-note">所有记录只在此浏览器中保存。</p>`)}
function composer(checkin=false){let image=null;openModal(`<div class="eyebrow">${checkin?'A LITTLE MOMENT WORTH KEEPING':'SHARE A REAL MOMENT'}</div><h2 id="dialog-title">${checkin?'把这一次回来，记下来。':'不必精彩，真实就很好。'}</h2><p>${checkin?'记录自己刚完成的一次练习，按实际体验填写。':'分享一个安静角落、一点练习感受，或一句想对自己说的话。'}</p><form id="community-compose"><label for="post-title">给这个片刻起个名字</label><input id="post-title" required maxlength="45" placeholder="今天，我给自己留了五分钟"><label for="post-text">你想分享什么？</label><textarea id="post-text" maxlength="1500" required placeholder="从自己的感受出发，不需要给别人标准答案。"></textarea>${checkin?'<label for="post-minutes">这次练习了多久？</label><select id="post-minutes"><option value="3">3 分钟</option><option value="5" selected>5 分钟</option><option value="10">10 分钟</option><option value="15">15 分钟</option></select>':''}<label for="post-topic">给分享一个小话题</label><select id="post-topic">${['我的安静角落','睡前五分钟','与情绪相处','新手练习室','微小的好'].map(t=>`<option${checkin&&t==='新手练习室'?' selected':''}>${t}</option>`).join('')}</select>${!checkin?'<label>选一个封面，或上传自己的照片</label><div class="cover-picker">'+[0,2,4,11].map((n,i)=>`<button type="button" class="pick-cover ${i===0?'selected':''}" data-pick-cover="${n}" style="background-image:url('${CARD_IMAGES[n]}')" aria-label="选择封面 ${i+1}"></button>`).join('')+'<label class="upload-cover" for="post-image">＋<input id="post-image" type="file" accept="image/jpeg,image/png,image/webp" hidden></label></div><p class="local-preview-note">照片仅用于本机预览，支持 JPG/PNG/WebP，最大 2 MB。</p>':''}<div class="status" style="margin-top:18px">概念预览：内容只保存到此浏览器，不会发布到公共社区。</div><button class="primary" type="submit">${checkin?'保存本次打卡':'保存到社区预览'} ↗</button></form>`);let selectedArt=0;$$('[data-pick-cover]').forEach(b=>b.onclick=()=>{selectedArt=Number(b.dataset.pickCover);image=null;$$('[data-pick-cover]').forEach(x=>x.classList.toggle('selected',x===b))});if($('#post-image'))$('#post-image').onchange=e=>{const f=e.target.files[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>2*1024*1024){toast('请选择不超过 2 MB 的 JPG、PNG 或 WebP 图片');return}const reader=new FileReader();reader.onload=()=>{image=reader.result;$$('[data-pick-cover]').forEach(x=>x.classList.remove('selected'));$('.upload-cover').style.backgroundImage=`url('${image}')`;$('.upload-cover').classList.add('has-image')};reader.readAsDataURL(f)};$('#community-compose').onsubmit=e=>{e.preventDefault();const title=$('#post-title').value.trim(),text=$('#post-text').value.trim();if(!title||!text)return;const id='local-'+Date.now();const p={id,uid:'me',author:'我',initial:'我',tone:'sage',title,text,topic:$('#post-topic').value,kind:checkin?'checkin':'photo',art:selectedArt,image,shape:'medium',likes:0,comments:[],minutes:checkin?Number($('#post-minutes').value):undefined,date:'本机预览 · 刚刚'};cs.posts.unshift(p);if(checkin)cs.checkins.push({day:key(),minutes:p.minutes});persistCommunity();feed='discover';topic='全部';query='';$('#community-search').value='';renderCommunity();closeModal();go('community');toast(checkin?'这一段练习，已经被记住':'分享已保存到本机预览')};}
$('#community-profile').onclick=myCommunity;let headband=null;
$('#headband-connect').onclick=()=>{
 openModal('<h2 id="dialog-title">接入头环</h2><p id="band-status" role="status"></p><button class="primary" id="band-pair">选择蓝牙头环</button>');
 const status=document.querySelector('#band-status'),pair=document.querySelector('#band-pair');
 function refresh(){const connected=headband?.gatt?.connected;pair.textContent=connected?'断开连接':'选择蓝牙头环';status.textContent=connected?'已连接 '+(headband.name||'头环'):'打开头环并进入配对模式，然后选择自己的设备。'}
 refresh();
 if(!navigator.bluetooth){pair.disabled=true;status.textContent='当前浏览器无法选择蓝牙设备。请用支持网页蓝牙的 Chrome 或 Edge 打开本站。';return}
 pair.onclick=async()=>{if(headband?.gatt?.connected){headband.gatt.disconnect();refresh();return}pair.disabled=true;
 try{const device=await navigator.bluetooth.requestDevice({acceptAllDevices:true});await device.gatt.connect();headband=device;device.addEventListener('gattserverdisconnected',refresh,{once:true});refresh()}
 catch(e){status.textContent=e.name==='NotFoundError'?'未选择设备，可以重新选择。':'连接未完成，请检查头环的配对状态后重试。'}
 finally{pair.disabled=false}}
};$('#community-search').oninput=e=>{query=e.target.value.trim();renderCommunity()};
document.addEventListener('click',e=>{const compose=e.target.closest('[data-compose]');if(compose){composer(feed==='checkin');return}const l=e.target.closest('[data-post-like]');if(l){like(l.dataset.postLike);return}const s=e.target.closest('[data-post-save]');if(s){bookmark(s.dataset.postSave);return}const a=e.target.closest('[data-author]');if(a){author(a.dataset.author);return}const p=e.target.closest('[data-post]');if(p){detail(p.dataset.post);return}const t=e.target.closest('[data-topic],[data-detail-topic]');if(t){topic=t.dataset.topic||t.dataset.detailTopic;feed='discover';if(t.dataset.detailTopic){closeModal();history.back()};renderCommunity();$('#community-toolbar')?.scrollIntoView({behavior:'smooth'});return}const f=e.target.closest('[data-feed]');if(f){feed=f.dataset.feed;renderCommunity();return}const profilePost=e.target.closest('[data-open-profile-post]');if(profilePost){detail(profilePost.dataset.openProfilePost);return}if(e.target.closest('#reset-community-feed')){feed='discover';topic='全部';query='';$('#community-search').value='';renderCommunity()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-post]')){e.preventDefault();detail(e.target.dataset.post)}});
$('.footer').innerHTML='<span>栖心 FLOW · 同频社区概念预览</span><span>分享真实经历，让陪伴有温度、有边界。</span>';
// 劫持 go：进入社区页时临时解除 .shell 的 overflow:hidden，让工具栏可吸顶；离开时恢复
const _go = window.go;
window.go = function(view){
  _go(view);
  const shell=document.querySelector('.shell');
  if(shell) shell.classList.toggle('community-mode', view==='community');
};
renderCommunity();go('home');
})();
