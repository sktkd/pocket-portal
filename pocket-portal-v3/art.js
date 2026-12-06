/* hand-built pixel art: every sprite is painted once, with light from the top left, then cached */
(function(){
let s=1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,seedAt=n=>{s=(n*7919+13)%2147483646+1;rnd();rnd()};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,w|0,h|0)};
 const oval=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const k=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.4)*(ry+.4)))));r(cx-k,cy+y,k*2+1,1,col)}};
 return{c,g,r,oval}};
function outline(c,col){const g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h),a=d.data,hit=[];
 const op=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&a[(y*w+x)*4+3]>200;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]<=200&&(op(x+1,y)||op(x-1,y)||op(x,y+1)||op(x,y-1)))hit.push(x,y);
 g.fillStyle=col;for(let i=0;i<hit.length;i+=2)g.fillRect(hit[i],hit[i+1],1,1);return c}
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),t=f<0?[30,20,60]:[255,246,214],k=Math.abs(f);
 return'#'+[16,8,0].map((b,i)=>Math.round(((n>>b)&255)*(1-k)+t[i]*k).toString(16).padStart(2,'0')).join('')};
const cache={},memo=(k,f)=>cache[k]||(cache[k]=f());

/* clumps of individual leaves, darker low and right, brighter high and left */
function foliage(p,cx,cy,rx,ry,ramp,n){
 p.oval(cx,cy,rx,ry,ramp[0]);
 const clumps=[];for(let i=0;i<n;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*.82;clumps.push([cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d])}
 clumps.sort((a,b)=>a[1]-b[1]);
 for(const[x,y]of clumps){const lit=-((x-cx)/rx*.55+(y-cy)/ry*.85),base=Math.max(1,Math.min(3,Math.round(1.8+lit*1.7)));
  p.oval(x|0,(y+2)|0,6,5,ramp[0]);p.oval(x|0,y|0,6,4,ramp[base]);
  for(let j=0;j<9;j++){const lx=x-6+rnd()*11,ly=y-5+rnd()*7,hi=Math.min(4,base+(ly<y-1?1:0));p.r(lx,ly,2,1,ramp[hi]);p.r(lx+1,ly+1,1,1,ramp[Math.max(0,hi-2)])}}}
function trunk(p,x,top,bot,w){p.r(x,top,w,bot-top,'#6b4430');p.r(x,top,3,bot-top,'#9a6a45');p.r(x+w-3,top,3,bot-top,'#472b24');
 for(let y=top+2;y<bot-3;y+=3)p.r(x+2+rnd()*(w-5),y,1,2+rnd()*3,'#472b24');
 p.r(x-3,bot-3,4,3,'#6b4430');p.r(x+w-1,bot-4,4,4,'#472b24');p.r(x-5,bot-1,3,1,'#6b4430');p.r(x+w+3,bot-1,3,1,'#472b24')}
const LEAF=[['#17402f','#235c3a','#35804a','#57a552','#9bcf66'],['#143a3a','#1f5750','#2f7a62','#4b9d70','#86c98c'],['#2d4a22','#47702a','#6b9934','#98c043','#d2e26e'],['#6a2c35','#9a4236','#c8643a','#e8923f','#f7c95c']];
function tree(v){return memo('t'+v,()=>{seedAt(v+3);const p=mk(72,92),ramp=LEAF[[0,0,1,2,0,3][v%6]];
 if(v%3==1){ /* pine */
  trunk(p,32,66,88,8);
  for(let t=5;t>=0;t--){const y=12+t*11,half=10+t*4;
   for(let i=0;i<=17;i++){const k=Math.round(half*i/17)+((i%4<2)?1:0);p.r(36-k,y-10+i,k*2,1,i>13?ramp[0]:ramp[1]);p.r(36-k,y-10+i,k*.9,1,i>13?ramp[1]:ramp[2])}
   for(let j=0;j<half*3;j++){const dy=rnd()*15,k=half*dy/17,x=36-k+rnd()*k*2,lit=x<36;p.r(x,y-9+dy,1,3,ramp[lit?3:2]);if(lit&&rnd()<.3)p.r(x,y-9+dy,1,1,ramp[4]);p.r(x+1,y-7+dy,1,2,ramp[0])}}
 }else{
  trunk(p,31,50,88,10);p.r(24,50,10,3,'#6b4430');p.r(40,46,10,3,'#472b24');
  foliage(p,21,46,19,16,ramp,22);foliage(p,51,45,19,17,ramp,22);foliage(p,36,28,26,23,ramp,55);foliage(p,36,52,17,11,ramp,12);
 }
 return outline(p.c,'#102a24')})}
