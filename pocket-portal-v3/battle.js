/* odling encounters: wild, keepers, and live duels between friends */
(function(){
const{K,TYPES}=Odd,$=id=>document.getElementById(id),{esc}=Portal;
let B=null;
const root=document.createElement('div');root.id='battle';root.hidden=true;document.body.appendChild(root);
const team=()=>bag.team,lead=()=>team().findIndex(m=>m.hp>0);
const card=(f,who)=>`<div class="mon ${who}"><div class="plate"><b>${esc(K[f.m.k].n)}</b> <small>Lv ${f.m.lv}</small><i style="background:${TYPES[K[f.m.k].t]}">${K[f.m.k].t}</i><div class="hp"><s style="width:${100*f.hp/f.max}%;background:${f.hp/f.max>.5?'#46b86a':f.hp/f.max>.22?'#e8b62c':'#e8453c'}"></s></div><small>${f.hp}/${f.max}</small></div><canvas width="48" height="48" data-k="${f.m.k}"></canvas></div>`;
function paint(buttons){
 root.innerHTML=`<div class="stage">${card(B.foe,'foe')}${card(B.you,'you')}</div><div class="say">${B.log.slice(-3).map(esc).join('<br>')}</div><div class="moves"></div>`;
 root.querySelectorAll('canvas').forEach(c=>{const g=c.getContext('2d');if(c.parentNode.classList.contains('you')){g.translate(48,0);g.scale(-1,1)}g.drawImage(Odd.sprite(+c.dataset.k),0,0)});
 const box=root.querySelector('.moves');buttons.forEach(([t,fn,off])=>{const b=document.createElement('button');b.textContent=t;b.disabled=!!off;b.onclick=fn;box.appendChild(b)});
 root.hidden=false;path=[]}
function end(msg,then){B.over=true;B.log.push(...[].concat(msg));paint([['Continue',()=>{root.hidden=true;B=null;keep();then&&then()}]])}
const save=()=>{if(B&&B.kind!='duel'){B.you.m.hp=B.you.hp;keep()}};

/* ---- against the computer ---- */
function turns(move){const you=B.you,foe=B.foe,fm=foe.hp<foe.max*.4&&foe.heals&&Math.random()<.3?2:Math.random()<.65?1:0;
 const first=Odd.stats(you.m).spd>=Odd.stats(foe.m).spd;
 const mine=()=>{if(move!==null&&you.hp>0&&foe.hp>0)B.log.push(Odd.act(you,foe,move,Math.random))},theirs=()=>{if(foe.hp>0&&you.hp>0)B.log.push(Odd.act(foe,you,fm,Math.random))};
 first?(mine(),theirs()):(theirs(),mine());save();check()}
function check(){
 if(B.foe.hp<=0){const xp=B.kind=='wild'?10+B.foe.m.lv*6:12+B.foe.m.lv*9,msg=[`${K[B.foe.m.k].n} is all tuckered out.`,...Odd.gain(B.you.m,xp)];
  /* everyone else who is awake learns by watching */
  team().forEach(m=>{if(m!==B.you.m&&m.hp>0)msg.push(...Odd.gain(m,Math.ceil(xp/2)))});B.you.hp=B.you.m.hp;B.you.max=Odd.stats(B.you.m).hp;
  if(B.queue&&B.queue.length){B.foe=Odd.fighter(B.queue.shift(),true);B.log.push(...msg,`${B.title} sends out ${K[B.foe.m.k].n}.`);return menu()}
  return end(msg,B.win)}
 if(B.you.hp<=0){const i=lead();if(i<0)return end('Your odlings need a rest. You hurry back to the village hut.',()=>{team().forEach(m=>m.hp=Odd.stats(m).hp);P.x=23*T;P.y=19*T;P.riding=false;keep()});
  B.you=Odd.fighter(team()[i]);B.log.push(`Go, ${K[B.you.m.k].n}!`)}
 menu()}
function menu(){const m=K[B.you.m.k].m;
 const list=[[m[0],()=>turns(0)],[m[1],()=>turns(1)],[m[2]+(/Mend|Rest/.test(m[2])?` (${B.you.heals})`:''),()=>turns(2)],['Swap',swap,team().filter(x=>x.hp>0).length<2]];
 if(B.kind=='wild')list.push([`Befriend (${bag.ribbons} ribbons)`,befriend,!bag.ribbons],['Run',()=>end('You slip away.')]);
 paint(list)}
function swap(){paint([...team().filter(m=>m.hp>0&&m!==B.you.m).map(m=>[`${K[m.k].n} Lv ${m.lv} (${m.hp} hp)`,()=>{B.you=Odd.fighter(m);const i=team().indexOf(m);team().splice(i,1);team().unshift(m);B.log.push(`Go, ${K[m.k].n}!`);turns(null)}]),['Back',menu]])}
function befriend(){bag.ribbons--;const p=.28+.62*(1-B.foe.hp/B.foe.max);
 if(Math.random()<p){const m=B.foe.m;m.hp=Math.max(1,B.foe.hp);(team().length<6?team():bag.box).push(m);bag.seen[m.k]=2;return end(`${K[m.k].n} accepts the ribbon. New friend!`)}
 B.log.push('The ribbon slips off.');turns(null)}
function begin(kind,foe,extra){const i=lead();if(i<0)return false;
 B=Object.assign({kind,foe:Odd.fighter(foe,true),you:Odd.fighter(team()[i]),log:[]},extra);return true}
function wild(zone){const pools=[[6,7,10,0],[9,6,10,4],[8,7,2,10],[6,9,7,8]],pool=pools[zone],k=pool[Math.random()*pool.length|0],lv=2+zone*2+(Math.random()*3|0);
 if(!begin('wild',Odd.make(k,lv)))return;bag.seen[k]=bag.seen[k]||1;B.log.push(`A wild ${K[k].n} rustles out of the grass!`);menu()}
function keeper(title,mons,win){const q=mons.map(([k,l])=>Odd.make(k,l));if(!begin('keeper',q.shift(),{queue:q,title,win}))return false;B.log.push(`${title} sends out ${K[B.foe.m.k].n}.`);menu();return true}

/* ---- live duel: each phone writes only its own picks; both compute the same result ---- */
const P_=id=>((net.state.players||{})[id])||{};
let handled={},later={},waved={},pending=null,tidied=false;
const put=o=>{const u={};for(const k in o)u['players/'+me.id+'/'+k]=o[k];net.update(u)};
function challenge(id){if(lead()<0)return say('Not yet','You need a rested odling first.');
 const duel={id:Portal.rid()+Portal.rid(),to:id,mon:{k:team()[lead()].k,lv:team()[lead()].lv},p:''};pending=duel;put({duel});
 say('Duel sent',`Waiting for ${P_(id).name} to accept.`,[['Cancel',()=>{pending=null;put({duel:null})}]])}
function startDuel(id,mine,theirs){pending=null;$('dlg').hidden=true;
 B={kind:'duel',with:id,id:mine.id,mine,turn:0,log:[`Duel with ${P_(id).name}!`],you:Odd.fighter(Odd.clean(mine.mon),true),foe:Odd.fighter(Odd.clean(theirs.mon),true)};duelMenu()}
function leave(msg){const d=B.mine;handled[d.id]=1;end(msg,()=>put({duel:null}))}
function duelMenu(){const waiting=B.mine.p.length>B.turn,m=K[B.you.m.k].m;
 paint([...[0,1,2].map(i=>[m[i],()=>{B.mine.p+=i;duelMenu();put({duel:{...B.mine}});duelStep()},waiting]),[waiting?'Waiting for friend...':'Your move',()=>{},true],['Forfeit',()=>{const d={...B.mine,p:B.mine.p.slice(0,B.turn)+'x'};handled[d.id]=1;end('You bow out.',()=>setTimeout(()=>put({duel:null}),6000));put({duel:d})}]])}
function duelStep(){if(!B||B.over||B.kind!='duel')return;const t=P_(B.with).duel;if(!t||t.id!=B.id)return leave('Your friend left the duel.');
 const tp=String(t.p||'');if(tp[B.turn]=='x')return leave('Your friend bows out. You win!');
 if(B.mine.p.length<=B.turn||tp.length<=B.turn)return;
 const rnd=Odd.seeded(B.id+':'+B.turn),sides=[{who:me.id,f:B.you,mv:+B.mine.p[B.turn]},{who:B.with,f:B.foe,mv:Math.min(2,+tp[B.turn]||0)}].sort((a,b)=>a.who<b.who?-1:1);
 const spd=s=>Odd.stats(s.f.m).spd;const order=spd(sides[1])>spd(sides[0])?[sides[1],sides[0]]:sides;
 for(const s of order){const o=sides[0]===s?sides[1]:sides[0];if(s.f.hp>0&&o.f.hp>0)B.log.push(Odd.act(s.f,o.f,s.mv,rnd))}
 B.turn++;
 if(B.you.hp<=0||B.foe.hp<=0){const won=B.you.hp>0;handled[B.id]=1;if(won)bag.ribbons+=2;return end(won?'You win the duel! +2 ribbons.':'You lost. Good match.',()=>setTimeout(()=>put({duel:null}),6000))}
 duelMenu()}
/* ---- gifting an odling ---- */
function gift(id){if(team().length+bag.box.length<2)return say('Keep one','You cannot give away your only odling.');
 say('Send a gift','Pick who travels to your friend.',[...team().concat(bag.box).slice(0,8).map(m=>[`${K[m.k].n} Lv ${m.lv}`,()=>{put({gift:{id:Portal.rid()+Portal.rid(),to:id,u:m.u,mon:{k:m.k,lv:m.lv}}});toast('Gift is waiting for them.')}]),['Cancel']])}
function sync(){if(!net)return;
 /* a duel left over from before a reload can never be finished, so it is cleared */
 if(!tidied&&P_(me.id).name){tidied=true;if(P_(me.id).duel&&!B&&!pending)put({duel:null})}
 for(const[id,p]of Object.entries(net.state.players||{})){const e=p.emo;if(id!=me.id&&p.name&&e&&waved[id]!==e.t&&net.now()-e.t<5000){waved[id]=e.t;toast(p.name+': '+String(e.e).slice(0,12))}}
 duelStep();
 const all=Object.entries(net.state.players||{}),mine=P_(me.id),g=mine.gift;
 if(g&&all.some(([id,p])=>id==g.to&&p.got==g.id)){bag.team=bag.team.filter(m=>m.u!==g.u);bag.box=bag.box.filter(m=>m.u!==g.u);if(!bag.team.length&&bag.box.length)bag.team.push(bag.box.shift());keep();put({gift:null});toast('Your gift arrived safely.')}
 if(B)return;
 /* the challenger is sitting on the "waiting" card, so the answer is checked before anything else */
 if(pending){const p=P_(pending.to),d=p.duel;if(d&&d.to==me.id&&d.id==pending.id){if(d.p=='x'){handled[d.id]=1;pending=null;put({duel:null});return say('Maybe later',p.name+' is busy right now.')}return startDuel(pending.to,pending,d)}}
 if(!$('dlg').hidden)return;
 for(const[id,p]of all){if(id==me.id||!p.name)continue;const d=p.duel,f=p.gift,fresh=net.now()-p.t<20000;
  if(d&&d.to==me.id&&fresh){if(!handled[d.id]&&!String(d.p||'').length){handled[d.id]=1;return say('Duel!',`${p.name} challenges you.`,[['Accept',()=>{if(lead()<0)return say('Not yet','You need a rested odling first.');const mine={id:d.id,to:id,mon:{k:team()[lead()].k,lv:team()[lead()].lv},p:''};put({duel:mine});startDuel(id,mine,d)}],['Not now',()=>{put({duel:{id:d.id,to:id,p:'x'}});setTimeout(()=>{if(!B)put({duel:null})},6000)}]])}}
  if(f&&f.to==me.id&&!bag.gifts[f.id]&&!later[f.id]){const m=Odd.clean(f.mon);return say('A gift!',`${p.name} sends you ${K[m.k].n}, level ${m.lv}.`,[['Welcome it',()=>{bag.gifts[f.id]=1;(team().length<6?team():bag.box).push(m);bag.seen[m.k]=2;keep();put({got:f.id})}],['Later',()=>{later[f.id]=1}]])}}}
window.Battle={wild,keeper,challenge,gift,sync,get open(){return !root.hidden}};
})();
