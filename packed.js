const packedFiles={"assets/lake-dusk.webp": ["assets/lake-dusk.webp.0", "assets/lake-dusk.webp.1", "assets/lake-dusk.webp.2", "assets/lake-dusk.webp.3"]};
async function unpackAsset(url,type){
 const bytes=await Promise.all(packedFiles[url].map(async path=>{
  const response=await fetch(path);
  if(!response.ok)throw Error(path);
  return response.arrayBuffer();
 }));
 return URL.createObjectURL(new Blob(bytes,{type}));
}
