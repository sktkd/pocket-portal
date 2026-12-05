const $=id=>document.getElementById(id),{esc}=Portal;
const T=16,W=56,H=40,COLORS=['#e8604c','#4c7de8','#e8b62c','#9b5de5','#2fae7a','#e86aa6'];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- map: 0 grass 1 water 2 path 3 ruin floor 4 wall ---------- */
const map=Array.from({length:H},()=>Array(W).fill(0));
const rect=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j][i]=v};
rect(0,0,W,1,1);rect(0,H-1,W,1,1);rect(0,0,1,H,1);rect(W-1,0,1,H,1);
rect(5,29,13,7,1);rect(7,28,8,1,1);
rect(9,19,31,2,2);rect(22,7,2,13,2);rect(30,21,2,12,2);
rect(40,10,15,22,3);rect(40,10,15,1,4);rect(40,31,15,1,4);rect(40,10,1,22,4);rect(54,10,1,22,4);
rect(40,19,1,2,3);

const things=[];
const add=(type,x,y,o)=>{const t=Object.assign({type,x,y,id:type+x+'_'+y},o);things.push(t);return t};
add('granny',24,17);add('sign',20,17,{text:'Mossbottom Village. Population: you, probably.'});
add('house',19,14);add('house',28,15);
add('horse',13,16);
[[5,14],[7,17],[5,21],[8,23],[11,12]].forEach(p=>add('apple',...p));
[[33,25],[35,28],[27,27],[36,16],[17,24],[26,24]].forEach(p=>add('rock',...p));
add('frog',14,27);
[[19,5,'red'],[25,4,'blue'],[27,8,'yellow']].forEach(m=>add('shroom',m[0],m[1],{c:m[2]}));
add('sign',22,6,{text:'Mushroom manners: greet the SKY first, then the SUN, then the STRAWBERRY.'});
add('lonely',48,36);add('sign',32,33,{text:'Far to the east, below the old walls, one tree sulks alone.'});
const gate=[add('gate',40,19),add('gate',40,20)];
add('plate',37,7,{n:'a'});add('plate',37,34,{n:'b'});
add('sign',38,19,{text:'TWO FEET HERE, TWO FEET THERE. Stand on both moon stones (far north and far south of this wall) at the same moment.'});
add('mural',43,13);
[['pink',45,24],['green',47,24],['blue',49,24],['gold',51,24]].forEach(b=>add('bell',b[1],b[2],{c:b[0]}));
add('sign',43,22,{text:'The bells want their song. The wall painting in the north corner remembers it. One reads, one rings.'});
add('moon',49,17);
[[43,17],[43,27],[47,15],[51,15],[52,27],[42,29]].forEach((p,i)=>add('pillar',...p,{c:i%3==1?'b':'a'}));const SPOT={x:49,y:20};
const SONG=['blue','pink','gold','green','blue'];
const busy=(x,y)=>map[y][x]||things.some(t=>Math.abs(t.x-x)<2&&Math.abs(t.y-y)<2);
for(let n=0,i=0;n<190&&i<20000;i++){const x=1+rnd()*(W-2)|0,y=1+rnd()*(H-2)|0;
  if(busy(x,y)||(x>16&&x<33&&y>10&&y<24)||(x>34&&x<40)||(x>45&&y>31)||(y>10&&rnd()<.45))continue;add('tree',x,y);n++}

/* ---------- state ---------- */
const me=Portal.me();me.look=Object.assign({skin:0,hair:1,style:0,cloth:me.color||0,hat:0},me.look);me.color=me.look.cloth;let net,S={},joined=false;
const bag=Object.assign({wood:0,stone:0,apple:0,horse:false},(()=>{try{return JSON.parse(Portal.store.get('pp_bag_'+me.id))}catch(e){}})()||{});
const keep=()=>Portal.store.set('pp_bag_'+me.id,JSON.stringify(bag));
const P={x:23*T,y:19*T,dir:1,face:'d',riding:false,moving:false};
const used={},others={};let path=[],target=null,bells=[],plateSince=0,started=false;
const Q=()=>S.quest||{};
const flag=(k,v=true)=>net.update({['quest/'+k]:v});
const huts=()=>Object.entries(S.huts||{}).filter(e=>e[1]);