function appleTree(full){return memo('ap'+full,()=>{seedAt(91);const p=mk(72,92),ramp=LEAF[2];trunk(p,31,48,88,10);foliage(p,36,34,28,24,ramp,60);foliage(p,22,48,16,12,ramp,14);foliage(p,51,48,16,12,ramp,14);
 if(full)[[18,30],[30,18],[48,24],[55,44],[24,50],[40,40],[36,56],[46,54]].forEach(([x,y])=>{p.oval(x,y,3,3,'#8e1f2f');p.oval(x-1,y-1,2,2,'#e3433f');p.r(x-2,y-2,1,1,'#ffd9c9');p.r(x,y-5,1,2,'#4d3320')});
 return outline(p.c,'#102a24')})}
function lonely(){return memo('lone',()=>{seedAt(17);const p=mk(88,100),ramp=['#3b2a55','#55407a','#7861a6','#a08ac9','#d6c4ec'];trunk(p,38,52,96,12);
 foliage(p,44,36,36,28,ramp,80);foliage(p,22,56,16,14,ramp,14);foliage(p,68,58,15,14,ramp,14);
 for(let i=0;i<14;i++){const x=12+rnd()*66,y=50+rnd()*14;p.r(x,y,1,10+rnd()*12,ramp[2]);p.r(x+1,y+3,1,6,ramp[3])}
 p.r(40,66,2,3,'#1d1230');p.r(46,66,2,3,'#1d1230');p.r(41,74,6,1,'#1d1230');p.r(40,75,1,1,'#1d1230');p.r(47,75,1,1,'#1d1230');return outline(p.c,'#241738')})}
function stump(){return memo('stump',()=>{const p=mk(32,24);p.r(9,9,14,12,'#6b4430');p.r(9,9,4,12,'#9a6a45');p.r(19,9,4,12,'#472b24');p.oval(16,9,7,3,'#e2b87c');p.oval(16,9,4,1,'#b9864f');p.r(15,9,2,1,'#e2b87c');p.r(5,19,5,2,'#6b4430');p.r(22,19,6,2,'#472b24');return outline(p.c,'#2a1a1a')})}
function bush(v){return memo('b'+v,()=>{seedAt(v+50);const p=mk(34,28);foliage(p,17,15,13,9,LEAF[v%3],14);if(v%2)for(let i=0;i<6;i++){const x=7+rnd()*20,y=8+rnd()*12;p.r(x,y,2,2,'#f48fb1');p.r(x,y,1,1,'#fff')}return outline(p.c,'#102a24')})}

