/* shared realtime layer: Firebase REST + streaming, or same-browser practice mode */
(function(){
const DB=(window.PORTAL_DB||'').replace(/\/+$/,'');
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const rid=()=>Math.random().toString(36).slice(2,8);
function apply(tree,path,val){
  const k=path.split('/').filter(Boolean);
  if(!k.length)return val||{};
  let o=tree;
  for(let i=0;i<k.length-1;i++){if(!o[k[i]]||typeof o[k[i]]!='object')o[k[i]]={};o=o[k[i]]}
  if(val===null)delete o[k[k.length-1]];else o[k[k.length-1]]=val;
  return tree;
}
function connect(code,onChange,onStatus){
  let state={},offset=0;
  const api={practice:!DB,get state(){return state},now:()=>Date.now()+offset};
  const changed=()=>onChange(state);
  if(DB){
    const base=DB+'/worlds/'+encodeURIComponent(code);
    const es=new EventSource(base+'.json');
    const on=patch=>e=>{const m=JSON.parse(e.data);if(!m)return;
      if(patch)for(const k in m.data)state=apply(state,m.path+'/'+k,m.data[k]);
      else state=apply(state,m.path,m.data);
      changed();onStatus&&onStatus('live')};
    es.addEventListener('put',on(false));es.addEventListener('patch',on(true));
    es.addEventListener('cancel',()=>onStatus&&onStatus('blocked by database rules'));
    es.onerror=()=>onStatus&&onStatus('reconnecting');
    api.update=(obj,keep)=>fetch(base+'.json',{method:'PATCH',body:JSON.stringify(obj),keepalive:!!keep})
      .then(r=>{if(!r.ok)onStatus&&onStatus('save refused ('+r.status+')')}).catch(()=>onStatus&&onStatus('offline'));
    api.stamp={'.sv':'timestamp'};
    api.sync=t=>{offset=t-Date.now()};
  }else{
    const key='pp_world_'+code,ch=new BroadcastChannel(key);
    try{state=JSON.parse(store.get(key))||{}}catch(e){}
    const run=obj=>{for(const k in obj)state=apply(state,k,obj[k]);changed()};
    ch.onmessage=e=>run(e.data);
    api.update=obj=>{run(obj);ch.postMessage(obj);store.set(key,JSON.stringify(state));return Promise.resolve()};
    Object.defineProperty(api,'stamp',{get:()=>Date.now()});
    api.sync=()=>{};
    setTimeout(()=>{changed();onStatus&&onStatus('practice mode')},0);
  }
  api.online=()=>Object.entries(state.players||{}).filter(([,p])=>p&&p.name&&api.now()-p.t<20000);
  api.chat=()=>Object.entries(state.chat||{}).sort((a,b)=>a[0]<b[0]?-1:1).map(e=>e[1]).filter(m=>m&&m.m);
  api.say=(name,text)=>{text=text.trim().slice(0,140);if(!text)return;
    const o={},msg={n:name,m:text,t:api.stamp},look=me().look;if(look)msg.l=look;o['chat/'+Date.now().toString(36)+rid()]=msg;
    const keys=Object.keys(state.chat||{}).sort();keys.slice(0,Math.max(0,keys.length-39)).forEach(k=>o['chat/'+k]=null);
    return api.update(o)};
  return api;
}
function me(){
  let m;try{m=JSON.parse(store.get('pp_me'))}catch(e){}
  return m||{id:rid()+rid(),name:'',code:'000',color:0};
}
const q=new URLSearchParams(location.search);
window.Portal={connect,me,save:m=>store.set('pp_me',JSON.stringify(m)),store,rid,query:q,
  cleanCode:c=>(c||'000').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,24)||'000',
  esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))};
})();
