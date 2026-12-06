/* Odlings: original toy-like creatures, with their art and the battle arithmetic */
(function(){
const TYPES={leaf:'#5aa84e',ember:'#e8703c',tide:'#3f90cc',plain:'#a08a78'};
const BEATS={leaf:'tide',tide:'ember',ember:'leaf'};
const K=[
 {n:'Acornab',t:'leaf',hp:30,atk:9,def:8,spd:7,evo:1,m:['Bonk','Seed Flick','Curl Up'],d:'An acorn that decided to have feet.'},
 {n:'Thornoak',t:'leaf',hp:44,atk:14,def:13,spd:9,m:['Bonk','Root Slam','Curl Up'],d:'Wears its own small forest.'},
 {n:'Wickmoth',t:'ember',hp:26,atk:11,def:6,spd:11,evo:3,m:['Flutter','Spark Puff','Rest'],d:'A candle stub with paper wings.'},
 {n:'Lanternwing',t:'ember',hp:38,atk:17,def:9,spd:15,m:['Flutter','Lamp Flare','Rest'],d:'Lights the way home, if it likes you.'},
 {n:'Kettlesnail',t:'tide',hp:34,atk:8,def:10,spd:5,evo:5,m:['Nudge','Steam Spout','Tuck In'],d:'Whistles when it is happy.'},
 {n:'Samovault',t:'tide',hp:52,atk:13,def:16,spd:7,m:['Nudge','Boil Over','Tuck In'],d:'Carries tea for the whole village.'},
 {n:'Buttonfrog',t:'leaf',hp:28,atk:9,def:7,spd:10,m:['Hop','Thread Whip','Mend'],d:'One button eye is newer than the other.'},
 {n:'Sockworm',t:'plain',hp:30,atk:10,def:8,spd:8,m:['Wiggle','Static Cling','Mend'],d:'The other one is still missing.'},
 {n:'Cinderpip',t:'ember',hp:32,atk:11,def:11,spd:6,m:['Roll','Hot Pebble','Rest'],d:'A warm stone with opinions.'},
 {n:'Bellyjelly',t:'tide',hp:27,atk:10,def:7,spd:12,m:['Bump','Chime Splash','Mend'],d:'Rings softly when the tide turns.'},
 {n:'Kitebat',t:'plain',hp:25,atk:11,def:6,spd:16,m:['Swoop','Tail Snap','Rest'],d:'Someone let go of the string.'},
];
const art={};
function sprite(k){if(art[k])return art[k];const p=Art.mk(48,48),r=p.r,o=p.oval;
 const eyes=(x1,x2,y,s=3)=>{[x1,x2].forEach(x=>{r(x,y,s,s+1,'#241626');r(x,y,1,2,'#fff')})};
 const blush=(x1,x2,y)=>{r(x1,y,3,2,'#f4918a');r(x2,y,3,2,'#f4918a')};
 if(k==0||k==1){const b=k;r(15,41,6,4,'#6b4430');r(28,41,6,4,'#6b4430');o(24,30,13+b*3,12+b*2,'#a5713f');o(22,28,11+b*3,10+b*2,'#c99358');o(18,26,5,6,'#e2b476');
  o(24,19-b*2,15+b*3,8+b,'#5e3f2a');o(22,17-b*2,12+b*3,6+b,'#80583a');for(let i=0;i<14+b*8;i++)r(11-b*2+(i*7)%(26+b*5),13-b*2+(i*5)%9,3,2,i%2?'#a9825a':'#4a2f20');r(23,6-b*3,3,6,'#5e3f2a');o(30,7-b*3,5,2,'#6cb84e');
  if(b){[[7,10],[40,12],[13,4],[36,4]].forEach(([x,y])=>{o(x,y,5,4,'#3f8a47');o(x-1,y-1,3,2,'#8fd06a')})}eyes(18,28,28);blush(13,33,34);r(22,34,5,2,'#6b3a2a')}
 if(k==2||k==3){const b=k-2,w=b?'#ffc45c':'#f6e3bc';o(11-b*2,22,10+b*2,12+b*3,'#c9884a');o(37+b*2,22,10+b*2,12+b*3,'#b57740');o(11-b*2,21,8+b*2,9+b*3,w);o(37+b*2,21,8+b*2,9+b*3,w);o(10,20,3,4,'#e8703c');o(38,20,3,4,'#e8703c');
  r(18,20,13,23,'#fff1d6');r(26,20,5,23,'#e2c9a4');r(17,20,15,3,'#fff9ea');r(20,23,3,7,'#fff9ea');r(23,15,2,6,'#3a2a30');o(24,10-b*2,5+b,7+b*2,'#e8703c');o(24,12-b,3+b,4+b,'#ffd35c');r(23,12,2,3,'#fffbe0');eyes(19,26,29);blush(18,28,35);r(19,43,4,3,'#c9884a');r(27,43,4,3,'#c9884a');
  if(b){[[4,38],[43,36],[8,6],[40,5]].forEach(([x,y])=>{r(x,y,2,2,'#fff0a0');r(x-1,y+1,4,1,'#ffd35c')})}}
 if(k==4||k==5){const b=k-4;o(22,40,18,5,'#8fb6a8');o(38,32,6,9,'#a9d4c4');r(36,18,2,10,'#a9d4c4');r(42,20,2,9,'#a9d4c4');o(37,18,3,3,'#241626');o(43,20,3,3,'#241626');r(36,17,1,1,'#fff');r(42,19,1,1,'#fff');r(37,35,5,2,'#3a6a5e');
  o(20,27,15+b*2,13+b,'#2f6f9e');o(19,25,13+b*2,11+b,'#4a93c4');o(14,21,5,5,'#8cc6e8');r(8,32,25,3,'#f2e6c8');r(14,11-b*2,13,5,'#2f6f9e');o(20,9-b*2,4,3,'#e8c25c');
  for(let i=0;i<9;i++)r(1+i,22-i*.8,5,4,'#4a93c4');r(1,13,4,3,'#cfeaf8');[[3,7],[7,3],[2,2]].forEach(([x,y])=>o(x,y,2,2,'#eef8ff'));
  if(b){r(10,37,22,2,'#e8c25c');o(20,3,3,3,'#e8c25c');[[12,28],[20,29],[28,28]].forEach(([x,y])=>o(x,y,2,2,'#ffe6a0'))}}
 if(k==6){o(10,40,8,4,'#3d8238');o(38,40,8,4,'#3d8238');o(24,32,15,12,'#4f9e46');o(22,30,12,9,'#74bc55');o(24,38,9,5,'#cfe88a');o(14,17,8,8,'#4f9e46');o(34,17,8,8,'#4f9e46');o(14,17,6,6,'#e86aa6');o(34,17,6,6,'#4c7de8');[[12,15],[16,19],[32,15],[36,19]].forEach(([x,y])=>r(x,y,2,2,'#241626'));r(16,29,17,2,'#245c2c');r(19,31,11,1,'#245c2c');blush(11,35,26)}
 if(k==7){const c=['#e8604c','#fff1dc'];[[9,38,7],[17,40,7],[26,38,8],[33,30,8],[32,19,10]].forEach(([x,y,s],i)=>{o(x,y,s,s,c[i%2]);o(x-2,y-2,s-4,s-4,i%2?'#fffaf0':'#f58a76')});o(37,21,6,7,'#3a2a3a');eyes(24,31,13,4);r(28,22,6,2,'#6b2a30');o(5,36,4,4,'#9a8f9a')}
 if(k==8){o(24,30,15,13,'#4e4650');o(22,28,13,11,'#7a7078');o(17,23,6,5,'#a89ea8');[[14,34,8,2],[28,24,2,9],[30,36,7,2],[20,19,6,2]].forEach(([x,y,w,h])=>r(x,y,w,h,'#ff8a3c'));o(24,13,5,6,'#e8703c');o(24,15,2,4,'#ffd35c');eyes(18,28,29);r(21,36,8,2,'#241626');r(12,43,7,3,'#4e4650');r(30,43,7,3,'#4e4650')}
 if(k==9){for(const[x,l]of[[13,13],[19,17],[27,15],[33,12]])for(let i=0;i<l;i++)r(x+Math.round(Math.sin(i/2)*2),28+i,2,1,'#7ac6e8');o(24,21,16,13,'#5aaede');o(23,19,13,10,'#8ed2f2');o(17,15,5,4,'#e4f8ff');r(8,28,33,4,'#5aaede');for(let x=9;x<40;x+=6)o(x+1,32,2,2,'#ffe6a0');eyes(18,28,21);blush(13,33,26);r(23,26,3,2,'#2a5a7a');r(22,4,4,5,'#e8c25c')}
 if(k==10){for(let i=0;i<15;i++){r(16-i,14+i*.4,1,22-i*1.4,'#9b5de5');r(31+i,14+i*.4,1,22-i*1.4,'#7a45c0')}o(24,24,10,12,'#c79cff');o(22,21,7,8,'#dfc4ff');r(23,12,2,25,'#6b4430');r(13,23,22,2,'#6b4430');o(17,9,3,6,'#7a45c0');o(31,9,3,6,'#7a45c0');eyes(18,27,18,4);r(22,29,5,2,'#4a2a6a');for(let i=0;i<9;i++)r(24+Math.round(Math.sin(i)*3),37+i,1,1,'#6b4430');r(20,41,3,2,'#ffd35c');r(26,45,3,2,'#e86aa6')}
 return art[k]=Art.outline(p.c,'#2a1a28')}
const num=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(Number(v))||lo));
function make(k,lv){const m={u:Portal.rid()+Portal.rid(),k:num(k,0,K.length-1),lv:num(lv,1,50),xp:0};m.hp=stats(m).hp;return m}
/* anything arriving from the shared world is clamped before use */
const clean=m=>make(m&&m.k,m&&m.lv);
function stats(m){const s=K[m.k],f=1+(m.lv-1)*.09;return{hp:Math.round(s.hp*f),atk:Math.round(s.atk*f),def:Math.round(s.def*f),spd:Math.round(s.spd*f)}}
function fighter(m,full){const s=stats(m);return{m,hp:full?s.hp:Math.min(m.hp,s.hp),max:s.hp,guard:0,heals:2}}
const need=m=>m.lv*12;
function gain(m,xp){const out=[];m.xp+=xp;while(m.xp>=need(m)&&m.lv<50){m.xp-=need(m);const before=stats(m).hp;m.lv++;m.hp+=stats(m).hp-before;out.push(`${K[m.k].n} grew to level ${m.lv}.`);
 if(K[m.k].evo!==undefined&&m.lv>=9){const old=K[m.k].n;m.k=K[m.k].evo;m.hp=stats(m).hp;out.push(`${old} grew up into ${K[m.k].n}!`)}}return out}