function hut(col){return memo('h'+col,()=>{seedAt(33);const p=mk(112,112),r=p.r;
 /* chimney */
 r(76,12,14,30,'#8d8794');for(let y=14;y<40;y+=5)for(let x=76+(y%2?0:3);x<89;x+=7){r(x,y,6,4,'#aaa4b0');r(x,y,6,1,'#cbc6d0')}r(74,9,18,4,'#6d6877');r(74,9,18,1,'#cbc6d0');
 /* plaster walls + timber frame */
 r(18,56,76,42,'#efd9ac');for(let i=0;i<260;i++)r(19+rnd()*74,57+rnd()*40,2,1,rnd()<.5?'#e2c793':'#f9e8c4');
 r(18,56,76,7,'#c4a273');
 const beam=(x,y,w,h)=>{r(x,y,w,h,'#7a4d33');r(x,y,w>h?w:1,w>h?1:h,'#a8754c');r(w>h?x:x+w-1,w>h?y+h-1:y,w>h?w:1,w>h?1:h,'#4a2d24')};
 beam(18,56,5,42);beam(89,56,5,42);beam(40,62,4,36);beam(68,62,4,36);beam(18,62,76,3);
 /* stone footing */
 r(15,94,82,12,'#6f6a78');for(let y=95;y<105;y+=5)for(let x=16+(y%2)*5;x<92;x+=11){const w=Math.min(10,96-x);r(x,y,w,4,'#98939f');r(x,y,w,1,'#c3bfca');r(x,y+3,w,1,'#7d7885')}
 /* door */
 r(46,72,20,28,'#4a2d24');p.oval(55,73,10,7,'#4a2d24');r(48,73,16,27,'#a56a3e');p.oval(55,74,8,5,'#a56a3e');
 for(let x=52;x<64;x+=4){r(x,71,1,29,'#74462d');r(x+1,71,1,29,'#c08452')}r(48,79,16,2,'#4d4650');r(48,91,16,2,'#4d4650');r(59,86,3,3,'#ffd35c');r(59,86,1,1,'#fff3c0');
 r(43,100,26,5,'#b9b4c0');r(43,100,26,1,'#e0dce6');
 /* lit windows with shutters + flower boxes */
 for(const x of[25,75]){r(x-1,69,13,16,'#4a2d24');r(x+1,71,9,12,'#ffd873');r(x+1,71,9,4,'#fff0b0');r(x+5,71,1,12,'#7a4d33');r(x+1,76,9,1,'#7a4d33');r(x+2,72,2,2,'#fffdf0');
  r(x-5,70,4,14,shade(col,-.15));r(x+12,70,4,14,shade(col,-.35));for(let y=72;y<83;y+=3){r(x-5,y,4,1,shade(col,-.5));r(x+12,y,4,1,shade(col,-.6))}
  r(x-3,86,17,5,'#8a5638');r(x-3,86,17,1,'#b98159');for(let i=0;i<9;i++){const fx=x-3+rnd()*15,fy=82+rnd()*4;r(fx,fy+2,2,3,'#3f8a47');r(fx,fy,3,3,['#ff7a8a','#fff','#ffcf4d','#c79cff'][i%4]);r(fx+1,fy+1,1,1,'#e8892f')}}
 /* roof: rows of rounded shingles */
 for(let row=0;row<8;row++){const y=16+row*6,half=18+row*5.4;
  r(56-half,y,half*2,7,shade(col,-.45));
  for(let x=56-half+(row%2)*4;x<56+half-1;x+=8){const w=Math.min(7,56+half-x),t=(x-56)/half,f=-t*.2+(rnd()-.5)*.16;r(x,y,w,5,shade(col,f));r(x+1,y+5,w-2,1,shade(col,f));r(x,y,w,1,shade(col,f+.3));r(x+w-1,y+1,1,4,shade(col,f-.25))}}
 r(35,12,42,5,shade(col,-.35));r(35,12,42,2,shade(col,.25));
 r(6,64,100,3,'#4a2d24');r(6,64,100,1,'#a8754c');
 /* round attic window */
 p.oval(56,40,10,10,'#4a2d24');p.oval(56,40,8,8,'#ead2a4');p.oval(56,40,6,6,'#7fc6e8');r(56,34,1,13,'#4a2d24');r(50,40,13,1,'#4a2d24');r(52,36,3,2,'#e8f8ff');
 /* ivy, lantern, barrel */
 for(let i=0;i<46;i++){const x=17+rnd()*8+(i<20?0:-2),y=64+rnd()*32;r(x,y,3,2,['#2f6e3f','#4f9a4c','#84c25c'][rnd()*3|0])}
 r(68,74,1,4,'#2b2430');r(66,78,6,7,'#3a3340');r(67,79,4,5,'#ffe08a');r(68,80,2,2,'#fff');
 r(94,86,13,19,'#8a5638');r(95,86,3,19,'#b98159');r(104,86,3,19,'#5e3829');r(94,90,13,2,'#4d4650');r(94,99,13,2,'#4d4650');p.oval(100,86,6,2,'#c99a68');
 return outline(p.c,'#2a1a28')})}

