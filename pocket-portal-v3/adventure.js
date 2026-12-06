/* ties odlings, the new region, touch controls and friend tools into the world */
(function(){
const{K,TYPES}=Odd,{esc}=Portal;
Object.assign(bag,Object.assign({team:[],box:[],ribbons:5,charms:{},seen:{},gifts:{}},bag));
const heal=()=>{bag.team.concat(bag.box).forEach(m=>m.hp=Odd.stats(m).hp);keep()};
const KEEPERS=[
 {n:'Keeper Pell',charm:'Tide charm',mons:[[9,4],[4,6]],look:{skin:0,hair:4,style:1,cloth:1,hat:0},hi:'The tide teaches patience. Leafy friends do well against it. Shall we?'},
 {n:'Keeper Ona',charm:'Ember charm',mons:[[8,10],[2,11]],look:{skin:3,hair:3,style:3,cloth:0,hat:0},hi:'Mind the warm rocks. Ready?'},
 {n:'Keeper Fen',charm:'Leaf charm',mons:[[6,11],[0,11],[1,13]],look:{skin:2,hair:1,style:2,cloth:4,hat:3},hi:'Quietly now. The grove is listening.'},
 {n:'The Lantern Warden',charm:'Warden light',mons:[[10,12],[5,12],[3,13],[1,13]],look:{skin:1,hair:5,style:1,cloth:3,hat:2},hi:'Three charms. Then let us see what you light up.'}];
const charms=()=>[0,1,2].filter(i=>bag.charms[i]).length;
function starter(){say('Granny Moss','Nobody should walk the tall grass alone. These three were napping in my teapot cupboard. Who goes with you?',
 [0,2,4].map(k=>[`${K[k].n} (${K[k].t})`,()=>{bag.team.push(Odd.make(k,5));bag.seen[k]=2;keep();say(K[k].n,K[k].d+' Rest at any rest hut. Ribbons befriend wild odlings.',[['Hello, '+K[k].n,()=>{if(!Q().met)use0(things.find(t=>t.type=='granny'))}]])}]))}

const use0=use;use=function(t){
 if(t.type=='granny'){if(!bag.team.length)return starter();
  if(!bag.ribbons){bag.ribbons=3;keep();return say('Granny Moss','Out of ribbons? Here, three from my sewing tin.')}}
 if(t.type=='rest'){heal();if(bag.ribbons<5)bag.ribbons=5;keep();return say('Rest hut','Warm soup and a nap. Your odlings feel new, and your ribbon pocket holds at least five.')}
 if(t.type=='folk')return say(t.name,t.line);
 if(t.type=='keeper'){const k=KEEPERS[t.k];
  if(!bag.team.length)return say(k.n,'Come back with an odling. Granny Moss in Mossbottom can help.');
  if(bag.charms[t.k])return say(k.n,'That was a good match.',[['Rematch',()=>{if(!Battle.keeper(k.n,k.mons))say(k.n,'Rest your odlings first.')}],['Bye']]);
  if(t.k==3&&charms()<3)return say(k.n,`You hold ${charms()} of 3 charms. Come back with all three.`);
  return say(k.n,k.hi,[['Battle',()=>{if(!Battle.keeper(k.n,k.mons,()=>{bag.charms[t.k]=1;bag.ribbons+=5;keep();say(k.charm+'!',t.k==3?'The south light blazes. Your name is in the keepers book.':'You earned a charm and 5 ribbons.');net.say(me.name,'I earned the '+k.charm+'!')}))say(k.n,'Your odlings need a rest first.')}],['Not yet']])}
 return use0(t)};

const nearby0=nearby;nearby=function(){if(Battle.open)return null;const[x,y]=tile();
 const t=things.find(t=>t.type=='rest'?Math.abs(t.x-x)<=1&&Math.abs(t.y-y)==1||t.y==y&&Math.abs(t.x-x)==2:(t.type=='folk'||t.type=='keeper')&&Math.abs(t.x-x)+Math.abs(t.y-y)==1);
 if(t)return{label:t.type=='rest'?'Rest':'Talk',fn:()=>use(t)};
 const here=nearby0();if(here)return here;
 const f=net.online().find(([id,p])=>id!=me.id&&p.x>=0&&Math.hypot(p.x-P.x,p.y-P.y)<26);
 return f&&{label:f[1].name+' ...',fn:()=>friend(f[0])}};

const goal0=goal;goal=function(){if(!bag.team.length)return'Visit Granny Moss in the village. She has someone for you.';
 if(Q().won){if(bag.charms[3])return'You are a keeper of the light. Wander, duel, chat.';return charms()<3?`Keeper charms ${charms()}/3. Head south past Whisper Meadow.`:'Find the Warden at the south light.'}
 return goal0()};

/* ---------- friends ---------- */
const players=()=>Object.entries(net.state.players||{}).filter(([id,p])=>id!=me.id&&p.name);
function emote(e){net.update({['players/'+me.id+'/emo']:{e,t:net.stamp}});toast('You: '+e)}
function friend(id){const p=(net.state.players||{})[id];say(p.name,'What shall we do?',[['Duel',()=>Battle.challenge(id)],['Send an odling',()=>Battle.gift(id)],['Wave',()=>emote('\u{1F44B}')],['Send love',()=>emote('\u{1F49B}')],['Close']])}
function goTo(p){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[0,0]]){const x=Math.floor((p.x+8)/T)+a,y=Math.floor((p.y+8)/T)+b;if(!solid(x,y)){if(x>40&&y>9&&y<32&&!Q().gate)break;P.x=x*T;P.y=y*T;path=[];toast('Portal hop! You are beside '+p.name);return}}toast('The portal cannot land there.')}
function friends(){const on=net.online().filter(e=>e[0]!=me.id);
 if(!on.length)return say('Friends','Nobody else is here right now. Share your link:\n'+inviteLink(),[['Copy invite link',invite],['Close']]);
 say('Friends here','Pick someone.',[...on.flatMap(([id,p])=>[...(p.x>=0?[[`Hop to ${p.name}`,()=>goTo(p)]]:[]),[`${p.name}: duel / gift`,()=>friend(id)]]),['Call everyone: come here!',()=>emote('come here!')],['Copy invite link',invite],['Close']])}
