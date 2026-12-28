/* Exporta a seleção do estúdio para uma publicação no GitHub Pages. */
(() => {
  const local = document.querySelector('#bLive');
  local.title = 'Abre a prévia somente neste navegador';
  const label = local.querySelector('svg');
  local.replaceChildren(label, document.createTextNode('Prévia local'));
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Preparar TV pública';
  button.title = 'Baixa a mídia e a programação para enviar ao GitHub';
  local.after(button);
  const view = document.createElement('a');
  view.href = 'publico.html';
  view.target = '_blank';
  view.rel = 'noopener';
  view.textContent = 'Ver TV pública';
  view.style.cssText = 'color:inherit;padding:6px;text-decoration:underline';
  button.after(view);
  const note = document.createElement('p');
  note.style.cssText = 'position:fixed;right:16px;bottom:38px;z-index:10000;background:#202530;color:white;border:1px solid #fbbf24;border-radius:8px;padding:12px;max-width:420px;display:none;font:14px system-ui';
  note.setAttribute('role','status');
  document.body.append(note);
  function status(message) { note.textContent=message;note.style.display='block'; }
  // ZIP sem compressão, compatível com arquivos de mídia já comprimidos.
  const table = Uint32Array.from({length:256}, (_, n) => {
    let c=n;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;
  });
  function crc(bytes) { let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0; }
  function header(size,fields) {
    const b=new Uint8Array(size),v=new DataView(b.buffer);
    for(const [offset,value,width] of fields) width===2?v.setUint16(offset,value,true):v.setUint32(offset,value,true);
    return b;
  }
  async function zip(entries) {
    const enc=new TextEncoder(),parts=[],central=[];let offset=0,centralSize=0;
    for(const [name,blob] of entries) {
      const n=enc.encode(name),data=new Uint8Array(await blob.arrayBuffer()),sum=crc(data);
      if(data.length>0xffffffff || offset+data.length>0xffffffff)throw Error('Arquivo grande demais para o pacote.');
      const h=header(30,[[0,0x04034b50,4],[4,20,2],[6,0x800,2],[14,sum,4],[18,data.length,4],[22,data.length,4],[26,n.length,2]]);
      const c=header(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[16,sum,4],[20,data.length,4],[24,data.length,4],[28,n.length,2],[42,offset,4]]);
      parts.push(h,n,data);central.push(c,n);offset+=h.length+n.length+data.length;centralSize+=c.length+n.length;
    }
    return new Blob([...parts,...central,header(22,[[0,0x06054b50,4],[8,entries.length,2],[10,entries.length,2],[12,centralSize,4],[16,offset,4]])],{type:'application/zip'});
  }
  function extension(name, fallback) { const m=name.match(/\.([a-z0-9]{1,8})$/i);return m?m[1].toLowerCase():fallback; }
  button.onclick=async()=>{
    const visual=S.vis,audio=S.aud;
    if(!visual || !['video','image'].includes(visual.type) || !visual.file) {
      status('Coloque um vídeo ou imagem na tela antes de preparar a TV pública.');return;
    }
    const seconds=visual.type==='video' ? Math.ceil(S.el?.duration) : 30;
    if(!Number.isFinite(seconds)||seconds<1){status('Espere o vídeo carregar e tente novamente.');return;}
    button.disabled=true;
    try {
      status('Preparando os arquivos…');
      const stamp=Date.now().toString(36);
      const file='midia/programa-'+stamp+'.'+extension(visual.name,visual.type==='video'?'mp4':'png');
      const entries=[[file,visual.file]];
      const program={titulo:visual.name,tipo:visual.type==='image'?'imagem':'video',arquivo:file,duracao:seconds,
        efeitos:{...S.fx,zoom:S.zoom,rot:S.rot},volume:S.muted?0:S.vol};
      if(audio && audio.file) {
        const sound='midia/trilha-'+stamp+'.'+extension(audio.name,'mp3');
        entries.push([sound,audio.file]);program.audio=sound;
      }
      entries.push(['programacao.json',new Blob([JSON.stringify({inicio:new Date().toISOString(),programas:[program]},null,2)],{type:'application/json'})]);
      entries.push(['LEIA-ME.txt',new Blob(['Extraia este ZIP. No GitHub, envie programacao.json para a raiz do repositório e os arquivos de mídia para a pasta midia. Substitua arquivos com os mesmos nomes. A publicação pode levar alguns minutos.'],{type:'text/plain'})]);
      const blob=await zip(entries),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='programacao-tv.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      status('ZIP baixado. Extraia e envie programacao.json e a pasta midia ao GitHub. Depois abra Ver TV pública.');
    } catch(e) {status('Não foi possível preparar o ZIP: '+e.message);}
    finally {button.disabled=false;setTimeout(()=>{note.style.display='none';},20000);}
  };
})();
