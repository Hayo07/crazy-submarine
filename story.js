/* v2.2: classic-script story and purely cosmetic encounters. No pixel reads. */
(function(g){
'use strict';
const game=g.MJGame,s=game.state,images={};
Object.keys(CUSTOM_ASSETS.images).forEach(k=>{const im=new Image();im.src=CUSTOM_ASSETS.images[k].src;images[k]=im;});
const names={pilot_rocket:'火箭浣熊',npc_wild_raccoons:'野生浣熊爸妈',boss_miejianguo:'扎啤灭霸',boss_sun:'孙笑川',boss_xuelian:'冬雪莲'};
const scripts={
  "prologue": [
    [
      "pilot_rocket",
      "海风咸得糊眼睛。我蹲在 67 号铁船船头啃完半根受潮的辣条，才后知后觉发现今天有点不对劲——平时六点准时跟我抢塑料袋翻垃圾桶的那两只老东西，居然没影了。"
    ],
    [
      "pilot_rocket",
      "甲板上只剩个踩扁的扎啤塑料杯，旁边压着张被浪花打透的超市小票，圆珠笔歪歪扭扭写了行字：“浮木借走凑一桌，押金两根滚木，勿念。”"
    ],
    [
      "pilot_rocket",
      "……拿两块空气押我爸妈？我骂着把生锈潜艇的氧气表拍了两下，指针勉强颤到一百，够在浅海摸一圈。行，紫薯头，今天我连杯带人一块儿捞。"
    ]
  ],
  "before_1": [
    [
      "boss_sun",
      "你眼瞎啊？没看见我鞋里灌水了吗，开个铁皮罐头直接怼我脑门上。"
    ],
    [
      "pilot_rocket",
      "打听个事。刚才有没有个紫皮肤大光头，怀里一边夹一只肥浣熊从这儿往下游？"
    ],
    [
      "boss_sun",
      "大清早往海底钻，张口闭口问我光头问我浣熊，你当我是海巡队啊？船停这儿算违停，先挨我两只鞋再说。"
    ]
  ],
  "after_1": [
    [
      "boss_sun",
      "别打了别打了，我本来就是一具尸体了。那紫薯头往寒流那边蹿下去了，走之前还顺走我半箱啤酒……旁边那台破海水过滤器插头进水漏电了，你爱要自己扛走，别耽误我躺尸。"
    ],
    [
      "pilot_rocket",
      "……行吧，确实过滤得挺干净，还是咸的。"
    ]
  ],
  "before_2": [
    [
      "boss_xuelian",
      "又是哪儿飘来的野潜艇？刮花我漆面，两箱伊利牛奶都赔不起。"
    ],
    [
      "pilot_rocket",
      "姐，咱先不聊牛奶。我就顺嘴问一句——你身后这艘看起来挺罕见的战舰，二手多少钱收的？"
    ],
    [
      "boss_xuelian",
      "……你把刚才那两个字再念一遍？"
    ]
  ],
  "after_2": [
    [
      "boss_xuelian",
      "骂谁罕舰？！那是星际级旗舰！算了懒得跟一只掉毛干脆面扯皮，那艘船归你了，赶紧滚去最底下找你那两只吃白食的浮木——那紫光头拿滚木辣条把他们哄得连家都不想回了！"
    ]
  ],
  "before_3": [
    [
      "boss_miejianguo",
      "来了？比我想得快。这手套六颗石头全亮了，本来想打个响指把这片海直接变淡啤，结果你这两只浮木非说辣条配咸水更有味。"
    ],
    [
      "npc_wild_raccoons",
      "儿啊，笼子门没锁，就是底下水压大懒得游。你打归打，别把桌角掀翻了。"
    ],
    [
      "pilot_rocket",
      "行。一个是真绑架，俩是真贪吃。今天不把你那只破手套轰下来，这户口本没法要了。"
    ]
  ]
};
const endings={
  "peace": {
    "title": "67号甲板的凌晨宵夜",
    "label": "拉他去 67 餐厅凑一桌",
    "text": "战斗结束，扎啤灭霸蹲在翻倒的红塑料桌旁，小心翼翼把没洒完的半杯扎啤扶起来，小声嘀咕了一句：“其实你们一家吵起架来挺热闹的，我那艘大船上空得连回音都嫌烦。” 火箭浣熊盯着他看了两秒，把鱼雷舱盖合上：“行了，67 补给船后厨还剩两箱伊利牛奶，上来当苦力搬货，顺便坐小孩那桌。” 没人知道这顿宵夜是怎么吃起来的——等天快亮时，67 号甲板上横七竖八躺着三只吃撑的浣熊和一个抱着空扎啤桶打呼噜的紫薯头，海风里飘着廉价辣条和隔夜盒饭的香味。"
  },
  "kick": {
    "title": "凌晨的紫色流星",
    "label": "一脚踹飞，绝不原谅",
    "text": "“跟我打感情牌？先问问我浅海那几百趟氧气瓶答不答应。” 火箭浣熊面无表情地把底盘机械腿拉到最大行程，趁扎啤灭霸低头找瓶盖的工夫照着屁股就是干脆利落的一脚。那位宇宙霸主连一句狠话都没来得及收尾，抱着扎啤杯一路打着旋儿冲破海面，在凌晨的灰云里划出一道很短、很滑稽的紫光。两只野生浣熊默默把桌上剩下的半包滚木辣条揣进怀里，钻进潜艇后座：“走吧儿子，早点回去，再晚 67 码头收摊了。”"
  },
  "glove": {
    "title": "顺手拆了个包装袋",
    "label": "别打了，先问清楚蚁人去哪了",
    "text": "打到一半，旁边的讲解石突然飘过来敲了敲潜艇玻璃：“打断一下，这都第三层了，蚁人去哪了？” 火箭浣熊一愣，扎啤灭霸也停下手低头翻了翻自己的手套缝：“对啊，蚁人去哪了？” 铁笼后面晃晃悠悠钻出个红头盔小人，手里居然还攥着半根被咬过的红肠，一脸尴尬地摆摆手：“……别找了，刚在旁边顺手帮你俩浮木拆辣条包装袋呢。要不这局算平手，咱们先吃饭？”"
  }
};
const overlay=document.createElement('div');overlay.id='storyOverlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.innerHTML='<div class="story-card"></div>';document.body.appendChild(overlay);
const card=overlay.firstChild;let active=false,queue=[],done=null,previousFocus=null,eggs=[],spawnTimer=0,inDive=false,diveEggs=0,diveCharlie=false,charlieCooldown=0,kickTimer=0,hitStop=0,drunk=0,emoji=0;
function save(){game.persistSave();}
function btn(text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;b.type='button';card.appendChild(b);return b;}
function open(){if(!active)previousFocus=document.activeElement;game.closeAllModals();game.pauseStory();active=true;overlay.classList.add('open');card.innerHTML='';card.classList.remove('ending-kick');}
function close(){overlay.classList.remove('open');active=false;game.pauseStory();s.paused=false;if(previousFocus && previousFocus.focus)previousFocus.focus();const cb=done;done=null;if(cb)cb();}
function portraits(keys){const row=document.createElement('div');row.className='story-portraits';keys.forEach(k=>{const im=document.createElement('img');im.src=CUSTOM_ASSETS.images[k].src;im.alt=names[k]||k;row.appendChild(im);});card.appendChild(row);}
function heading(t){const h=document.createElement('h2');h.textContent=t;card.appendChild(h);}
function paragraph(t){const p=document.createElement('p');p.textContent=t;card.appendChild(p);}
function line(){open();const a=queue.shift();portraits([a[0]]);heading(names[a[0]]);paragraph(a[1]);btn(queue.length?'下一句':'出发！',()=>queue.length?line():close()).focus({preventScroll:true});btn('跳过全部',close);card.scrollTop=0;}
function node(id,replay){if(!scripts[id]||(!replay&&game.getSave().storyFlags[id]))return;game.getSave().storyFlags[id]=true;save();queue=scripts[id].slice();done=null;line();}
function choose(){game.closeRelicBanner();done=null;open();portraits(['npc_wild_raccoons']);heading('救出爸妈！选择你的命运');paragraph('每次击败扎啤灭霸可选择一条新结局。三条都能收集！');Object.keys(endings).forEach(k=>btn(endings[k].label,()=>ending(k,true)));card.querySelector('button').focus();}
function ending(k,finish){open();if(finish){if(!game.getSave().endingsUnlocked.includes(k))game.getSave().endingsUnlocked.push(k);save();}portraits(['pilot_rocket','npc_wild_raccoons','boss_miejianguo']);card.classList.toggle('ending-kick',k==='kick');heading(endings[k].title);const stage=document.createElement('div');stage.className='ending-stage';stage.textContent={peace:'🦝 🦝 🦝 🍺 🔥 67号甲板的凌晨宵夜',kick:'🦶 💥 🟣 🍺 💨 ✦ 凌晨的紫色流星',glove:'🦝 🧤 ✨ 🔥 🔥 🔥 蚁人去哪了'}[k];card.appendChild(stage);paragraph(endings[k].text);done=finish?()=>{card.classList.remove('ending-kick');s.entities.filter(e=>!e.collected).sort((a,b)=>(b.kind==='part')-(a.kind==='part')).forEach(e=>{if(s.cargo.length<s.cargoMax){e.collected=true;game.handleCollectedEntity(e);}});game.exitBossArena();s.hp=s.maxHp;s.oxygen=s.maxOxygen;game.settleCargo(false);s.atDock=true;eggs=[];spawnTimer=0;}:null;btn(finish?'回到 67 补给船 · 自由航行':'关闭贺卡',close).focus({preventScroll:true});card.scrollTop=0;}
function gallery(){done=null;open();heading('剧情 / 结局 & 彩蛋');paragraph('主线进度 '+Object.keys(game.getSave().storyFlags).length+' / 6 · 重打 L3 收集所有结局');Object.keys(scripts).forEach((id,i)=>btn((game.getSave().storyFlags[id]?'▶ ':'🔒 ')+['开场序章','L1 战前','L1 首胜','L2 战前','L2 首胜','L3 对峙'][i],()=>{if(game.getSave().storyFlags[id])node(id,true);}));Object.keys(endings).forEach(k=>btn((game.getSave().endingsUnlocked.includes(k)?'🏆 ':'🔒 ')+endings[k].title,()=>{if(game.getSave().endingsUnlocked.includes(k))ending(k,false);}));const st=game.getSave().easterEggStats;paragraph('已踹飞查理 '+st.charlie+' 次 · '+(st.charlie>=10?'银河清道夫':st.charlie>=5?'海底飞行教练':st.charlie>=1?'路边清道夫':'尚未获得头衔')+'｜蚁人 '+st.ant+'｜扎啤杯 '+st.beer+'｜石碑 '+st.stone);btn('继续冒险',close);}
const entry=document.createElement('button');entry.className='hud-btn';entry.textContent='🚀 剧情 / 结局';entry.onclick=gallery;document.querySelector('.btn-group').prepend(entry);
const tab=document.createElement('button');tab.className='hud-btn';tab.textContent='结局 & 彩蛋';tab.onclick=gallery;document.getElementById('codexTabs').appendChild(tab);
const logo=document.createElement('img');logo.src=CUSTOM_ASSETS.images.pilot_rocket.src;logo.alt='火箭浣熊驾驶员';logo.className='pilot-logo';document.querySelector('.zone-row').prepend(logo);
function portrait(c,k,x,y,w,h,round){const im=images[k];if(!im||!im.naturalWidth)return;c.save();if(round){c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);c.clip();}const cfg=CUSTOM_ASSETS.images[k].crop||{x:0,y:0,w:1,h:1};let sw=im.naturalWidth*cfg.w,sh=im.naturalHeight*cfg.h,sx=im.naturalWidth*cfg.x,sy=im.naturalHeight*cfg.y;const ratio=w/h;if(sw/sh>ratio){sx+=(sw-sh*ratio)/2;sw=sh*ratio;}else{sy+=(sh-sw/ratio)/2;sh=sw/ratio;}c.drawImage(im,sx,sy,sw,sh,x,y,w,h);c.restore();}
function say(t){const d=document.createElement('div');d.className='egg-danmaku';d.textContent=t;document.getElementById('danmakuLayer').appendChild(d);setTimeout(()=>d.remove(),3600);}
function sound(){if(game.getSave().settings.muted)return;try{const ac=MJStory.audio||(MJStory.audio=new (g.AudioContext||g.webkitAudioContext)());ac.resume().catch(()=>{});[0,.13].forEach((t,i)=>{const o=ac.createOscillator(),v=ac.createGain();o.type=i?'sine':'triangle';o.frequency.setValueAtTime(i?900:160,ac.currentTime+t);o.frequency.exponentialRampToValueAtTime(i?80:40,ac.currentTime+t+.45);v.gain.setValueAtTime(.16,ac.currentTime+t);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.5);o.connect(v);v.connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.5);});}catch(e){}}
function spawn(type,x,y){const e={type,x,y,t:0,flight:0,hit:false};eggs.push(e);return e;}
function hit(e){if(e.hit)return;e.hit=true;game.getSave().easterEggStats[e.type]++;save();if(e.type==='charlie'){kickTimer=.45;hitStop=.09;e.flight=.001;e.ox=e.x;e.oy=e.y;MJAudio.playExternal('easter_charlie_kick',sound);['哪来的达变半人猿，路边一脚踹飞！','少在海底念经，先飞出去再说！','这一脚含金量拉满！踹飞爽感+1'].forEach((t,i)=>setTimeout(()=>say(t),i*260));}else if(e.type==='beer'){drunk=2.2;say('谁把扎啤倒海里了！');}else if(e.type==='ant'){say('嘘！别告诉扎啤灭霸我躲在这！嗖——');}else{emoji=6;say(['67 的尽头还是 67！','本石碑不负责导航，只负责抽象。','滚木辣条才是深海硬通货！'][Math.floor(Math.random()*3)]);}}
function tap(p){if(s.mode!=='ocean'||s.paused)return false;const e=eggs.find(e=>!e.hit&&Math.hypot(e.x-p.x,e.y-p.y)<48);if(e){hit(e);return true;}return false;}
function update(dt){if(s.paused||!s.started)return;hitStop=Math.max(0,hitStop-dt);kickTimer=Math.max(0,kickTimer-dt);drunk=Math.max(0,drunk-dt);emoji=Math.max(0,emoji-dt);document.getElementById('gameCanvas').classList.toggle('tipsy',drunk>0);charlieCooldown=Math.max(0,charlieCooldown-dt);
 if(s.mode==='ocean'&&s.atDock){inDive=false;eggs=[];return;}
 if(!inDive&&s.mode==='ocean'){inDive=true;diveEggs=0;diveCharlie=false;spawnTimer=25+Math.random()*20;}
 if(s.mode!=='ocean'||s.player.emergencyAscent){eggs=[];return;}
 spawnTimer-=dt;
 if(s.depthMeters>35&&spawnTimer<=0){
  spawnTimer=55+Math.random()*30;
  if(diveEggs<3){
   const count=game.getSave().easterEggStats.charlie, chance=count===0?.15:count===1?.08:.03;
   let type=null;
   if(!diveCharlie&&charlieCooldown<=0&&Math.random()<chance){type='charlie';diveCharlie=true;charlieCooldown=180;}
   else if(Math.random()<.45)type=['ant','beer','stone'][Math.floor(Math.random()*3)];
   if(type){diveEggs++;spawn(type,Math.max(-MJData.WORLD.halfW+50,Math.min(MJData.WORLD.halfW-50,s.player.x+(Math.random()-.5)*360)),s.player.y+100+Math.random()*70);}
  }
 }

 eggs.forEach(e=>{e.t+=dt;if(e.flight){e.flight+=dt;e.x=e.ox+e.flight*650;e.y=e.oy-620*e.flight+60*e.flight*e.flight;return;}if(e.hit)return;if(e.type==='charlie')e.x+=Math.sin(e.t)*dt*14;const near=Math.hypot(e.x-s.player.x,e.y-s.player.y);if(near<(e.type==='ant'?50:56))hit(e);if(e.type==='ant'&&near<120&&!e.said){e.said=true;say('嘘！别告诉扎啤灭霸我躲在这');}if(e.type==='charlie'){if(s.claw.state!=='idle'&&Math.hypot(s.claw.x-e.x,s.claw.y-e.y)<55)hit(e);s.torpedoes.forEach(t=>{if(Math.hypot(t.x-e.x,t.y-e.y)<65)hit(e);});}});eggs=eggs.filter(e=>e.flight?e.flight<2.4:!e.hit&&Math.hypot(e.x-s.player.x,e.y-s.player.y)<1400).slice(-12);return hitStop>0;}