/* ---------- people ---------- */
const SKIN=['#ffe0c2','#f2c095','#c98a5e','#8c5a3c'],HAIR=['#2b1d1d','#6b3f28','#d9a24a','#b8452f','#6d4fa8','#e6e3ee'],
 CLOTH=['#e8604c','#4c7de8','#e8b62c','#9b5de5','#2fae7a','#e86aa6'],STYLES=['short','long','bun','curls'],HATS=['none','straw hat','wizard hat','leaf'];
function person(look,face,f){const L=Object.assign({skin:0,hair:1,style:0,cloth:0,hat:0},look);
 return memo(['p',L.skin,L.hair,L.style,L.cloth,L.hat,face,f].join(),()=>{const p=mk(34,48),r=p.r,sk=SKIN[L.skin],hc=HAIR[L.hair],c=CLOTH[L.cloth],side=face=='s',up=face=='u';
 const lift=f==1?[2,0]:f==3?[0,2]:[0,0],bob=f%2;
 /* legs + boots */
 [[side?12:11,lift[0]],[side?18:19,lift[1]]].forEach(([x,l])=>{r(x,36,5,8-l,'#4a4a72');r(x,36,2,8-l,'#65659a');r(x-(side?0:1),42-l,side?7:6,4,'#5e3829');r(x-(side?0:1),42-l,side?7:6,1,'#9a6a45')});
 const y=bob;
 if(L.style==1&&!up){r(8,12+y,18,16,shade(hc,-.2))}
 /* tunic, belt, arms */
 r(10,24+y,14,13,c);r(9,32+y,16,6,c);r(10,24+y,4,13,shade(c,.22));r(20,24+y,5,14,shade(c,-.28));r(9,37+y,16,1,shade(c,-.5));
 r(10,32+y,14,2,'#5e3829');if(!up)r(16,32+y,3,2,'#ffd35c');
 if(!up&&!side){r(14,24+y,6,2,'#fff4dc');r(16,26+y,2,2,'#fff4dc')}
 (side?[[15,lift[0]-lift[1]]]:[[6,lift[1]-lift[0]],[24,lift[0]-lift[1]]]).forEach(([x,d],i)=>{r(x,25+y+d/2,4,8,shade(c,i?-.3:.1));r(x,32+y+d/2,4,3,sk)});
 /* head */
 r(10,8+y,14,16,sk);r(8,10+y,18,12,sk);r(21,10+y,5,12,shade(sk,-.12));r(11,23+y,12,1,shade(sk,-.25));
 if(!up){const eyes=side?[20]:[12,19];eyes.forEach(x=>{r(x,15+y,3,4,'#2a1a28');r(x,15+y,1,2,'#fff')});
  (side?[18]:[9,22]).forEach(x=>r(x,19+y,3,1,'#f08f86'));r(side?21:15,21+y,side?2:4,1,'#a85252')}
 /* hair */
 const H=(x,yy,w,h,k)=>r(x,yy+y,w,h,k?shade(hc,k):hc);
 H(9,6,16,6);H(11,4,12,3);H(7,9,3,8);H(24,9,3,8,-.2);H(12,5,7,2,.3);H(10,7,3,2,.2);
 if(up){H(8,9,18,13);H(10,21,14,2,-.2);H(11,10,3,9,.15)}
 else if(side){H(7,9,8,12);H(15,9,9,3)}
 else{H(9,11,6,2);H(13,12,3,1);H(20,11,5,2,-.15)}
 if(L.style==1){H(6,11,4,17);H(24,11,4,17,-.25);if(up)H(8,18,18,12);if(side)H(6,14,7,15)}
 if(L.style==2){p.oval(side?10:17,3+y,5,4,hc);r(side?8:14,1+y,3,2,shade(hc,.3));H(12,6,10,1,-.35)}
 if(L.style==3)[[7,7],[11,3],[17,2],[23,4],[26,9],[6,13],[27,15],[7,18],[25,20]].forEach(([x,yy],i)=>{p.oval(x,yy+y,3,3,i%2?hc:shade(hc,.14));r(x-1,yy-1+y,1,1,shade(hc,.4))});
 if(L.hat==1){H(0,0,0,0);r(4,8+y,26,3,'#e8c46a');r(4,10+y,26,1,'#b8903f');r(10,2+y,14,7,'#f2d47e');r(10,7+y,14,2,c);r(11,3+y,5,2,'#fff0b0')}
 if(L.hat==2){for(let i=0;i<11;i++)r(17-i*.8-1,i+y-1,i*1.6+2,1,i%4?'#4b3b8f':'#6a58b8');r(6,9+y,22,3,'#3a2c72');r(6,9+y,22,1,'#8b78d8');r(15,5+y,3,1,'#ffe27a');r(16,4+y,1,3,'#ffe27a')}
 if(L.hat==3){r(17,1+y,1,6,'#3f6b32');p.oval(21,3+y,4,2,'#6fbf4a');r(18,2+y,5,1,'#c6ea7a')}
 return outline(p.c,'#2a1a28')})}