function goal(){const q=Q();
 if(!q.met)return'The moon lamp went out. Find Granny Moss in the village.';
 if(!q.hut)return`Build a hut: chop wood ${Math.min(bag.wood,5)}/5, tap rocks ${Math.min(bag.stone,3)}/3, then Menu > Build hut.`;
 if(!q.horse)return`Make a horse friend: apples ${Math.min(bag.apple,3)}/3 from the west orchard.`;
 const n=['s1','s2','s3'].filter(k=>q[k]).length;
 if(n<3)return`Map scraps ${n}/3:${q.s1?'':' pond frog.'}${q.s2?'':' north mushrooms.'}${q.s3?'':' the sulking tree.'}`;
 if(!q.gate)return'CO-OP: open the east wall. Hold both moon stones together.';
 if(!q.bells)return'CO-OP: one reads the wall painting, one rings the bells.';
 if(!q.won)return'The map says: three steps south of the stone moon. Dig.';
 return'The moon lamp glows again. Wander, build, chat.';}

/* ---------- dialog ---------- */
function say(title,text,btns){
 $('box').innerHTML=`<h2>${esc(title)}</h2><p>${esc(text)}</p>`;
 (btns||[['Okay']]).forEach(([label,fn])=>{const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>{$('dlg').hidden=true;fn&&fn()};$('box').appendChild(b)});
 $('dlg').hidden=false;path=[];
}
const solid=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return true;const m=map[y][x];if(m==1||m==4)return true;
 return things.some(t=>(t.x==x||(t.type=='house'&&Math.abs(t.x-x)<2))&&t.y==y&&t.type!='plate'&&!(t.type=='gate'&&Q().gate)&&!(t.type=='tree'&&used[t.id]>Date.now()))
  ||huts().some(([,h])=>Math.abs(h.x-x)<2&&h.y==y)};

function use(t){const q=Q(),now=Date.now();
 switch(t.type){
 case'sign':return say('A sign',t.text);
 case'house':return say('A neighbour','Knock knock. Nobody. The curtains look nosy though.');
 case'granny':
  if(!q.met)return say('Granny Moss','Oh, a visitor! Our moon lamp went out and someone hid the moon jar. First, build yourself a hut. Heroes need naps.',[['I will help',()=>flag('met')]]);
  return say('Granny Moss',goal());
 case'tree':if(used[t.id]>now)return;used[t.id]=now+45000;bag.wood+=2;keep();return toast('+2 wood');
 case'rock':if(used[t.id]>now)return toast('This rock needs a minute.');used[t.id]=now+30000;bag.stone++;keep();return toast('+1 stone');
 case'apple':if(used[t.id]>now)return toast('No apples yet. Try another tree.');used[t.id]=now+60000;bag.apple++;keep();return toast('+1 apple');
 case'horse':
  if(bag.horse)return say('Biscuit','Biscuit sniffs your pockets. Use Menu to hop on or off.');
  if(bag.apple<3)return say('Biscuit the horse','She looks at your empty hands, then away. Bring 3 apples.');
  return say('Biscuit the horse','Crunch, crunch, crunch. You are family now.',[['Hop on',()=>{bag.apple-=3;bag.horse=true;keep();P.riding=true;flag('horse')}]]);
 case'frog':
  if(q.s1)return say('Pond frog','Ribbit. I am retired from riddles.');
  return say('Pond frog','What gets wetter the more it dries?',[
   ['A towel',()=>{flag('s1');say('Map scrap!','The frog hands you a damp corner of a map.')}],
   ['A fish',()=>say('Pond frog','Fish do not dry. Rude.')],
   ['The moon',()=>say('Pond frog','Poetic. Wrong.')]]);
 case'shroom':{if(q.s2)return toast('The mushroom bows.');
  const want=['blue','yellow','red'];used.sh=used.sh||[];
  if(want[used.sh.length]!=t.c){used.sh=[];return toast('The mushrooms look offended. Start again.')}
  used.sh.push(t.c);if(used.sh.length<3)return toast(t.c+' mushroom giggles');
  flag('s2');return say('Map scrap!','The mushrooms cough up a second piece.')}
 case'lonely':
  if(q.s3)return say('Sulking tree','It seems cheerier.');
  if(!P.riding)return say('Sulking tree','"I only talk to riders," it mumbles. Come back on horseback.');
  flag('s3');return say('Map scrap!','Flattered by the horse, the tree drops the third piece.');
 case'pillar':return toast('Old stone. Someone carved a tiny moon on it.');
 case'gate':return say('The old wall','No handle. Read the sign beside it.');
 case'mural':return say('Wall painting','The song: '+SONG.join(' , ')+'. The bells are far from here, so tell your friend through the portal.');
 case'bell':
  if(!q.gate||q.bells)return toast(t.c+' bell: ding');
  bells.push(t.c);if(bells.some((c,i)=>SONG[i]!=c)){bells=[];return toast('Sour note! The song restarts.')}
  if(bells.length<SONG.length)return toast(`${t.c} ding ${bells.length}/${SONG.length}`);
  flag('bells');return say('The bells sing','A voice hums: "Three steps south of the stone moon."');
 case'moon':return say('Stone moon','Round, smug, and pointing at the ground to the south.');
 }}

