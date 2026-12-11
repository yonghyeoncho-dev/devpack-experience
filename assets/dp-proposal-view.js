(() => {
  'use strict';
  const P=window.DPProposal;
  const $=id=>document.getElementById(id);
  const status=message=>{$('viewerStatus').textContent=message;};
  const options=(id,entries)=>$(id).replaceChildren(...entries.map(([v,label])=>new Option(label,v)));
  let value, compare=false, dispose=()=>{};
  function paintScreen(){
    if(!value)return;
    const first=value.variants[+$('viewerVariant').value];
    const device=$('viewerDevice').value, screen=$('viewerScreen').value;
    if(!first)return;
    const variants=compare?[first,value.variants[+$('viewerOther').value]]:[first];
    $('proposalIdentity').replaceChildren();
    if(first.settings.logo){
      $('proposalIdentity').append(P.element('img','',{src:first.settings.logo,alt:value.customer+' 로고'}));
    }else $('proposalIdentity').append(P.element('span',value.customer.slice(0,1)));
    $('proposalIntro').style.setProperty('--proposal-accent',first.settings.color || '#256ef4');
    dispose();
    const entries=device
      ? variants.filter(Boolean).map(v=>({device,screen,size:compare?P.DEVICES[device].size:v.settings.devices[device].size,title:v.title,brand:v.settings}))
      : value.devices.map(id=>({device:id,screen:first.settings.devices[id].screen,size:first.settings.devices[id].size,title:first.title,brand:first.settings}));
    dispose=P.mountFrames($('viewerFrames'),entries);
  }
  function setScreen(defaultScreen){
    const device=$('viewerDevice').value, v=value.variants[+$('viewerVariant').value];
    $('viewerScreen').disabled=!device;
    if(!device){options('viewerScreen',[['','시안별 대표 화면']]);return;}
    const d=P.DEVICES[device];
    options('viewerScreen',d.screens.map(s=>[s,P.SCREENS[s]]));
    $('viewerScreen').value=d.screens.includes(defaultScreen)?defaultScreen:v.settings.devices[device].screen;
  }
  function setOther(){
    const index=+$('viewerVariant').value;
    const prior=$('viewerOther').value;
    options('viewerOther',value.variants.flatMap((v,i)=>i===index?[]:[[i,v.title]]));
    if(prior!=='' && +prior!==index && value.variants[+prior])$('viewerOther').value=prior;
  }
  function show(proposal){
    value=P.validate(proposal);compare=false;
    $('proposalTitle').textContent=value.customer+' 업무시스템 디자인 시안';
    $('proposalLead').textContent='제안된 시안과 업무 환경을 선택해 실제 화면의 디자인과 기본 동작을 확인해 보세요.';
    $('viewerContent').hidden=false;$('viewerImport').hidden=true;
    $('viewerOtherWrap').hidden=true;$('viewerCompare').setAttribute('aria-pressed','false');
    $('viewerCompare').hidden=value.variants.length<2;
    options('viewerVariant',value.variants.map((v,i)=>[i,v.title]));
    options('viewerDevice',[['','대표 화면 모아보기'],...value.devices.map(d=>[d,P.DEVICES[d].label])]);
    setOther();setScreen();paintScreen();status('');
  }
  $('viewerVariant').addEventListener('change',()=>{const prev=$('viewerScreen').value;setOther();setScreen(prev);paintScreen();});
  $('viewerDevice').addEventListener('change',()=>{
    if(!$('viewerDevice').value && compare){
      compare=false;$('viewerOtherWrap').hidden=true;$('viewerCompare').setAttribute('aria-pressed','false');
    }
    setScreen();paintScreen();
  });
  for(const id of ['viewerScreen','viewerOther'])$(id).addEventListener('change',paintScreen);
  $('viewerCompare').addEventListener('click',()=>{
    compare=!compare;
    if(compare && !$('viewerDevice').value){$('viewerDevice').value=value.devices[0];setScreen();}
    $('viewerOtherWrap').hidden=!compare;$('viewerCompare').setAttribute('aria-pressed',String(compare));paintScreen();
  });
  $('viewerExport').addEventListener('click',()=>P.download(value));
  $('viewerFile').addEventListener('change',async e=>{
    try{
      const proposal=await P.readFile(e.target.files[0]), id=P.uid();
      await P.put('import:'+id,proposal);
      history.replaceState(null,'','?id='+encodeURIComponent(id));show(proposal);
    }catch(error){status(error.message);e.target.value='';}
  });
  const id=new URLSearchParams(location.search).get('id');
  if(id && /^[\da-f-]{36}$/i.test(id)){
    Promise.all([P.get('workspace'),P.get('import:'+id)]).then(([workspace,shared])=>{
      const stored=workspace?.clients.flatMap(c=>c.proposals).find(p=>p.id===id);
      if(stored || shared)show(stored?.value || shared);
      else status('이 기기에서 제안본을 찾을 수 없습니다. 전달받은 제안 파일을 열어 주세요.');
    }).catch(error=>status(error.message));
  }
})();