function horse(f){return memo('horse'+f,()=>{const p=mk(60,48),r=p.r,c='#b9743f',l='#dd9c5c',d='#80482f',m='#4a2a26';
 [[13,0,d],[20,1,c],[34,1,d],[41,0,c]].forEach(([x,o,k])=>{const u=(f+o)%2*2;r(x,31,5,13-u,k);r(x,42-u,6,4,m);r(x,38-u,5,2,'#f3e3d0')});
 p.oval(28,27,18,9,c);p.oval(24,23,12,4,l);p.oval(31,32,13,3,d);
 r(39,13,10,16,c);r(39,13,3,15,l);p.oval(48,13,8,6,c);r(50,14,9,7,c);r(54,17,6,5,'#e8b98c');r(57,18,2,1,m);r(46,9,4,3,l);
 r(43,3,3,6,c);r(49,3,3,6,d);r(44,5,1,3,'#f0a0a0');r(52,11,2,3,'#1c1016');r(52,11,1,1,'#fff');
 for(let i=0;i<16;i++){r(35+(i%3)+i*.35-(i>9?4:0),27-i*1.4,6,3,i%2?m:'#653a2c')}r(46,6,5,5,m);
 for(let i=0;i<14;i++)r(11-i*.55,20+i*1.3,5,3,i%2?m:'#653a2c');
 r(22,18,13,8,'#b8404f');r(22,18,13,2,'#e8707a');r(22,25,13,2,'#ffd35c');r(26,16,6,3,'#5e3829');
 return outline(p.c,'#2a1a1a')})}