function mug(c,x,y,size){c.save();c.translate(x,y);c.fillStyle='#eab308';c.fillRect(-size/2,-size/2,size,size);c.strokeStyle='#fef3c7';c.lineWidth=4;c.strokeRect(-size/2,-size/2,size,size);c.strokeRect(size/2,-size/4,size/3,size/2);c.fillStyle='#fff7ed';for(let i=0;i<5;i++){c.beginPath();c.arc(-size/2+i*size/4,-size/2,8,0,7);c.fill();}c.restore();}
function draw(c,state){c.save();c.font='bold 15px sans-serif';c.textAlign='center';c.fillStyle='#e0f2fe';const a=s.bossArena;if(a&&a.layer===3){const x=a.width-200,y=a.height*.65;portrait(c,'npc_wild_raccoons',x-65,y-60,130,105,false);c.strokeStyle='#94a3b8';c.lineWidth=5;c.strokeRect(x-70,y-70,140,125);for(let i=-60;i<70;i+=22){c.beginPath();c.moveTo(x+i,y-70);c.lineTo(x+i,y+55);c.stroke();}c.fillText('○ 儿子救命！ ○',x,y-85);if(a.boss)mug(c,a.boss.x+100,a.boss.y-55,38);}
if(s.mode==='ocean')eggs.forEach(e=>{c.save();c.translate(e.x,e.y);if(e.flight){c.rotate(Math.min(1,e.flight/1.4)*Math.PI*4);const z=Math.max(.08,1-e.flight/2.4);c.scale(z,z);}if(e.flight>1.4){c.fillStyle='#fff7ae';c.font='bold 64px sans-serif';c.fillText('✦',0,0);}else if(e.type==='charlie'){portrait(c,'easter_charlie',-32,-36,64,72,true);c.strokeStyle='#fb923c';c.lineWidth=6;c.beginPath();c.moveTo(12,12);c.lineTo(36,12);c.lineTo(36,-52);c.lineTo(45,-52);c.stroke();c.fillStyle='#ecfeff';c.font='bold 14px sans-serif';const text=e.flight?'啊——！':['为什么人类不能拿来吃呢？','我要求动物平权','人类凭什么有优待？'][Math.floor(e.t/3)%3];c.fillStyle='rgba(8,30,50,.85)';c.fillRect(-115,-88,230,28);c.fillStyle='#fff';c.fillText(text,0,-68);}else if(e.type==='ant'){c.fillStyle='#334155';c.beginPath();c.ellipse(-15,15,25,12,-.2,0,7);c.fill();c.fillStyle='#ff4040';c.shadowBlur=14;c.shadowColor='red';c.beginPath();c.arc(0,0,4,0,7);c.fill();}else if(e.type==='beer')mug(c,0,0,80);else{c.fillStyle='#64748b';c.fillRect(-27,-38,54,76);c.fillStyle='#fde68a';c.font='bold 28px sans-serif';c.fillText('67',0,8);}c.restore();});
if(kickTimer>0){c.save();c.translate(s.player.x+24,s.player.y);c.fillStyle='#cbd5e1';c.fillRect(0,-10,95,20);c.fillStyle='#facc15';c.fillRect(85,-22,32,44);c.fillStyle='#fff';c.fillText('Duang！咻——',65,-36);c.restore();}if(emoji>0)c.fillText('🤪 67！',s.player.x,s.player.y-55);if(drunk>0){c.fillStyle='#fde68a';for(let i=0;i<18;i++){c.beginPath();c.arc(s.player.x+Math.sin(i*3)*100,s.player.y-((2.2-drunk)*90+i*13)%160,3+i%4,0,7);c.fill();}}c.restore();}
overlay.addEventListener('keydown',e=>{if(e.key==='Tab'){const list=[...card.querySelectorAll('button')];if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list[list.length-1].focus();}else if(!e.shiftKey&&document.activeElement===list[list.length-1]){e.preventDefault();list[0].focus();}}e.stopPropagation();});

