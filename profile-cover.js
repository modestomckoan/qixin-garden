(()=>{
 const key='qixin.profile.cover',cover=document.querySelector('.me-cover');
 let saved={image:'',position:50};
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.image))saved={image:data.image,position:Math.max(0,Math.min(100,Number(data.position)||0))}}catch{}
 function apply(el,value){el.style.backgroundImage=value.image?'url("'+value.image+'")':'';el.style.backgroundPosition='center '+value.position+'%'}
 apply(cover,saved);
 document.querySelector('#edit-cover').onclick=()=>{
  let draft={...saved},generation=0;
  const aspect=cover.clientWidth+'/'+cover.clientHeight;
  openModal('<h2 id="dialog-title">编辑主页封面</h2><div class="cover-preview"></div><div class="cover-tools"><button id="choose-cover">选择照片</button><button id="reset-cover">恢复默认</button><input hidden id="cover-file" type="file" accept="image/jpeg,image/png,image/webp"></div><button class="primary" id="save-cover">保存封面</button>');
  const preview=document.querySelector('.cover-preview'),file=document.querySelector('#cover-file'),save=document.querySelector('#save-cover');
  preview.style.aspectRatio=aspect;preview.style.height='auto';
  function refresh(){apply(preview,draft)}
  refresh();
  document.querySelector('#choose-cover').onclick=()=>file.click();
  file.onchange=async()=>{const selected=file.files[0];if(!selected)return;const version=++generation,url=URL.createObjectURL(selected);save.disabled=true;
   try{const img=new Image();img.src=url;await img.decode();if(version!==generation)return;
    const ratio=Math.min(1,1440/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));const ctx=canvas.getContext('2d');ctx.fillStyle='#e5eadd';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);draft={image:canvas.toDataURL('image/jpeg',.82),position:50};refresh();
   }catch{toast('无法读取照片，请选择 JPG、PNG 或 WebP 图片')}finally{URL.revokeObjectURL(url);if(version===generation)save.disabled=false;file.value=''}};
  document.querySelector('#reset-cover').onclick=()=>{generation++;save.disabled=false;draft={image:'',position:50};refresh()};
  save.onclick=()=>{try{if(draft.image)localStorage.setItem(key,JSON.stringify(draft));else localStorage.removeItem(key);saved=draft;apply(cover,saved);closeModal();toast('封面已保存')}catch{toast('本机存储空间不足，请换一张较小的图片')}};
 };
})();