/* ---------- props ---------- */
function prop(name){return memo('q'+name,()=>{const[k,v]=name.split(':');seedAt(name.length*31+(v||'').length);
 const p=mk(k=='moon'?44:40,k=='moon'||k=='mural'?64:44),r=p.r,o=p.oval;
 if(k=='rock'){o(19,33,15,9,'#6d6980');o(17,30,13,9,'#938fa6');o(14,26,8,5,'#b9b6ca');o(28,36,8,5,'#827e96');r(10,23,6,2,'#dedcea');r(21,28,1,7,'#5a566c');r(22,34,4,1,'#5a566c');o(10,38,6,2,'#4f8c46');r(8,36,5,1,'#8fc65e')}
 if(k=='sign'){r(17,24,6,18,'#7a4d33');r(17,24,2,18,'#a8754c');r(4,8,32,20,'#c8925a');r(4,8,32,3,'#ecc089');r(4,25,32,3,'#8a5638');for(let y=14;y<24;y+=4)r(9,y,16+rnd()*8,2,'#6b4430');[6,32].forEach(x=>r(x,11,2,2,'#4d4650'))}
 if(k=='frog'){o(20,40,17,3,'#2f7a4a');o(20,31,13,9,'#4f9e46');o(18,28,9,5,'#7cc457');o(13,21,5,5,'#5cae4b');o(27,21,5,5,'#4f9e46');[13,27].forEach(x=>{o(x,21,3,3,'#fff6c8');r(x-1,20,3,3,'#1c1016');r(x-1,20,1,1,'#fff')});o(20,35,8,4,'#cfe88a');r(13,29,14,1,'#245c2c');r(5,37,8,4,'#4f9e46');r(27,37,8,4,'#3d8238')}
 if(k=='shroom'){const c={red:'#e0453f',blue:'#4576dd',yellow:'#efb62c'}[v];o(20,36,6,6,'#f4e3c4');r(14,24,12,14,'#f4e3c4');r(22,24,4,14,'#d3b996');o(20,21,17,9,shade(c,-.3));o(19,18,15,8,c);o(15,15,8,3,shade(c,.3));r(8,29,25,2,'#c4a482');[[11,19],[21,13],[28,21],[18,24]].forEach(([x,y])=>{o(x,y,2,2,'#fff6e6')});r(16,32,2,3,'#3a2430');r(22,32,2,3,'#3a2430');o(33,38,4,3,c);r(31,40,4,3,'#f4e3c4')}
 if(k=='bell'){const c={pink:'#e86aa6',green:'#2fae7a',blue:'#4c7de8',gold:'#e8b62c'}[v];r(4,4,5,38,'#7a4d33');r(31,4,5,38,'#4a2d24');r(2,2,36,5,'#a8754c');r(19,7,2,6,'#4d4650');o(20,18,7,6,c);r(13,18,15,11,c);r(10,28,21,5,shade(c,-.2));r(15,17,3,12,shade(c,.4));r(24,19,4,13,shade(c,-.35));o(20,35,2,2,'#4d4650')}
 if(k=='moon'){r(8,52,28,10,'#6d6980');r(8,52,28,2,'#b9b6ca');r(13,40,18,13,'#8d89a2');o(22,24,17,18,'#cfcbe0');o(18,19,12,12,'#ebe8f6');o(29,32,6,5,'#a9a4c2');[[14,15,3],[28,15,2],[12,31,2]].forEach(([x,y,s])=>{o(x,y,s,s,'#b6b1cc');r(x-1,y-1,2,1,'#fff')});r(15,23,3,4,'#3a3450');r(26,23,3,4,'#3a3450');r(18,32,9,2,'#3a3450')}
 if(k=='mural'){r(3,8,34,54,'#9c96ac');r(5,10,30,48,'#e4d8bc');r(3,6,34,5,'#c3bfd0');for(let i=0;i<5;i++){const x=7+i*5.4,y=20+(i%2)*12,c=['#4c7de8','#e86aa6','#e8b62c','#2fae7a','#4c7de8'][i];r(x+2,y,1,9,'#4a3b46');o(x+1,y+9,2,2,c)}for(let i=0;i<30;i++)r(6+rnd()*27,46+rnd()*10,2,1,'#c4b491')}
 if(k=='gate'){r(2,4,36,40,'#5d5772');r(5,8,30,36,'#8a5638');for(let x=10;x<34;x+=7){r(x,8,1,36,'#4a2d24');r(x+1,8,1,36,'#b98159')}r(5,15,30,3,'#4d4650');r(5,33,30,3,'#4d4650');o(20,25,5,5,'#ffd35c');o(22,23,4,4,'#8a5638')}
 if(k=='pillar'){const h=v=='b'?24:48,top=62-h;p.c.height=64;r(5,56,30,7,'#6d6880');r(5,56,30,2,'#c3bfd0');r(10,top,20,h-6,'#a39db4');r(10,top,5,h-6,'#cdc8dc');r(24,top,6,h-6,'#706a86');for(let x=16;x<24;x+=4)r(x,top,1,h-6,'#827c98');
  if(v=='b'){for(let x=10;x<30;x+=4)r(x,top-rnd()*7,4,8,x<18?'#cdc8dc':'#938da8')}else{r(6,top-6,28,7,'#b9b4c8');r(6,top-6,28,2,'#e4dfea');r(8,top+1,24,3,'#706a86')}
  for(let i=0;i<26;i++)r(9+rnd()*(i<12?8:20),(i<12?top+rnd()*h*.8:50+rnd()*10),3,2,['#3f7a45','#6aa653','#9bcf66'][rnd()*3|0])}
 return outline(p.c,'#2a1a28')})}