let victoryStage=null,victoryTimers=[];
function cancelVictory(){victoryTimers.forEach(clearTimeout);victoryTimers=[];if(victoryStage){victoryStage.remove();victoryStage=null;game.pauseStory();s.paused=false;}}
function victory(id,finish){
 cancelVictory();game.pauseStory();MJAudio.stopBossBgm();
 const layer=id==='boss_sun'?1:id==='boss_xuelian'?2:3,split=5200,total=6500;
 const previous=document.activeElement,stage=document.createElement('button');victoryStage=stage;
 stage.id='bossVictoryStage';stage.type='button';stage.className='victory-stage victory-'+layer;stage.setAttribute('aria-label','战胜演出，点击或空格跳过');
 stage.innerHTML='<span class="victory-orbit"></span><span class="victory-kicker">BOSS DEFEATED · L'+layer+'</span><span class="victory-portrait"><img alt="'+names[id]+'" src="'+CUSTOM_ASSETS.images[id].src+'"><b>'+(layer===3?'？？？':'✦')+'</b></span><span class="victory-quote"></span><span class="victory-badge"></span><span class="victory-skip">点击 / 空格跳过</span>';
 stage.querySelector('.victory-quote').textContent=layer===1?'我本来就是一具尸体了……':layer===2?'骂谁罕舰？！':'灭建国是谁啊？！爸你先别举手！';
 stage.querySelector('.victory-badge').textContent=layer===3?'👑 终极胜利！VICTORY':'🏆 胜利！VICTORY';
 for(let i=0;i<24;i++){const bit=document.createElement('i');bit.style.setProperty('--x',((i*47)%100)+'%');bit.style.setProperty('--r',(i*53)+'deg');bit.style.setProperty('--delay',(i%7)*.045+'s');stage.appendChild(bit);}
 document.body.appendChild(stage);stage.focus();
 MJAudio.playExternal(layer===3?'boss_miejianguo_who':id+'_defeat',()=>MJAudio.playExternal(layer===3?'boss_miejianguo_huh':'vine_boom',()=>MJAudio.playBossDefeat(id)));
 let finished=false;function end(){if(finished||victoryStage!==stage)return;finished=true;cancelVictory();if(previous&&previous.focus)previous.focus();finish();}
 stage.onclick=end;stage.onkeydown=e=>{e.stopPropagation();if(e.code==='Space'||e.code==='Enter'||e.code==='Escape'){e.preventDefault();end();}};
 victoryTimers.push(setTimeout(()=>{if(victoryStage!==stage)return;stage.classList.add('won');MJAudio.playExternal('boss_victory',()=>MJAudio.playLegendary());},split),setTimeout(end,total));
}

g.MJStory={victory,cancelVictory,get active(){return active;},images,node,choose,ending,gallery,close,portrait,update,draw,tap,spawn,hit,get eggs(){return eggs;}};
})(window);