function dig(){flag('won',me.name);say('The moon jar!','Under the soil: a jar of bottled moonlight and a note. "Light is better when someone else sees it." The village lamp blinks on.',[['Send a hello through the portal',()=>net.say(me.name,'I found the moon jar!')],['Stay a while']])}
function build(){
 if(bag.wood<5||bag.stone<3)return say('Not yet','A hut needs 5 wood and 3 stone.');
 const x=P.x/T+.5|0,y=(P.y/T+.5|0)-1;
 if([-1,0,1].some(d=>solid(x+d,y)||map[y][x+d]>1)||x>=38)return say('Too crowded','Find a wide, open patch of grass with room just above you.');
 bag.wood-=5;bag.stone-=3;keep();
 net.update({['huts/'+me.id]:{x,y,c:me.color,n:me.name},'quest/hut':true});toast('Home sweet hut');}
function menu(){const b=[];
 b.push(['Change my character',wardrobe]);
 if(bag.horse)b.push([P.riding?'Hop off Biscuit':'Ride Biscuit',()=>P.riding=!P.riding]);
 b.push([huts().some(h=>h[0]==me.id)?'Move my hut (5 wood, 3 stone)':'Build hut here',build]);
 b.push(['Add portal to phone',()=>location.href='portal.html']);
 b.push(['Restart adventure for everyone',()=>say('Sure?','This resets the quest for the whole world. Huts and chat stay.',[['Yes, restart',()=>net.update({quest:null})],['Keep playing']])]);
 b.push(['Close']);
 say('Pockets',`wood ${bag.wood}, stone ${bag.stone}, apples ${bag.apple}. World ${me.code}.`,b);}

/* ---------- character editor ---------- */
function editor(box){box.innerHTML='<canvas width="34" height="48" style="width:102px;height:144px;image-rendering:pixelated;align-self:center"></canvas>';
 const c=box.firstChild.getContext('2d'),paint=()=>{c.clearRect(0,0,34,48);c.drawImage(Art.person(me.look,'d',0),0,0)};
 [['skin','skin',Art.SKIN.length],['style','hair',Art.STYLES,],['hair','hair colour',Art.HAIR.length],['cloth','outfit',Art.CLOTH.length],['hat','hat',Art.HATS]].forEach(([key,name,opts])=>{
  const n=opts.length||opts,b=document.createElement('button');b.type='button';
  const text=()=>b.textContent=`${name}: ${Array.isArray(opts)?opts[me.look[key]]:me.look[key]+1}`;
  b.onclick=()=>{me.look[key]=(me.look[key]+1)%n;me.color=me.look.cloth;text();paint();if(joined){Portal.save(me);beat()}};text();box.appendChild(b)});paint()}
function wardrobe(){say('Wardrobe','Tap a row to change it.',[['Done']]);const d=document.createElement('div');d.className='ed';editor(d);$('box').insertBefore(d,$('box').lastChild)}

function toast(m){const d=document.createElement('div');d.textContent=m;$('feed').appendChild(d);setTimeout(()=>d.remove(),3500);while($('feed').children.length>4)$('feed').firstChild.remove()}

/* ---------- movement ---------- */
const tile=()=>[Math.floor((P.x+8)/T),Math.floor((P.y+8)/T)];
function route(tx,ty,near){
 const[sx,sy]=tile(),key=(x,y)=>y*W+x,from=new Map([[key(sx,sy),null]]),q=[[sx,sy]];
 while(q.length){const[x,y]=q.shift();
  if(near?Math.abs(x-tx)+Math.abs(y-ty)==1:x==tx&&y==ty){const out=[];let k=key(x,y);while(k!==null){out.unshift([k%W,k/W|0]);k=from.get(k)}return out}
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(!solid(nx,ny)&&!from.has(key(nx,ny))){from.set(key(nx,ny),key(x,y));q.push([nx,ny])}}}
 return null;}
