(() => {
  const screen=document.querySelector('#screen'),title=document.querySelector('#title'),info=document.querySelector('#info'),sound=document.querySelector('#sound');
  let config=null,current='',video=null,audio=null,visual=null,muted=true,failed=false,offsetNow=0,loading=false;
  function stop() {
    for(const el of [video,audio]) if(el){el.pause();el.removeAttribute('src');el.load();}
    video=audio=visual=null;
  }
  function message(text) {
    stop();screen.replaceChildren();const p=document.createElement('p');p.textContent=text;screen.append(p);current='';
  }
  function play(el) {
    if(!el)return;
    const promise=el.play();
    if(promise)promise.catch(()=>{
      if(!muted){muted=true;for(const m of [video,audio])if(m)m.muted=true;sound.textContent='Ativar som';}
      info.textContent='Toque em Ativar som para iniciar a reprodução.';
    });
  }
  function sync(el,loop) {
    if(!el || el.readyState<1 || !Number.isFinite(el.duration) || el.duration<=0)return;
    const target=loop ? offsetNow%el.duration : Math.min(offsetNow,Math.max(0,el.duration-.05));
    if(Math.abs(el.currentTime-target)>1)try{el.currentTime=target;}catch(e){}
    if(el.paused && (loop || target<el.duration-.1))play(el);
  }
  function effects(f={}) {
    if(!visual)return;
    const n=(k,d)=>Number.isFinite(Number(f[k]))?Number(f[k]):d;
    visual.style.filter='brightness('+n('bright',100)+'%) contrast('+n('contrast',100)+'%) saturate('+n('color',100)+'%) hue-rotate('+n('hue',0)+'deg) sepia('+n('sepia',0)+'%) grayscale('+n('gray',0)+'%) invert('+n('invert',0)+'%) blur('+n('blur',0)+'px)';
    visual.style.transform='scale('+n('zoom',100)/100*(f.mirror?-1:1)+','+n('zoom',100)/100*(f.flip?-1:1)+') rotate('+n('rot',0)+'deg)';
    visual.style.opacity=n('opac',100)/100;
  }
  function render() {
    if(!config)return;
    const start=Date.parse(config.inicio),items=(Array.isArray(config.programas)?config.programas:[]).filter(x=>x&&typeof x.arquivo==='string'&&Number(x.duracao)>0);
    const total=items.reduce((sum,x)=>sum+Number(x.duracao),0);
    if(!Number.isFinite(start)||!total){if(current!=='empty'){message('Nenhum programa agendado.');current='empty';}title.textContent='Fora do ar';return;}
    const elapsed=(Date.now()-start)/1000;
    if(elapsed<0){if(current!=='waiting'){message('A programação ainda não começou.');current='waiting';}return;}
    let offset=elapsed%total,idx=0;
    while(idx<items.length-1&&offset>=Number(items[idx].duracao)){offset-=Number(items[idx].duracao);idx++;}
    offsetNow=offset;
    const item=items[idx],key=[idx,item.arquivo,item.tipo,item.audio||'',config.inicio].join('|');
    if(key!==current) {
      stop();screen.replaceChildren();current=key;failed=false;
      const onError=()=>{if(current===key){failed=true;screen.replaceChildren();const p=document.createElement('p');p.textContent='Não foi possível carregar a mídia. Confira o arquivo publicado em '+item.arquivo;screen.append(p);}};
      if(item.tipo==='video') {
        video=document.createElement('video');visual=video;video.playsInline=true;video.muted=muted||!!item.audio;
        video.volume=Math.max(0,Math.min(1,Number(item.volume??100)/100));
        video.addEventListener('loadedmetadata',()=>{sync(video,false);play(video);});
        video.addEventListener('error',onError);video.src=item.arquivo;screen.append(video);
      } else if(item.tipo==='imagem') {
        visual=document.createElement('img');visual.alt=item.titulo||'Programa';visual.addEventListener('error',onError);visual.src=item.arquivo;screen.append(visual);
      } else {onError();}
      if(item.audio) {
        audio=new Audio();audio.loop=true;audio.muted=muted;audio.volume=Math.max(0,Math.min(1,Number(item.volume??100)/100));
        audio.addEventListener('loadedmetadata',()=>{sync(audio,true);play(audio);});audio.src=item.audio;
      }
    }
    if(!failed){effects(item.efeitos);sync(video,false);sync(audio,true);}
    title.textContent=item.titulo||'Programa '+(idx+1);
    info.textContent='Programa '+(idx+1)+' de '+items.length+' · '+Math.ceil(Number(item.duracao)-offset)+' s restantes';
  }
  async function load() {
    if(loading)return;loading=true;
    try {const r=await fetch('programacao.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error();config=await r.json();render();}
    catch(e){if(!config){message('Não foi possível carregar a programação. Abra pelo GitHub Pages ou servidor local.');title.textContent='Indisponível';}}
    finally{loading=false;}
  }
  sound.onclick=()=>{
    muted=!muted;
    if(video)video.muted=muted||!!audio;
    if(audio)audio.muted=muted;
    sound.textContent=muted?'Ativar som':'Silenciar';
    if(!muted){play(video);play(audio);}
  };
  document.querySelector('#full').onclick=()=>{if(screen.requestFullscreen)screen.requestFullscreen().catch(()=>{});else if(video?.webkitEnterFullscreen)video.webkitEnterFullscreen();};
  load();setInterval(render,500);setInterval(load,30000);
})();