const inviteLink=()=>location.href.split('?')[0]+'?world='+me.code;
function invite(){const l=inviteLink();if(navigator.share)navigator.share({title:'Come to my world',url:l}).catch(()=>{});else(navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(()=>toast('Invite copied'),()=>say('Invite link',l))}

/* ---------- team screens ---------- */
function teamScreen(){say('Your odlings',bag.team.length?`Charms ${charms()}/3. Ribbons ${bag.ribbons}. The first one walks with you.`:'None yet. Visit Granny Moss.',
 [...bag.team.map((m,i)=>[`${i==0?'> ':''}${K[m.k].n} Lv ${m.lv}  ${m.hp}/${Odd.stats(m).hp}`,()=>detail(m)]),...(bag.box.length?[[`Toy box (${bag.box.length})`,boxScreen]]:[]),['Field notes',notes],['Close']]);
 bag.team.forEach((m,i)=>icon($('box').querySelectorAll('button')[i],m.k))}
function icon(b,k){const c=Odd.sprite(k),i=document.createElement('canvas');i.width=i.height=48;i.getContext('2d').drawImage(c,0,0);i.style.cssText='width:36px;height:36px;image-rendering:pixelated;vertical-align:middle;margin-right:8px';b.prepend(i)}
function detail(m){const s=Odd.stats(m),k=K[m.k];say(k.n,`${k.d} ${k.t[0].toUpperCase()+k.t.slice(1)} type. Level ${m.lv}, xp ${m.xp}/${Odd.need(m)}. Attack ${s.atk}, defence ${s.def}, speed ${s.spd}.`,
 [['Walk with me',()=>{bag.box=bag.box.filter(x=>x!==m);bag.team=[m,...bag.team.filter(x=>x!==m)];while(bag.team.length>6)bag.box.push(bag.team.pop());keep();teamScreen()}],...(bag.team.includes(m)&&bag.team.length>1?[['Put in toy box',()=>{bag.team=bag.team.filter(x=>x!==m);bag.box.push(m);keep();teamScreen()}]]:[]),['Back',teamScreen]])}
function boxScreen(){say('Toy box','Odlings napping here.',[...bag.box.slice(0,12).map(m=>[`${K[m.k].n} Lv ${m.lv}`,()=>detail(m)]),['Back',teamScreen]])}
function notes(){say('Field notes',K.map((k,i)=>bag.seen[i]==2?`${k.n}: befriended`:bag.seen[i]?`${k.n}: seen`:'???').join(' · '),[['Back',teamScreen]])}

/* ---------- main menu ---------- */
const menu0=menu;menu=function(){menu0();const box=$('box'),first=box.querySelector('button');
 [['Odlings',teamScreen],['Friends and invite',friends],['Map',bigMap]].forEach(([t,fn])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('dlg').hidden=true;fn()};box.insertBefore(b,first)})};
$('menub').onclick=()=>menu();

