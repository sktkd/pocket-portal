/* the southern half of the world: an original region added below Mossbottom */
window.buildRegion=function(map,rect,add){
 /* sea, shore and dock to the west */
 rect(1,52,12,22,6);rect(1,54,9,18,1);rect(5,61,9,2,8);rect(13,61,2,2,2);
 /* roads */
 rect(30,32,2,21,2);rect(13,61,32,2,2);rect(24,53,2,24,2);rect(24,76,22,2,2);rect(30,52,2,10,2);rect(43,63,2,14,2);
 /* tall grass */
 [[22,42,7,6],[33,40,8,5],[12,45,7,4],[40,48,9,5],[15,66,7,6],[29,66,9,6],[8,76,9,6],[27,80,12,5]].forEach(([x,y,w,h])=>{
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(map[j][i]==0&&!((i==x||i==x+w-1)&&(j==y||j==y+h-1)))map[j][i]=5});
 /* Ashstep ridge */
 rect(46,56,9,3,7);rect(52,59,3,22,7);rect(46,70,6,3,7);rect(48,80,7,3,7);rect(36,86,19,1,7);
 /* Brinemarket town */
 add('house',18,57);add('house',37,57);add('house',20,65,{roof:'#3f7fae'});
 add('rest',27,57);add('rest',46,78);
 add('sign',23,60,{text:'Brinemarket. Fresh salt, fresh gossip. West: the dock. North: Mossbottom.'});
 add('sign',29,39,{text:'Tall grass ahead. Odlings nap in it. Bring a companion.'});
 add('folk',34,60,{name:'Salt seller',look:{skin:2,hair:0,style:2,cloth:2,hat:1},line:'Lanternwings only glow like that when they trust you.'});
 add('folk',12,60,{name:'Old angler',look:{skin:1,hair:5,style:0,cloth:1,hat:1},line:'Caught a boot. Best conversation I had all week.'});
 add('keeper',37,63,{k:0});add('keeper',49,66,{k:1});add('keeper',12,83,{k:2});add('keeper',45,84,{k:3});
 add('sign',42,75,{text:'Ashstep Ridge. The Warden waits at the south light for whoever holds three charms.'});
 /* scatter trees and rocks, keeping roads and plazas clear */
 let s=99;const r=()=>(s=(s*16807)%2147483647)/2147483647,taken=[];
 for(let n=0,i=0;n<120&&i<20000;i++){const x=1+r()*54|0,y=40+r()*46|0;
  if(map[y][x]||(x>14&&x<42&&y>52&&y<66)||taken.some(([a,b])=>Math.abs(a-x)<2&&Math.abs(b-y)<2))continue;
  let near=false;for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){const m=(map[y+j]||[])[x+k];if(m==2||m==8)near=true}
  if(near||[[37,63],[49,66],[12,83],[45,84],[27,57],[46,78]].some(([a,b])=>Math.abs(a-x)<4&&Math.abs(b-y)<4))continue;
  taken.push([x,y]);add(x>40&&y>54&&r()<.6?'rock':'tree',x,y);n++}
};
