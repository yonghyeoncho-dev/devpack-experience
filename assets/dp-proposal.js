(() => {
  'use strict';
  const VERSION = 1;
  const DEVICES = {
    'pc-mdi': {label:'PC · MDI', size:[1440,900], screens:['home','emp','code','quote','prod','msg','login']},
    'pc-sdi': {label:'PC · SDI', size:[1440,900], screens:['home','emp','code','quote','prod','msg','login']},
    mobile: {label:'Mobile', size:[390,844], screens:['home','list','form','t02','t04','cal','login']},
    tablet: {label:'Tablet', size:[1180,820], screens:['home','list','form','t02','t04','cal','login']}
  };
  const SCREENS = {home:'대시보드',emp:'직원관리',code:'공통코드',quote:'조건 + 리스트',prod:'상품관리',msg:'메시지',list:'계약 현황',form:'계약 상세',t02:'사원 권한 승인',t04:'견적 현황',cal:'캘린더',login:'로그인'};
  const THEMES = {white:'White',dark:'Dark',blue:'Blue',deepblue:'Deep Blue',orange:'Orange',quartzlight:'Quartz Light',quartzdark:'Quartz Dark'};
  const dark = theme => ['dark','quartzdark'].includes(theme);
  const own = (map, key) => Object.hasOwn(map, key);
  const trim = (v, max) => typeof v === 'string' ? v.trim().slice(0,max) : '';
  const color = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v.toLowerCase() : '';
  const raster = v => typeof v === 'string' && v.length <= 2_800_000 &&
    /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v) ? v : '';
  const bounded = (v, lo, hi, fallback) => Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : fallback;
  const uid = () => crypto.randomUUID();
  function settings(raw = {}, strict = false) {
    if (!raw || typeof raw !== 'object') throw Error('시안 설정을 읽을 수 없습니다.');
    const logo = raster(raw.logo), bg = raster(raw.bg);
    if (strict && ((raw.logo && !logo) || (raw.bg && !bg))) throw Error('제안 파일의 이미지 형식 또는 용량을 확인해 주세요.');
    const theme = own(THEMES,raw.theme) ? raw.theme : raw.t === 'black' ? 'dark' : 'white';
    const devices = {};
    for (const [id,def] of Object.entries(DEVICES)) {
      const item = raw.devices?.[id], [w,h] = def.size;
      devices[id] = {size:[Math.round(bounded(item?.size?.[0],240,2560,w)),Math.round(bounded(item?.size?.[1],240,1280,h))],
        screen:def.screens.includes(item?.screen) ? item.screen : 'home'};
    }
    return {name:trim(raw.name,30),logo,bg,ar:bounded(raw.ar,.01,100,1),lum:bounded(raw.lum,0,1,undefined),
      fit:raw.fit === 'cover' ? 'cover':'contain',color:color(raw.color),secondary:color(raw.secondary),
      d:raw.d === 'b' ? 'b':'a', t:dark(theme) ? 'black':'white',theme,
      header:['white','black','brand'].includes(raw.header) ? raw.header:'theme',login:raw.login === 'compact' ? 'compact':'feature',
      menu:/^[A-F]$/.test(raw.menu || '') ? raw.menu : '',devices};
  }
  function validate(value) {
    if (!value || value.format !== 'devpack-customer-proposal' || value.version !== VERSION)
      throw Error('지원되는 DevPack 제안 파일이 아닙니다.');
    if (!Array.isArray(value.variants) || !value.variants.length || value.variants.length > 12 ||
        !Array.isArray(value.devices) || !value.devices.length || !value.devices.every(k=>own(DEVICES,k)))
      throw Error('시안과 업무 환경을 확인해 주세요.');
    const name=trim(value.customer,30);
    if (!name) throw Error('고객사명이 없습니다.');
    return {format:value.format,version:VERSION,customer:name,created:trim(value.created,40),
      renderer:trim(value.renderer,70),devices:[...new Set(value.devices)],variants:value.variants.map(item=>{
        const title=trim(item?.title,60);
        if (!title) throw Error('시안 이름이 없습니다.');
        return {title,settings:settings(item.settings,true)};
      })};
  }
  let db;
  const open = () => db ||= new Promise((resolve,reject)=>{
    const request=indexedDB.open('devpack-proposal-v1',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('records');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(Error('이 브라우저의 제안 저장소를 열 수 없습니다.'));
  });
  async function tx(mode, action) {
    const database=await open();
    return new Promise((resolve,reject)=>{
      const transaction=database.transaction('records',mode);
      let result, failure;
      transaction.oncomplete=()=>resolve(result);
      transaction.onabort=()=>reject(failure || transaction.error || Error('제안 설정을 저장하지 못했습니다.'));
      const store=transaction.objectStore('records');
      action(store, v=>{result=v;}, error=>{failure=error;transaction.abort();});
    });
  }
  const get = key => tx('readonly',(store,done)=>{const request=store.get(key);request.onsuccess=()=>done(request.result);});
  const put = (key,value) => tx('readwrite',(store,done)=>{store.put(value,key);done(value);});
  function update(key, callback) {
    return tx('readwrite',(store,done,abort)=>{
      const request=store.get(key);
      request.onsuccess=()=>{
        try {const value=callback(request.result);store.put(value,key);done(value);}
        catch(error){abort(error);}
      };
    });
  }
  function route(device, screen, brand) {
    const q=new URLSearchParams({d:brand.d,t:brand.t,th:brand.theme,bs:'1',emb:'1',sc:'0',
      pr:brand.color.slice(1),se:brand.secondary.slice(1),mt:brand.menu,bh:brand.header,bl:brand.login});
    if (!device.startsWith('pc-')) { q.set('s',screen); return 'app.html?'+q; }
    const mode=device.slice(3);
    q.set('m',mode);
    if(screen === 'login') return 'pc-login.html?'+q;
    if(mode==='sdi') return 'pc.html?'+q+'#/'+screen;
    if(screen!=='home'){q.set('open',screen);q.set('s',screen);}
    return 'pc.html?'+q;
  }
  function element(tag, text, attrs = {}) {
    const node=document.createElement(tag);
    if(text) node.textContent=text;
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    return node;
  }
  function frame(device, screen, brand, size) {
    const dim=size || DEVICES[device].size, [w,h]=dim;
    const box=element('div','',{class:'proposal-frame'});
    const inner=element('iframe','',{title:DEVICES[device].label+' · '+SCREENS[screen],width:w,height:h});
    const send=()=>inner.contentWindow.postMessage({dp:'brand',b:brand},location.origin);
    inner.addEventListener('load',send);
    inner.src=route(device,screen,brand);
    box.append(inner);
    const resize=()=>{
      const scale=Math.min(1,box.clientWidth/w);
      if(scale>0){inner.style.transform='scale('+scale+')';box.style.height=Math.round(h*scale)+'px';}
    };
    return {box,resize};
  }
  function mountFrames(target, entries) {
    target.replaceChildren();
    const watchers=[];
    for(const {device,screen,brand,size,title} of entries){
      const card=element('section','',{class:'proposal-screen'});
      const view=frame(device,screen,brand,size);
      const [w,h]=size || DEVICES[device].size;
      card.append(element('h3',title),element('p',DEVICES[device].label+' · '+SCREENS[screen]+' · '+w+' × '+h),view.box);
      target.append(card);watchers.push(view.resize);
    }
    const watcher=new ResizeObserver(()=>watchers.forEach(resize=>resize()));
    watcher.observe(target);
    watchers.forEach(resize=>resize());
    return ()=>watcher.disconnect();
  }
  function download(value) {
    const file=new Blob([JSON.stringify(value)],{type:'application/json'});
    const url=URL.createObjectURL(file);
    const a=element('a','',{href:url,download:'devpack-proposal.json'});
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function readFile(file){
    if (!file || file.size>72_000_000) throw Error('72MB 이하의 DevPack 제안 파일을 선택해 주세요.');
    let value;
    try{value=JSON.parse(await file.text());}catch(error){throw Error('제안 파일이 올바른 JSON 형식이 아닙니다.');}
    const proposal=validate(value);
    const images=new Set(proposal.variants.flatMap(v=>[v.settings.logo,v.settings.bg]).filter(Boolean));
    try {
      await Promise.all([...images].map(src=>{const image=new Image();image.src=src;return image.decode();}));
    } catch(error) {
      throw Error('제안 파일의 이미지 배경 또는 로고를 읽을 수 없습니다.');
    }
    return proposal;
  }
  window.DPProposal={VERSION,DEVICES,SCREENS,THEMES,dark,uid,settings,validate,get,put,update,route,element,mountFrames,download,readFile};
})();