const cv=$('c'),g=cv.getContext('2d');let S_=3,cam={x:0,y:0};
function size(){S_=Math.max(1,Math.floor(Math.min(innerWidth,innerHeight)/360));cv.width=Math.ceil(innerWidth/S_);cv.height=Math.ceil(innerHeight/S_)}
addEventListener('resize',size);size();
cv.addEventListener('pointerdown',e=>{if(!joined)return;
 const x=Math.floor((e.clientX*cv.width/innerWidth/2+cam.x)/T),y=Math.floor((e.clientY*cv.height/innerHeight/2+cam.y)/T);
 if(x<0||y<0||x>=W||y>=H)return;
 const tall={tree:2,apple:2,lonely:2,house:2,granny:1,horse:1,moon:1,mural:1};
 const t=things.find(t=>t.y==y&&(t.x==x||(t.type=='house'&&Math.abs(t.x-x)<2))&&solid(t.x,t.y))||things.find(t=>(t.x==x||(t.type=='house'&&Math.abs(t.x-x)<2))&&t.y>y&&t.y-y<=(tall[t.type]||0));
 const r=t?route(t.x,t.y,true):route(x,y,false);
 if(r){path=r;target=t||null}else toast("Can't get there yet.")});
const keys={};
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;keys[e.key.toLowerCase()]=1;if(e.key==' '&&!$('act').hidden){e.preventDefault();$('act').click()}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});

function nearby(){const[x,y]=tile();
 if(Q().bells&&!Q().won&&x==SPOT.x&&y==SPOT.y)return{label:'Dig here',fn:dig};
 const t=things.find(t=>Math.abs(t.x-x)+Math.abs(t.y-y)==1&&t.type!='plate'&&solid(t.x,t.y));
 return t&&{label:{granny:'Talk',sign:'Read',house:'Knock',tree:'Chop',rock:'Collect stone',apple:'Pick apple',horse:'Pet horse',frog:'Talk to frog',shroom:'Greet '+t.c,lonely:'Talk to tree',gate:'Inspect',pillar:'Look',mural:'Look',bell:'Ring '+t.c,moon:'Look'}[t.type],fn:()=>use(t)}}

function step(dt){
 if(!$('dlg').hidden)return P.moving=false;
 const sp=(P.riding?130:68)*dt;let dx=(keys.arrowright||keys.d||0)-(keys.arrowleft||keys.a||0),dy=(keys.arrowdown||keys.s||0)-(keys.arrowup||keys.w||0);
 P.moving=false;
 if(dx||dy){path=[];target=null;
  const free=(nx,ny)=>![[3,8],[12,8],[3,15],[12,15]].some(([a,b])=>solid((nx+a)/T|0,(ny+b)/T|0));
  if(dx&&free(P.x+dx*sp,P.y)){P.x+=dx*sp;P.moving=true}if(dy&&free(P.x,P.y+dy*sp)){P.y+=dy*sp;P.moving=true}
  if(dx){P.dir=dx;P.face='s'}else P.face=dy<0?'u':'d';
 }else if(path.length){const[tx,ty]=path[0],ax=tx*T-P.x,ay=ty*T-P.y,d=Math.hypot(ax,ay);
  if(Math.abs(ax)>1){P.dir=Math.sign(ax);P.face='s'}else if(Math.abs(ay)>1)P.face=ay<0?'u':'d';
  if(d<=sp){P.x=tx*T;P.y=ty*T;path.shift();if(!path.length&&target){const t=target;target=null;use(t)}}
  else{P.x+=ax/d*sp;P.y+=ay/d*sp}P.moving=true}
}

/* ---------- co-op stones ---------- */
function onPlate(){const set={};const mark=(x,y)=>{for(const p of things)if(p.type=='plate'&&p.x==Math.floor((x+8)/T)&&p.y==Math.floor((y+8)/T))set[p.n]=true};
 mark(P.x,P.y);net.online().forEach(([id,p])=>{if(id!=me.id)mark(p.x,p.y)});return set}