/* ---------- map ---------- */
const mini=document.createElement('canvas');mini.id='mini';mini.width=W;mini.height=H;mini.hidden=true;$('top').appendChild(mini);
function mapPaint(c){const g2=c.getContext('2d');const col=['#6fae55','#3d8fc4','#dcbd86','#bdb4c9','#6d6784','#3f8a47','#ecd9a0','#8a7a72','#a5713f'];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){g2.fillStyle=col[map[y][x]];g2.fillRect(x,y,1,1)}
 things.forEach(t=>{const c={tree:'#2f6e43',house:'#c9544a',rest:'#fff',keeper:'#ffd23f',granny:'#c79cff'}[t.type];if(c){g2.fillStyle=c;g2.fillRect(t.x-(t.type!='tree'),t.y-(t.type!='tree'),t.type=='tree'?1:3,t.type=='tree'?1:2)}});
 net&&net.online().forEach(([id,p])=>{if(p.x<0)return;g2.fillStyle=id==me.id?'#fff':'#ff3d7f';g2.fillRect(p.x/T-1,p.y/T-1,3,3)});
 g2.fillStyle='#141414';g2.fillRect(P.x/T-1,P.y/T-1,3,3);g2.fillStyle='#fff';g2.fillRect(P.x/T,P.y/T,1,1)}
function bigMap(){say('Map','You are the black dot. Pink: friends. Yellow: keepers. White: rest huts.');const c=document.createElement('canvas');c.width=W;c.height=H;c.style.cssText='width:100%;max-height:52dvh;object-fit:contain;image-rendering:pixelated';mapPaint(c);$('box').insertBefore(c,$('box').querySelector('button'))}
mini.onclick=bigMap;setInterval(()=>{if(joined){mini.hidden=false;mapPaint(mini)}},700);

/* ---------- drag anywhere to steer ---------- */
const stick=document.createElement('div');stick.id='stick';stick.hidden=true;stick.innerHTML='<i></i>';document.body.appendChild(stick);
let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId,on:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.hypot(dx,dy);
 if(d>14)drag.on=true;if(!drag.on)return;path=[];target=null;stick.hidden=false;stick.style.left=drag.x+'px';stick.style.top=drag.y+'px';const k=Math.min(1,32/(d||1));stick.firstChild.style.transform=`translate(${dx*k}px,${dy*k}px)`;
 drag.v=d>10?[dx/d,dy/d]:null});
const drop=e=>{if(!drag||e.pointerId!=drag.id)return;if(!drag.on&&e.type=='pointerup')tap(e);drag=null;stick.hidden=true;for(const k of['arrowleft','arrowright','arrowup','arrowdown'])keys[k]=0};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);addEventListener('blur',()=>{drag=null;stick.hidden=true});

/* ---------- walking, grass, companion ---------- */
let lastTile='',cool=0;const trails={};
/* each companion walks a few steps behind its person, and catches up after a portal hop */
function follow(key,x,y,dir){let t=trails[key];const last=t&&t[t.length-1];
 if(!last||Math.hypot(x-last[0],y-last[1])>30)t=trails[key]=[[x-(dir<0?-16:16),y,dir],[x,y,dir]];
 else if(Math.hypot(x-last[0],y-last[1])>3){t.push([x,y,dir]);if(t.length>7)t.shift()}
 while(t.length>2&&Math.hypot(x-t[0][0],y-t[0][1])>22)t.shift();
 return t[0]}
const step0=step;step=function(dt){
 if(Battle.open)return P.moving=false;
 if(drag&&drag.on){const v=drag.v||[0,0];keys.arrowright=v[0]>.38?1:0;keys.arrowleft=v[0]<-.38?1:0;keys.arrowdown=v[1]>.38?1:0;keys.arrowup=v[1]<-.38?1:0}
 step0(dt);
 const[x,y]=tile(),k=x+','+y;
 if(k!=lastTile){lastTile=k;if(cool>0)cool--;else if(map[y][x]==5&&bag.team.some(m=>m.hp>0)&&$('dlg').hidden&&Math.random()<.11){cool=5;path=[];target=null;drag=null;stick.hidden=true;for(const k in keys)keys[k]=0;Battle.wild(y<52?0:x<22&&y<74?1:x>38?2:y>73?3:1)}}};
