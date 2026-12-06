/* a proper messenger: replies, reactions, copy, edit, delete, typing, seen, unread */
(function(){
const{esc}=Portal,EMO=['\u{2764}\u{FE0F}','\u{1F602}','\u{1F62E}','\u{1F622}','\u{1F44D}','\u{1F525}'];
function ChatUI(root,getNet,me,opts={}){
 root.classList.add('msgr');
 root.innerHTML=`<header><b class="who">chat</b><span><button type="button" class="find" aria-label="search">search</button>${opts.close?'<button type="button" class="big" aria-label="resize">size</button><button type="button" class="x" aria-label="close">x</button>':''}</span></header>
<input class="q" placeholder="search messages" hidden><div class="list"></div><button type="button" class="down" hidden>new messages</button><div class="typing"></div>
<div class="ctx" hidden><div></div><button type="button">x</button></div>
<form><textarea rows="1" maxlength="1000" placeholder="Message"></textarea><button>Send</button></form><div class="sheet" hidden></div>`;
 const $=s=>root.querySelector(s),list=$('.list'),ta=$('textarea'),sheet=$('.sheet'),ctx=$('.ctx');
 let reply=null,editing=null,sig='',lastTyped=0,seenSent='',limit=null;
 const entries=()=>Object.entries((getNet()&&getNet().state.chat)||{}).filter(([,m])=>m&&m.n&&typeof m.m=='string').sort((a,b)=>a[0]<b[0]?-1:1);
 const mine=m=>m.p?m.p===me.id:m.n===me.name;
 const players=()=>Object.entries((getNet().state.players)||{}).filter(([id,p])=>id!==me.id&&p&&p.name);
 const atBottom=()=>list.scrollHeight-list.scrollTop-list.clientHeight<40;
 const visible=()=>!root.hidden&&!document.hidden;
 const lastKey=()=>{const e=entries();return e.length?e[e.length-1][0]:''};
 const readKey='pp_read_';
 const read=()=>Portal.store.get(readKey+me.code)||'';
 function markRead(){const k=lastKey();if(!k||!visible()||!atBottom())return;Portal.store.set(readKey+me.code,k);if(seenSent!==k){seenSent=k;getNet().update({['players/'+me.id+'/seen']:k})}}
 const linkify=t=>esc(t).replace(/\bhttps?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
 const clock=t=>typeof t=='number'?new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';
 const day=t=>{if(typeof t!='number')return'';const d=new Date(t),n=new Date(),y=new Date(n-864e5);return d.toDateString()==n.toDateString()?'Today':d.toDateString()==y.toDateString()?'Yesterday':d.toLocaleDateString([],{day:'numeric',month:'short'})};
 function paint(force){const net=getNet();if(!net)return;
  const q=$('.q').hidden?'':$('.q').value.toLowerCase(),all=entries().filter(([,m])=>!q||m.m.toLowerCase().includes(q));
  const seenBy=k=>players().filter(([,p])=>p.seen>=k).map(([,p])=>p.name);
  const lastMine=[...all].reverse().find(([,m])=>mine(m));
  const s=JSON.stringify([all,lastMine&&seenBy(lastMine[0]),q]);
  const on=net.online().filter(e=>e[0]!==me.id).map(e=>e[1].name);$('.who').textContent=on.length?on.join(', ')+' online':'chat';
  const typing=players().filter(([,p])=>p.typ&&net.now()-p.typ<4500).map(([,p])=>p.name);$('.typing').textContent=typing.length?typing.join(', ')+' typing...':'';
  if(s!==sig||force){sig=s;const stick=atBottom(),old=list.scrollTop;let prev='',who='';
   list.innerHTML=all.map(([k,m])=>{const d=day(m.t),head=d!==prev?`<div class="day">${d}</div>`:'';if(head)who='';prev=d;const me_=mine(m),grp=who===m.n;who=m.n;
    const r=Object.values(m.r||{}),counts=r.reduce((o,e)=>(o[e]=(o[e]||0)+1,o),{});
    const tick=lastMine&&lastMine[0]===k?(seenBy(k).length?'seen':'sent'):'';
    return`${head}<div class="row_ ${me_?'me':''}"><div class="b" data-k="${esc(k)}">${!me_&&!grp?`<em>${esc(m.n)}</em>`:''}${m.re?`<blockquote data-to="${esc(m.re.k)}"><b>${esc(m.re.n)}</b> ${esc(m.re.m)}</blockquote>`:''}<p class="${m.d?'gone':''}">${m.d?'message deleted':linkify(m.m)}</p><small>${m.e&&!m.d?'edited ':''}${clock(m.t)} ${tick}</small></div>${r.length?`<div class="reacts">${Object.entries(counts).map(([e,n])=>esc(String(e).slice(0,4))+(n>1?n:'')).join(' ')}</div>`:''}</div>`}).join('')||'<p class="empty">Say hello.</p>';
   if(stick||force){list.scrollTop=list.scrollHeight}else list.scrollTop=old}
  $('.down').hidden=atBottom();markRead();opts.onUnread&&opts.onUnread(entries().filter(([k,m])=>k>read()&&!mine(m)&&!m.d).length)}
 function setCtx(title,text){ctx.hidden=!title;if(title)ctx.firstChild.innerHTML=`<b>${esc(title)}</b> ${esc(text.slice(0,70))}`}
 function clear(){reply=null;if(editing){editing=null;ta.value='';grow()}setCtx()}
 function startReply(k){const m=getNet().state.chat[k];if(!m||m.d)return;editing=null;reply={k,n:m.n,m:m.m.slice(0,80)};setCtx('Reply to '+m.n,m.m);ta.focus()}
 function copy(t){const fallback=()=>{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(e){}x.remove()};navigator.clipboard?navigator.clipboard.writeText(t).catch(fallback):fallback()}
 function actions(k){const m=getNet().state.chat[k];if(!m||m.d)return;const mineR=(m.r||{})[me.id];
  sheet.innerHTML=`<div class="emos">${EMO.map(e=>`<button type="button" data-e="${e}" class="${mineR===e?'on':''}">${e}</button>`).join('')}</div><button type="button" data-a="reply">Reply</button><button type="button" data-a="copy">Copy text</button>${mine(m)?'<button type="button" data-a="edit">Edit</button><button type="button" data-a="del">Delete for everyone</button>':''}<button type="button" data-a="no">Cancel</button>`;
  sheet.hidden=false;sheet.onclick=e=>{const b=e.target.closest('button');if(!b)return;sheet.hidden=true;const a=b.dataset.a;
   if(b.dataset.e)getNet().update({['chat/'+k+'/r/'+me.id]:mineR===b.dataset.e?null:b.dataset.e});
   if(a==='reply')startReply(k);if(a==='copy')copy(m.m);
   if(a==='edit'){reply=null;editing=k;ta.value=m.m;grow();setCtx('Editing',m.m);ta.focus()}
   if(a==='del')getNet().update({['chat/'+k+'/m']:'',['chat/'+k+'/d']:1,['chat/'+k+'/r']:null})}}
 /* tap for options, swipe right to reply; long press is left to the phone so text can be selected */
 let start=null;
 list.addEventListener('pointerdown',e=>{const b=e.target.closest('.b');start=b?{b,x:e.clientX,y:e.clientY,t:Date.now(),dx:0}:null});
 list.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start.x;if(Math.abs(e.clientY-start.y)<24&&dx>8){start.dx=dx;start.b.style.transform=`translateX(${Math.min(60,dx)}px)`}});
 const finish=e=>{if(!start)return;const s=start;start=null;s.b.style.transform='';if(s.dx>45)return startReply(s.b.dataset.k);
  if(e.type!=='pointerup'||e.target.closest('a')||String(getSelection()))return;
  const q=e.target.closest('blockquote');if(q){const t=[...list.querySelectorAll('.b')].find(x=>x.dataset.k===q.dataset.to);if(t){t.scrollIntoView({block:'center'});t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),1200)}return}
  if(Date.now()-s.t<400&&Math.abs(e.clientX-s.x)<8&&Math.abs(e.clientY-s.y)<8)actions(s.b.dataset.k)};
 list.addEventListener('pointerup',finish);list.addEventListener('pointercancel',finish);
 list.addEventListener('scroll',()=>{$('.down').hidden=atBottom();markRead()});
 $('.down').onclick=()=>{list.scrollTop=list.scrollHeight;markRead()};
 ctx.querySelector('button').onclick=clear;
 $('.find').onclick=()=>{const q=$('.q');q.hidden=!q.hidden;q.value='';paint(true);if(!q.hidden)q.focus()};$('.q').oninput=()=>paint(true);
 if(opts.close){$('.x').onclick=()=>{ta.blur();opts.close()};$('.big').onclick=()=>{root.classList.toggle('tall');paint(true)}}
 function grow(){ta.style.height='auto';ta.style.height=Math.min(110,ta.scrollHeight+4)+'px'}
 ta.addEventListener('input',()=>{grow();if(Date.now()-lastTyped>2000&&ta.value){lastTyped=Date.now();getNet().update({['players/'+me.id+'/typ']:getNet().stamp})}});
 const touch=matchMedia('(pointer:coarse)').matches;
 ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!touch&&!e.isComposing){e.preventDefault();$('form').requestSubmit()}if(e.key==='Escape')clear()});
 $('form').addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')e.preventDefault()});
 $('form').onsubmit=async e=>{e.preventDefault();const text=ta.value.trim();if(!text)return;const net=getNet(),ed=editing,re=reply;
  ta.value='';grow();reply=editing=null;setCtx();lastTyped=0;net.update({['players/'+me.id+'/typ']:null});
  const ok=ed?await net.update({['chat/'+ed+'/m']:text,['chat/'+ed+'/e']:1}):await net.say(me.name,text,re);
  if(ok===false){ta.value=text;grow();setCtx('Not sent','Check your connection and try again.')}
  list.scrollTop=list.scrollHeight;paint()};
 setInterval(()=>paint(),1500);document.addEventListener('visibilitychange',()=>paint());
 return{paint,open(){paint(true)}}}
window.ChatUI=ChatUI;
})();