let aloneSince=0;
function coop(now){const q=Q();if(!q.s1||!q.s2||!q.s3||q.gate)return;
 const s=onPlate(),alone=!net.online().some(e=>e[0]!=me.id&&e[1].x>=0);
 const mine=s.a||s.b;
 if(alone&&mine){aloneSince=aloneSince||now}else aloneSince=0;
 const cat=aloneSince&&now-aloneSince>20000;
 if((s.a&&s.b)||cat){plateSince=plateSince||now;if(now-plateSince>1500){flag('gate');toast(cat?'A passing cat sat on the other stone. The wall opens!':'The wall rumbles open!')}}else plateSince=0;}

/* ---------- drawing ---------- */
const land=Art.ground(map),bushes=[];
for(let n=0,i=0;n<110&&i<3000;i++){const x=1+rnd()*(W-2)|0,y=1+rnd()*(H-2)|0;if(map[y][x]||things.some(t=>t.x==x&&t.y==y))continue;
 if(things.some(t=>t.type=='tree'&&Math.abs(t.x-x)<3&&Math.abs(t.y-y)<3)){bushes.push([x*T+(rnd()*8-4),y*T,rnd()*6|0]);n++}}
const motes=Array.from({length:34},()=>[rnd(),rnd(),rnd()*6.28]);
/* sprites are painted at 2 art pixels per world unit; (x,y) is the tile's top left, the sprite stands on its bottom edge */
const stand=(img,x,y,dy=0)=>g.drawImage(img,Math.round((x+8-cam.x)*2-img.width/2),Math.round((y+16-cam.y)*2-img.height+dy));
const shadow=(x,y,rx)=>{const cx=Math.round((x+8-cam.x)*2),cy=Math.round((y+15-cam.y)*2);g.fillStyle='#0c2a2a3a';for(let j=-4;j<=4;j++){const k=Math.round(rx*Math.sqrt(1-j*j/20));g.fillRect(cx-k+3,cy+j,k*2,1)}};
function label(x,y,text){g.font='bold 11px "Roboto Mono",monospace';g.textAlign='center';const w=Math.ceil(g.measureText(text).width)+8,X=Math.round((x+8-cam.x)*2),Y=Math.round((y-cam.y)*2);
 g.fillStyle='#2a1a28cc';g.fillRect(X-w/2|0,Y-11,w,14);g.fillStyle='#fff';g.fillText(text,X,Y)}
function person(x,y,look,face,dir,mv,riding,name){const f=mv?(performance.now()/130|0)%4:0;
 shadow(x,y,riding?24:12);
 const img=Art.person(look,riding?'s':face,riding?0:f),flip=(riding||face=='s')&&dir<0;
 const put=(i,dy,dx=0)=>{g.save();g.translate(Math.round((x+8-cam.x)*2),Math.round((y+16-cam.y)*2));if(flip)g.scale(-1,1);g.drawImage(i,-i.width/2+dx,-i.height+dy);g.restore()};
 if(riding){const bob=mv?f%2*2:0;put(img,-18+bob,-3);put(Art.horse(mv?f%2:0),bob)}else put(img,0);
 if(name)label(x,y-(riding?22:11),name)}
const behind=(t,w,h)=>t.y*T>P.y+2&&t.y*T-P.y<h&&Math.abs(t.x*T-P.x)<w;
function thing(t){const x=t.x*T,y=t.y*T,now=Date.now(),q=Q();
 const fade=(img,w,h)=>{g.globalAlpha=behind(t,w,h)?.45:1;stand(img,x,y,2);g.globalAlpha=1};
 switch(t.type){
 case'tree':if(used[t.id]>now){shadow(x,y,13);stand(Art.stump(),x,y,1);break}shadow(x,y,28);fade(Art.tree((t.x*5+t.y*3)%12),16,36);break;
 case'apple':shadow(x,y,28);fade(Art.appleTree(!(used[t.id]>now)),16,36);break;
 case'lonely':shadow(x,y,36);fade(Art.lonely(),20,40);break;
 case'house':shadow(x,y,50);fade(Art.hut('#c9544a'),26,44);smoke(x,y);break;
 case'granny':shadow(x,y,12);stand(Art.person({skin:1,hair:5,style:2,cloth:3},'d',(now/900|0)%2?0:2),x,y);if(!q.met){const b=Math.sin(now/200)*2|0;label(x,y-13+b/2,'!')}break;
 case'horse':if(!bag.horse||!P.riding){shadow(x,y,22);stand(Art.horse((now/700|0)%2),x,y,1)}break;
 case'gate':if(!q.gate)stand(Art.prop('gate'),x,y,2);break;
 case'plate':{const lit=onPlate()[t.n],X=(x-cam.x)*2|0,Y=(y-cam.y)*2|0,box=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(X+a,Y+b,w,h)};
  box(2,6,28,22,'#4e4863');box(4,6,24,18,lit?'#ffe9a0':'#a29cb8');box(4,6,24,2,lit?'#fffbe0':'#cdc8dc');box(11,10,10,10,lit?'#fff':'#d8d4e8');box(16,9,8,8,lit?'#ffe9a0':'#a29cb8');
  if(lit){g.fillStyle='#fff2a844';g.fillRect(X-2,Y-14,36,40)}break}
 default:{const k={shroom:'shroom:',bell:'bell:',pillar:'pillar:'}[t.type];shadow(x,y,t.type=='moon'?18:13);stand(Art.prop(k?k+t.c:t.type),x,y,3)}
 }}