const odd=(k,x,y,dir)=>{const img=Odd.sprite(k),bob=(performance.now()/260|0)%2;shadow(x,y,13);g.save();g.translate(Math.round((x+8-cam.x)*2),Math.round((y+16-cam.y)*2)-bob);if(dir<0)g.scale(-1,1);g.drawImage(img,-18,-34,36,36);g.restore()};
const person0=person;person=function(x,y,look,face,dir,mv,riding,name){
 const mine=name===me.name&&x===P.x&&y===P.y;
 const other=!mine&&net.online().find(([id,p])=>id!=me.id&&p.name===name);
 const k=mine?bag.team[0]&&bag.team[0].k:other&&other[1].pal;
 const at=Number.isInteger(k)&&K[k]&&!riding&&follow(mine?'me':other[0],x,y,dir);
 if(at&&at[1]<=y)odd(k,...at);
 person0(x,y,look,face,dir,mv,riding,name);
 if(at&&at[1]>y)odd(k,...at)};
/* friends see who is walking with you */
const beat0=beat;beat=function(){beat0();net.presence({pal:bag.team[0]?bag.team[0].k:null})};
const thing0=thing;thing=function(t){const x=t.x*T,y=t.y*T;
 if(t.type=='keeper'){const k=KEEPERS[t.k];shadow(x,y,12);stand(Art.person(k.look,'d',0),x,y);label(x,y-11,bag.charms[t.k]?k.n.replace('Keeper ',''):'★ '+k.n.replace('Keeper ',''));return}
 if(t.type=='folk'){shadow(x,y,12);stand(Art.person(t.look,'d',(performance.now()/1100+t.x|0)%2?0:2),x,y);return}
 if(t.type=='rest'){shadow(x,y,50);g.globalAlpha=behind(t,26,44)?.45:1;stand(Art.hut('#3f9a78'),x,y,2);g.globalAlpha=1;smoke(x,y);label(x,y+22,'rest hut');return}
 if(t.type=='house'&&t.roof){shadow(x,y,50);stand(Art.hut(t.roof),x,y,2);return}
 return thing0(t)};
const draw0=draw;draw=function(){draw0();const now=performance.now(),vw=cv.width/2,vh=cv.height/2;
 /* grass blades drawn over ankles */
 for(let y=cam.y/T|0;y<=Math.min(H-1,(cam.y+vh)/T|0);y++)for(let x=cam.x/T|0;x<=Math.min(W-1,(cam.x+vw)/T|0);x++)if(map[y][x]==5){const near=Math.abs(x*T-P.x)<10&&Math.abs(y*T-P.y)<10,X=Math.round((x*T-cam.x)*2),Y=Math.round((y*T-cam.y)*2),s=near?(now/90|0)%2*2:0;
  for(let i=0;i<4;i++){const bx=X+2+i*8+(i%2)*s;g.fillStyle='#2f6e38';g.fillRect(bx,Y+22,6,10);g.fillStyle='#4f9a46';g.fillRect(bx+1,Y+18,2,10);g.fillRect(bx+4,Y+21,2,8);g.fillStyle='#9fd464';g.fillRect(bx+1,Y+18,2,3)}}
 net&&net.online().forEach(([id,p])=>{if(p.x<0)return;const mine=id==me.id,x=mine?P.x:p.x,y=mine?P.y:p.y;
  if(p.emo&&net.now()-p.emo.t<4500)label(x,y-24,String(p.emo.e).slice(0,12));
  if(!mine){const sx=(x+8-cam.x)*2,sy=(y+8-cam.y)*2;if(sx<0||sy<0||sx>cv.width||sy>cv.height){const cx=cv.width/2,cy=cv.height/2,k=Math.min((cx-40)/Math.abs(sx-cx||1),(cy-150)/Math.abs(sy-cy||1)),X=cx+(sx-cx)*k,Y=cy+(sy-cy)*k;g.fillStyle='#ff3d7f';g.fillRect(X-5,Y-5,10,10);label(X/2+cam.x-8,Y/2+cam.y-6,p.name)}}});
 /* evening and night follow the player's own clock */
 const h=new Date().getHours(),dark=h>=20||h<5?.34:h>=18||h<7?.17:0;
 if(dark){g.fillStyle=`rgba(22,28,78,${dark})`;g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='lighter';
  things.forEach(t=>{if(t.type!='house'&&t.type!='rest')return;const X=(t.x*T+8-cam.x)*2,Y=(t.y*T-cam.y)*2;if(X<-60||Y<-60||X>cv.width+60||Y>cv.height+60)return;const r=g.createRadialGradient(X,Y,2,X,Y,56);r.addColorStop(0,`rgba(255,190,90,${dark})`);r.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=r;g.fillRect(X-56,Y-56,112,112)});g.globalCompositeOperation='source-over'}};
window.Adventure={friends,teamScreen,heal};
})();
