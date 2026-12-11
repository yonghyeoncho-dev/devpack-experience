(() => {
  'use strict';
  const P=window.DPProposal;
  const $=id=>document.getElementById(id);
  const KEY='workspace';
  const blank=()=>({clients:[]});
  const select=(id,items)=>$(id).replaceChildren(...items.map(([value,text])=>new Option(text,value)));
  const announce=text=>{$('proposalStatus').textContent=text;};
  const editor=$('proposalEditor');
  let workspace=blank(), active='', pending=false, mode='', dispose=()=>{};
  let ready=false, choicesClient='';
  const current=()=>workspace.clients.find(c=>c.id===active);
  const variant=id=>current()?.variants.find(v=>v.id===id);
  const adapter=()=>window.DPStudioEditor;
  function screens(device,id){select(id,P.DEVICES[device].screens.map(key=>[key,P.SCREENS[key]]));}
  function refresh(){
    const c=current(), list=c?.variants || [];
    select('proposalCustomer',[['','고객사 선택'],...workspace.clients.map(x=>[x.id,x.name])]);
    $('proposalCustomer').value=active;
    const options=list.map(v=>[v.id,v.title]);
    for(const id of ['proposalVariant','compareLeft','compareRight']){
      const before=$(id).value;
      select(id,options);
      if(list.some(v=>v.id===before)) $(id).value=before;
    }
    if(list.length>1 && $('compareLeft').value===$('compareRight').value) $('compareRight').selectedIndex=1;
    for(const id of ['variantSave','variantLoad','variantClone','variantRename','variantDelete','compareRender','proposalFreeze'])
      $(id).disabled=!c || (id!=='variantSave' && (id==='compareRender' ? list.length<2:!list.length));
    const checks=$('proposalChoices');
    const previousChoices=new Map([...checks.querySelectorAll('input')].map(input=>[input.value,input.checked]));
    checks.replaceChildren();
    for(const v of list) {
      const label=P.element('label','',{class:'proposal-check'});
      const cb=P.element('input','',{type:'checkbox',name:'proposalVariantChoice',value:v.id});
      cb.checked=choicesClient!==active || previousChoices.get(v.id)!==false;
      label.append(cb,document.createTextNode(v.title));checks.append(label);
    }
    choicesClient=active;
    const listEl=$('proposalHistory');
    listEl.replaceChildren();
    for(const item of c?.proposals || []){
      const li=P.element('li');
      li.append(P.element('a',item.title,{href:'proposal.html?id='+encodeURIComponent(item.id)}),
        P.element('small',' · '+new Date(item.created).toLocaleString('ko-KR')));
      listEl.append(li);
    }
  }
  async function edit(callback){
    if(pending||!ready)return false;
    pending=true;editor.setAttribute('aria-busy','true');
    try {workspace=await P.update(KEY, previous=>{const state=previous || blank();callback(state);return state;});return true;}
    catch(error){announce(error.message);return false;}
    finally {pending=false;editor.removeAttribute('aria-busy');refresh();}
  }
  function changeClient(id, reset=true){
    dispose();dispose=()=>{};$('proposalComparison').replaceChildren();
    active=id;
    try{sessionStorage.setItem('dp-proposal-client',id);}catch(error){}
    if(reset && current()){
      const first=current().variants[0];
      adapter().apply(first?.editor || {name:current().name});
    }
    refresh();
  }
  function setMode(value){
    mode=value;
    editor.hidden=!value;
    document.body.classList.toggle('proposal-workspace',!!value);
    for(const part of editor.querySelectorAll('[data-proposal-panel]'))part.hidden=part.dataset.proposalPanel!==value;
    for(const b of document.querySelectorAll('[data-proposal-mode]'))b.setAttribute('aria-pressed',String(b.dataset.proposalMode===value));
    if(value) $('proposalHeading').focus();
    else {dispose();dispose=()=>{};$('proposalComparison').replaceChildren();adapter().resize();}
  }
  for(const b of document.querySelectorAll('[data-proposal-mode]')) b.addEventListener('click',()=>setMode(mode===b.dataset.proposalMode?'':b.dataset.proposalMode));
  $('proposalBack').addEventListener('click',()=>setMode(''));
  $('proposalCustomer').addEventListener('change',e=>{if(!pending)changeClient(e.target.value);});
  $('proposalCreate').addEventListener('submit',async e=>{
    e.preventDefault();
    const name=$('proposalCustomerName').value.trim();
    if(!name)return;
    const id=P.uid(), first=!workspace.clients.length;
    if(await edit(data=>{
      if(data.clients.some(c=>c.name.toLocaleLowerCase()===name.toLocaleLowerCase()))throw Error('이미 있는 고객사입니다.');
      data.clients.push({id,name,variants:[],proposals:[]});
    })){
      if(first)adapter().apply({...adapter().read(),name});
      changeClient(id,!first);$('proposalCustomerName').value='';announce('고객사를 추가했습니다.');
    }
  });
  $('variantCreate').addEventListener('submit',async e=>{
    e.preventDefault();
    const c=current(), title=$('variantTitle').value.trim(), id=P.uid();
    if(!c||!title)return;
    const raw=adapter().read();
    if(await edit(data=>{
      const person=data.clients.find(x=>x.id===c.id);
      if(person.variants.length>=12)throw Error('고객사마다 시안은 12개까지 보관할 수 있습니다.');
      person.variants.push({id,title,editor:raw});
    })){
      $('proposalVariant').value=id;$('variantTitle').value='';announce('현재 편집 설정을 시안으로 저장했습니다.');
    }
  });
  $('variantLoad').addEventListener('click',()=>{
    const v=variant($('proposalVariant').value);
    if(v){adapter().apply(v.editor);setMode('');announce('저장 시안을 편집 화면에 불러왔습니다.');}
  });
  for(const [id,action] of [['variantClone','clone'],['variantRename','rename'],['variantDelete','delete']]){
    $(id).addEventListener('click',async()=>{
      const c=current(), v=variant($('proposalVariant').value), title=$('variantRenameTitle').value.trim();
      if(!c||!v)return;
      if(action==='rename'&&!title){$('variantRenameTitle').focus();announce('새 시안명을 입력해 주세요.');return;}
      if(action==='delete'&&!confirm('선택한 저장 시안을 삭제할까요? 이미 확정한 제안본은 유지됩니다.'))return;
      const cloneId=P.uid();
      if(await edit(data=>{
        const person=data.clients.find(x=>x.id===c.id);
        const index=person.variants.findIndex(x=>x.id===v.id);
        if(index<0)throw Error('다른 탭에서 시안이 변경되었습니다.');
        if(action==='delete')person.variants.splice(index,1);
        if(action==='rename')person.variants[index].title=title;
        if(action==='clone'){
          if(person.variants.length>=12)throw Error('고객사마다 시안은 12개까지 보관할 수 있습니다.');
          person.variants.push({...structuredClone(person.variants[index]),id:cloneId,title:(v.title.slice(0,55)+' 복제')});
        }
      })){
        if(action==='clone')$('proposalVariant').value=cloneId;
        $('variantRenameTitle').value='';announce('시안 목록을 업데이트했습니다.');
      }
    });
  }
  select('compareDevice',Object.entries(P.DEVICES).map(([id,v])=>[id,v.label]));
  screens('pc-mdi','compareScreen');
  $('compareDevice').addEventListener('change',e=>screens(e.target.value,'compareScreen'));
  $('compareRender').addEventListener('click',()=>{
    const items=[$('compareLeft').value,$('compareRight').value].map(variant);
    if(!items.every(Boolean) || items[0].id===items[1].id){announce('서로 다른 두 시안을 선택해 주세요.');return;}
    dispose();
    const device=$('compareDevice').value, screen=$('compareScreen').value;
    dispose=P.mountFrames($('proposalComparison'),items.map(v=>({device,screen,title:v.title,brand:P.settings(v.editor)})));
    announce('같은 화면과 해상도로 시안을 표시했습니다.');
  });
  for(const [id,d] of Object.entries(P.DEVICES)){
    const label=P.element('label','',{class:'proposal-check'});
    const cb=P.element('input','',{type:'checkbox',name:'proposalDevice',value:id});cb.checked=['pc-mdi','mobile'].includes(id);
    label.append(cb,document.createTextNode(d.label));$('proposalDevices').append(label);
  }
  $('proposalFreeze').addEventListener('click',async()=>{
    const c=current();
    const ids=[...$('proposalChoices').querySelectorAll('input:checked')].map(x=>x.value);
    const devices=[...$('proposalDevices').querySelectorAll('input:checked')].map(x=>x.value);
    if(pending || !c)return;
    if(!ids.length||!devices.length){announce('시안과 업무 환경을 각각 하나 이상 선택해 주세요.');return;}
    const id=P.uid(), created=new Date().toISOString();
    try{
      await edit(data=>{
        const person=data.clients.find(x=>x.id===c.id);
        const variants=ids.map(key=>person.variants.find(v=>v.id===key));
        if(variants.some(v=>!v))throw Error('다른 탭에서 수정한 시안을 다시 선택해 주세요.');
        const value=P.validate({format:'devpack-customer-proposal',version:P.VERSION,customer:c.name,created,
          renderer:'devpack-experience/7f79b47+proposal-v1',devices,
          variants:variants.map(v=>({title:v.title,settings:P.settings(v.editor)}))});
        person.proposals.unshift({id,title:c.name+' 디자인 제안',created,value});
      });
      if(!current()?.proposals.some(p=>p.id===id))return;
      adapter().saveDraft();
      location.href='proposal.html?id='+encodeURIComponent(id);
    }catch(error){announce(error.message);}
  });
  P.get(KEY).then(data=>{
    ready=true;workspace=data || blank();
    let prior='';try{prior=sessionStorage.getItem('dp-proposal-client');}catch(error){}
    changeClient(workspace.clients.some(c=>c.id===prior)?prior:'',false);
    refresh();
  }).catch(error=>announce(error.message));
})();