/* one action; rnd is passed in so two phones can compute the identical duel */
function act(a,b,move,rnd){const A=K[a.m.k],B=K[b.m.k],name=A.m[move];
 if(move==2){if(/Mend|Rest/.test(name)){if(!a.heals)return`${A.n} is too tired to ${name.toLowerCase()}.`;a.heals--;const h=Math.round(a.max*.35);a.hp=Math.min(a.max,a.hp+h);return`${A.n} used ${name} and recovered.`}a.guard=2;return`${A.n} used ${name} and braced.`}
 const sa=stats(a.m),sb=stats(b.m),typed=move==1;
 if(typed&&rnd()<.12)return`${A.n}'s ${name} missed.`;
 const eff=!typed||A.t=='plain'?1:BEATS[A.t]==B.t?1.6:BEATS[B.t]==A.t?.65:1;
 let d=(typed?11:7)*sa.atk/sb.def*(.55+a.m.lv*.045)*eff*(.88+rnd()*.24);if(b.guard){d*=.5;b.guard--}
 d=Math.max(1,Math.round(d));b.hp=Math.max(0,b.hp-d);
 return`${A.n} used ${name}: ${d}.${eff>1?' It really works!':eff<1?' Not very effective.':''}`}
function seeded(str){let h=2166136261;for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return((h^=h>>>16)>>>0)/4294967296}}
window.Odd={K,TYPES,sprite,make,clean,stats,fighter,need,gain,act,seeded};
})();