function smoke(x,y){const now=performance.now()/900;for(let i=0;i<4;i++){const k=(now+i/4)%1,s=4+k*8|0;g.fillStyle=`rgba(244,240,250,${.7*(1-k)})`;g.fillRect(Math.round((x+8-cam.x)*2+26+Math.sin(k*6+i)*5+k*10),Math.round((y+16-cam.y)*2-106-k*38),s,s)}}
function draw(){const q=Q(),vw=cv.width/2,vh=cv.height/2,now=performance.now();
 cam.x=Math.round(Math.max(0,Math.min(W*T-vw,P.x+8-vw/2))*2)/2;cam.y=Math.round(Math.max(0,Math.min(H*T-vh,P.y+8-vh/2))*2)/2;
 g.imageSmoothingEnabled=false;g.fillStyle='#16302c';g.fillRect(0,0,cv.width,cv.height);g.drawImage(land,Math.round(-cam.x*2),Math.round(-cam.y*2));
 for(let y=cam.y/T|0;y<=Math.min(H-1,(cam.y+vh)/T|0);y++)for(let x=cam.x/T|0;x<=Math.min(W-1,(cam.x+vw)/T|0);x++)if(map[y][x]==1){const k=(x*7+y*11+(now/260|0))%13;if(k<3){g.fillStyle=k==1?'#e8fbff':'#9fd8ee';g.fillRect((x*T-cam.x)*2+6+k*3,(y*T-cam.y)*2+10+(x*5+y)%14,8,1)}}
 if(q.bells&&!q.won){g.fillStyle='#c8323c';for(let i=0;i<20;i++){g.fillRect((SPOT.x*T-cam.x)*2+6+i,(SPOT.y*T-cam.y)*2+6+i,3,3);g.fillRect((SPOT.x*T-cam.x)*2+25-i,(SPOT.y*T-cam.y)*2+6+i,3,3)}}
 const seen_=(x,y)=>x>cam.x-60&&x<cam.x+vw+60&&y>cam.y-30&&y<cam.y+vh+80;
 const list=things.filter(t=>seen_(t.x*T,t.y*T)).map(t=>[t.y*T+(t.type=='plate'?-999:0),()=>thing(t)]);
 bushes.forEach(b=>seen_(b[0],b[1])&&list.push([b[1]-1,()=>stand(Art.bush(b[2]),b[0],b[1])]));
 huts().forEach(([,h])=>list.push([h.y*T,()=>{const x=h.x*T,y=h.y*T;shadow(x,y,50);g.globalAlpha=behind(h,26,44)?.45:1;stand(Art.hut(COLORS[h.c]||COLORS[0]),x,y,2);g.globalAlpha=1;smoke(x,y);label(x,y+22,h.n)}]));
 net.online().forEach(([id,p])=>{if(id==me.id||p.x<0)return;const o=others[id]||(others[id]={x:p.x,y:p.y});
  if(Math.hypot(p.x-o.x,p.y-o.y)>90){o.x=p.x;o.y=p.y}o.x+=(p.x-o.x)*.25;o.y+=(p.y-o.y)*.25;
  list.push([o.y,()=>person(o.x,o.y,p.look||{cloth:p.color},p.face||'d',p.dir,p.moving,p.riding,p.name)])});
 list.push([P.y,()=>person(P.x,P.y,me.look,P.face,P.dir,P.moving,P.riding,me.name)]);
 list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 if(q.won){g.fillStyle='#fff3a833';for(const r of[60,38,20])g.fillRect((24*T+8-cam.x)*2-r,(13*T-cam.y)*2-r,r*2,r*2);g.fillStyle='#fffbe0';g.fillRect((24*T+4-cam.x)*2,(13*T-4-cam.y)*2,16,16)}
 /* drifting pollen, and a soft darkening at the edges for depth */
 motes.forEach((m,i)=>{const X=(m[0]*cv.width+now*.008*(1+i%3)-cam.x*2)%cv.width,Y=(m[1]*cv.height+Math.sin(now/900+m[2])*14-cam.y*2)%cv.height;g.fillStyle=i%2?'#fff6b0cc':'#ffffffaa';g.fillRect((X+cv.width)%cv.width|0,(Y+cv.height)%cv.height|0,2,2)});
 const v=g.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.35,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.75);v.addColorStop(0,'#0000');v.addColorStop(1,'#0a1c2a66');g.fillStyle=v;g.fillRect(0,0,cv.width,cv.height)
}