/* ---------- the ground, painted once ---------- */
function ground(map){const H=map.length,W=map[0].length,F=32,p=mk(W*F,H*F),r=p.r,at=(x,y)=>x<0||y<0||x>=W||y>=H?1:map[y][x];
 const noise=(x,y,n)=>{const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5;return v-Math.floor(v)},X=Math.floor(x/n),Y=Math.floor(y/n),u=x/n-X,v=y/n-Y,m=(a,b,t)=>a+(b-a)*t*t*(3-2*t);return m(m(h(X,Y),h(X+1,Y),u),m(h(X,Y+1),h(X+1,Y+1),u),v)};
 const G=['#5d9c4c','#6cac50','#7dbb56','#8fc95d'];
 for(let y=0;y<H*F;y+=4)for(let x=0;x<W*F;x+=4){const n=noise(x,y,90)*.7+noise(x,y,28)*.3;r(x,y,4,4,G[Math.min(3,Math.max(0,(n-.2)*6.2|0))])}
 seedAt(4);
 for(let i=0;i<W*H*7;i++){const x=rnd()*W*F|0,y=rnd()*H*F|0,t=rnd();r(x,y,1,4,'#4c8a43');r(x+2,y+1,1,3,t<.5?'#a9db6a':'#4c8a43');r(x-2,y+2,1,2,'#a9db6a')}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const m=map[y][x],X=x*F,Y=y*F;if(!m)continue;
  if(m==5){r(X,Y,F,F,'#579a48');for(let i=0;i<40;i++)r(X+rnd()*30,Y+rnd()*28,2,5,rnd()<.5?'#3f7d3a':'#6fb350');continue}
  const base={1:'#3d8fc4',2:'#d9bb84',3:'#b9b0c4',4:'#8d86a0',6:'#ecd9a0',7:'#8a7468',8:'#a5713f'}[m];r(X,Y,F,F,base);
  if(m==6){for(let i=0;i<34;i++)r(X+rnd()*30,Y+rnd()*30,2,2,['#d9c284','#f8ecc0','#cbb274'][rnd()*3|0]);if(rnd()<.07){p.oval(X+16,Y+18,4,3,'#f4b8a8');r(X+13,Y+18,7,1,'#d98c7e')}}
  if(m==7){for(let i=0;i<7;i++){const a=X+rnd()*22|0,b=Y+rnd()*22|0;r(a,b,10,8,['#7a655a','#9a8476','#6c584f'][rnd()*3|0]);r(a,b,10,2,'#b9a393');r(a,b+7,10,2,'#4f403a')}if(at(x,y+1)!=7){r(X,Y+20,F,12,'#5a4840');for(let i=3;i<30;i+=7)r(X+i,Y+21,2,10,'#44352f');r(X,Y+20,F,2,'#c4ae9c')}if(at(x,y-1)!=7)r(X,Y,F,3,'#cdb9a8')}
  if(m==8){for(let j=0;j<F;j+=8){r(X,Y+j,F,7,['#b57e48','#a5713f','#966536'][rnd()*3|0]);r(X,Y+j,F,1,'#d9a766');r(X,Y+j+7,F,1,'#5e3d24');r(X+3+rnd()*4,Y+j+3,2,2,'#4d4650')}if(at(x,y+1)==1)r(X,Y+28,F,4,'#5e3d24')}
  if(m==1){for(let i=0;i<26;i++)r(X+rnd()*28,Y+rnd()*30,3+rnd()*8,2,['#3582b8','#489fd0','#5db2dc'][rnd()*3|0])}
  if(m==2){for(let i=0;i<46;i++)r(X+rnd()*30,Y+rnd()*30,2,2,['#c9a56d','#e9d09c','#b8935f'][rnd()*3|0]);for(let i=0;i<2;i++){const a=X+3+rnd()*24,b=Y+3+rnd()*24;p.oval(a|0,b|0,3,2,'#a98c66');r(a-2,b-2,4,1,'#f0ddb4')}}
  if(m==3){for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=X+i*16,b=Y+j*16;r(a+1,b+1,14,14,['#c6bed0','#bdb4c9','#cdc6d6'][rnd()*3|0]);r(a+1,b+1,14,1,'#e4dfea');r(a+1,b+14,14,1,'#958da8')}if(rnd()<.18){p.oval(X+16,Y+16,5,3,'#7dab62');r(X+13,Y+14,5,1,'#a9db6a')}}
  if(m==4){r(X,Y,F,12,'#bdb7cc');r(X,Y,F,2,'#e4dfea');r(X,Y+12,F,3,'#4e4863');for(let j=15;j<32;j+=9)for(let i=-((j%2)*8);i<32;i+=16){const a=Math.max(0,i),w=Math.min(15,32-a,i+15);r(X+a,Y+j,w,8,'#8d86a0');r(X+a,Y+j,w,1,'#b0aac0');r(X+a,Y+j+7,w,1,'#5d5772')}if(rnd()<.4)for(let i=0;i<9;i++)r(X+rnd()*28,Y+rnd()*14,3,3,'#6a9c52')}
  /* ragged, shaded edges against the grass */
  if(m==1||m==2)[[0,-1],[0,1],[-1,0],[1,0]].forEach(([dx,dy])=>{if(at(x+dx,y+dy)==m||(m==2&&at(x+dx,y+dy)!=0))return;
   for(let i=0;i<F;i+=2){const d=3+(rnd()*5|0),e=(o,n,col)=>dy?r(X+i,dy<0?Y+o:Y+F-o-n,2,n,col):r(dx<0?X+o:X+F-o-n,Y+i,n,2,col);
    if(m==2){e(0,d,G[2]);e(d,2,'#b08a57')}else{const deep=dy<0?10:4;e(0,deep,'#8a6a4a');e(0,3,'#6cac50');e(3,1,'#4c8a43');e(deep,3,'#2a678f');e(deep+4+(rnd()*3|0),2,'#bfeaf5')}}})}
 /* old floor: shadow under the walls, cracks, rubble, moss and a faded ring round the stone moon */
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(map[y][x]!=3)continue;const X=x*F,Y=y*F;
  if(at(x,y-1)==4){r(X,Y,F,10,'#2a1f4455');r(X,Y+10,F,6,'#2a1f4426')}if(at(x-1,y)==4){r(X,Y,10,F,'#2a1f4455')}
  if(rnd()<.3){let a=X+rnd()*24,b=Y+rnd()*24;for(let i=0;i<14;i++){r(a,b,2,1,'#756d8c');r(a,b+1,2,1,'#e0dbe8');a+=rnd()*4-1;b+=rnd()*3-.5}}
  if(rnd()<.14){const a=X+6+rnd()*16|0,b=Y+8+rnd()*16|0;p.oval(a+2,b+3,7,3,'#514a6655');p.oval(a,b,5,4,'#9992ac');r(a-3,b-3,5,2,'#d6d1e2')}
  if(rnd()<.16)for(let i=0;i<22;i++)r(X+8+rnd()*18-rnd()*8,Y+10+rnd()*14,3,2,['#4f8549','#6a9c52','#8fbc62'][rnd()*3|0])}
 const mx=49*F+16,my=18*F;for(let a=0;a<6.28;a+=.045){const x=mx+Math.cos(a)*86,y=my+Math.sin(a)*74;r(x,y,4,4,'#7b7397');r(mx+Math.cos(a)*72,my+Math.sin(a)*62,3,3,'#e6e1ee')}
 for(let i=0;i<620;i++){const x=rnd()*W*F|0,y=rnd()*H*F|0;if(map[y/F|0][x/F|0])continue;const c=['#ff8794','#ffffff','#ffd24d','#c7a0ff','#7fd0ff'][rnd()*5|0];
  for(let j=0;j<1+rnd()*4;j++){const a=x+rnd()*18-9,b=y+rnd()*14-7;r(a+1,b+3,1,5,'#3f7d39');r(a-1,b+5,2,1,'#3f7d39');r(a-1,b+1,5,2,c);r(a,b,3,4,c);r(a+1,b+1,1,2,'#e8892f');r(a,b,1,1,'#fff')}}
 return p.c}
window.Art={mk,outline,tree,appleTree,lonely,stump,bush,hut,person,horse,prop,ground,SKIN,HAIR,CLOTH,STYLES,HATS};
})();