/* ---------- loop + net ---------- */
let last=performance.now(),sent=0,sig='',act=null,seen=null;
function beat(){const o={};const d={name:me.name,color:me.color,x:Math.round(P.x),y:Math.round(P.y),dir:P.dir,face:P.face,look:me.look,riding:P.riding,moving:P.moving,t:net.stamp};o['players/'+me.id]=d;net.update(o);sent=performance.now()}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 step(dt);coop(Date.now());draw();
 const s=[P.x|0,P.y|0,P.riding,P.moving].join();
 if((s!=sig&&now-sent>120)||now-sent>5000){sig=s;beat()}
 act=nearby();$('act').hidden=!act;if(act&&$('act').textContent!=act.label)$('act').textContent=act.label;
 $('goal').textContent=goal();
 const on=net.online().filter(e=>e[0]!=me.id).map(e=>e[1].name);
 $('info').textContent=(on.length?'online: '+on.join(', '):'no friends online yet')+(net.practice?' (practice mode)':'');
 requestAnimationFrame(frame)}
function chatPaint(){const m=net.chat();$('log').innerHTML=m.map(x=>`<p class="msg"><b>${esc(x.n)}</b>${esc(x.m)}</p>`).join('')||'<p class="dim">Nothing yet.</p>';$('log').scrollTop=1e6}
function changed(s){S=s;if(!net)return;const mine=(s.players||{})[me.id];if(mine&&!net.practice&&performance.now()-sent<1500&&typeof mine.t=='number')net.sync(mine.t);
 const m=net.chat();
 if(seen)m.filter(x=>!seen.has(x.m+x.n)&&x.n!=me.name).forEach(x=>toast(x.n+': '+x.m));
 seen=new Set(m.map(x=>x.m+x.n));if(!$('chat').hidden)chatPaint()}
$('act').onclick=()=>act&&act.fn();
$('chatb').onclick=()=>{$('chat').hidden=!$('chat').hidden;chatPaint()};$('cx').onclick=()=>{$('ci').blur();$('chat').hidden=true};
/* keep the chat box above the phone keyboard */
const vv=window.visualViewport,lift=()=>{const k=Math.max(0,innerHeight-vv.height-vv.offsetTop);$('chat').style.bottom=k>80?k+8+'px':''};
if(vv){vv.addEventListener('resize',lift);vv.addEventListener('scroll',lift)}
$('cf').onsubmit=e=>{e.preventDefault();net.say(me.name,$('ci').value);$('ci').value='';chatPaint()};
$('menub').onclick=menu;
$('nm').value=me.name;$('cd').value=Portal.query.get('world')||me.code;
editor($('cols'));
$('jf').onsubmit=e=>{e.preventDefault();me.name=$('nm').value.trim();if(!me.name)return;me.code=Portal.cleanCode($('cd').value);Portal.save(me);
 $('join').hidden=true;P.riding=false;
 net=Portal.connect(me.code,s=>{net&&changed(s)},st=>{if(st!='live'&&st!=window.lastSt)toast(st);window.lastSt=st});S=net.state;joined=true;
 beat();if(!started){started=true;requestAnimationFrame(frame)}};
addEventListener('pagehide',()=>net&&net.update({['players/'+me.id+'/t']:0},true));
if(me.name&&!Portal.query.has('ask'))$('jf').requestSubmit();
window.G={P,bag,things,use,dig,build,get q(){return Q()},get net(){return net}};
