/* BOSS rush: isolated course state; native input, damage, attributes and FX. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const ASSETS={arena:'./boss_rush/assets/arena.png',ultimate:'./boss_rush/assets/ultimate.png'};
 const COURSES={
  I:{name:'BOSSラッシュⅠ',maps:'MAP1〜4',stages:['1-5','2-5','3-5','4-5'],hp:1,attack:1,title:'強敵への挑戦者',condition:'MAP4を クリア'},
  II:{name:'BOSSラッシュⅡ',maps:'MAP5〜8',stages:['5-5','6-5','7-5','7-9','7-10','secret'],hp:1.2,attack:1.1,title:'歴戦の勇者',condition:'MAP8（古代遺跡）と BOSSラッシュⅠを クリア'},
  III:{name:'BOSSラッシュⅢ',maps:'MAP9〜12',stages:['9-3','10-3','11-3','12-4','12-5','12-6','12-7'],hp:1.3,attack:1.2,title:'絆の英雄',condition:'MAP12と BOSSラッシュⅡを クリア'}
 };
 let run=null,serial=0,hudTimer=null;
 const isBattle=()=>!!run && GameState.currentStage===run.stageKey && ['battle','victory','handoff'].includes(run.phase);
 const record=id=>{
  const r=GameState.progress?.bossRush?.courses?.[id];
  return r&&typeof r==='object'?r:{};
 };
 function unlocked(id){
  const p=GameState.progress||{},cleared=p.clearedStages||[];
  if(id==='I')return cleared.includes('4-5')||p.bossStoryCompleted?.['4']===true;
  if(id==='II')return p.trueEndingCompleted===true && record('I').cleared===true;
  if(id==='III')return cleared.includes('12-7') && record('II').cleared===true;
  if(id==='ultimate')return ['I','II','III'].every(x=>record(x).cleared===true);
  return false;
 }
 function time(ms){
  if(!Number.isFinite(ms)||ms<0)return '—';
  const n=Math.floor(ms/10),seconds=Math.floor(n/100);
  return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}.${String(n%100).padStart(2,'0')}`;
 }
 function elapsed(){return run?run.elapsedMs+(run.segmentStart===null?0:Math.max(0,performance.now()-run.segmentStart)):0;}
 function stopClock(){if(run&&run.segmentStart!==null){run.elapsedMs=elapsed();run.segmentStart=null;}updateHud();}
 function startClock(){if(run?.phase==='battle'&&!GameState.battle.paused&&run.segmentStart===null){run.segmentStart=performance.now();}updateHud();}
 function name(id){return window.CompanionNicknameV392?.get(id)||Companions.info(id).name;}
 function descriptor(stage){
  if(stage==='secret')return {source:'7-10',name:'堕天使',attr:'dark',image:RM2_ASSETS.secretBoss};
  const def=window.RM2NewChapter?.stageDefs?.[stage];
  if(def)return {source:stage,name:def.enemy,attr:def.attr,image:def.image};
  const id=MonsterDex.enemyId(stage);
  return {source:stage,name:MONSTER_DB[id]?.name||'BOSS',attr:ElementSystem.mapAttr(stage),image:rm2EnemyImage(stage)};
 }
 function questions(course){
  let pool;
  if(course==='I')pool=Object.entries(STAGES).filter(([id])=>/^[1-4]-/.test(id)).flatMap(([,q])=>q);
  else if(course==='II')pool=[...SHORT_WORDS,...LONG_WORDS,...SENTENCE_QUESTIONS];
  else pool=[...SENTENCE_QUESTIONS,...Object.entries(STAGES).filter(([id])=>/^(9|10|11|12)-/.test(id)).flatMap(([,q])=>q)];
  return shuffle(uniqueQuestions(pool));
 }
 function boss(){return run?.bosses[run.index];}
 function saveRecord(cleared){
  if(!run)return false;
  const p=GameState.progress;
  if(!p.bossRush||typeof p.bossRush!=='object'||Array.isArray(p.bossRush))p.bossRush={version:1,courses:{}};
  if(!p.bossRush.courses||typeof p.bossRush.courses!=='object'||Array.isArray(p.bossRush.courses))p.bossRush.courses={};
  const old=record(run.course),total=run.bosses.length;
  const r={...old,highestDefeated:Math.max(Math.min(total,Number(old.highestDefeated)||0),run.defeated)};
  let best=false;
  if(cleared){
   const ms=Math.max(1,Math.round(elapsed()));
   best=!Number.isFinite(old.bestTimeMs)||old.bestTimeMs<=0||ms<old.bestTimeMs;
   r.cleared=true;r.bestTimeMs=best?ms:old.bestTimeMs;r.title=COURSES[run.course].title;
  }
  p.bossRush.courses[run.course]=r;
  Save.write();return best;
 }
 function button(label,action,cls='bigBtn'){
  const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=action;return b;
 }
 function section(id,title){
  const screen=document.createElement('section');screen.id=id;screen.className='screen center rm2RushScreen';screen.setAttribute('aria-label',title);
  const card=document.createElement('div');card.className='card rm2RushCard';
  const top=document.createElement('div');top.className='rm2RushTop';
  const back=button('←',()=>exitToMenu(),'rm2RushBack');back.setAttribute('aria-label','BOSSラッシュにもどる');
  const heading=document.createElement('h2');heading.textContent=title;heading.tabIndex=-1;
  top.append(back,heading);card.append(top);screen.append(card);document.body.append(screen);
  return card;
 }
 const menu=section('bossRushMenu','🏆 BOSSラッシュ');
 menu.querySelector('.rm2RushBack').onclick=()=>{cleanup();Home.show();};
 menu.querySelector('.rm2RushBack').setAttribute('aria-label','ホームにもどる');
 const guide=document.createElement('p');guide.className='rm2RushGuide';guide.textContent='なかまと ちからを あわせて、BOSSたちに ちょうせん！';menu.append(guide);
 const courseList=document.createElement('div');courseList.id='bossRushCourses';menu.append(courseList);
 const rules=document.createElement('p');rules.className='rm2RushRules';
 rules.textContent='1もん20びょう。HPは なかまごとに ひきつぐよ。BOSSを たおすと、生きている なかま全員のHPが 最大HPの20％かいふく。交代は BOSSを たおしたあとにできるよ。HPが0になると 次のなかまが たたかうよ。全員0で おしまい。';
 menu.append(rules);
 const prepare=section('bossRushPrepare','BOSSラッシュ');
 const prepareMessage=document.createElement('p');prepareMessage.id='bossRushPrepareMessage';prepareMessage.className='rm2RushGuide';prepare.append(prepareMessage);
 const nextBoss=document.createElement('div');nextBoss.id='bossRushNextBoss';prepare.append(nextBoss);
 const party=document.createElement('div');party.id='bossRushParty';party.className='rm2RushParty';prepare.append(party);
 const prepareNote=document.createElement('p');prepareNote.id='bossRushPrepareNote';prepareNote.className='rm2RushGuide';prepareNote.setAttribute('role','status');prepare.append(prepareNote);
 const go=button('▶ たたかう',()=>startFight());go.id='bossRushGo';prepare.append(go);
 const result=section('bossRushResult','BOSSラッシュ');
 result.querySelector('.rm2RushBack').remove();
 const outcome=document.createElement('h1');outcome.id='bossRushOutcome';result.append(outcome);
 const stats=document.createElement('div');stats.id='bossRushResultStats';stats.setAttribute('aria-live','polite');result.append(stats);
 const retry=button('もういちど ちょうせん',()=>{const id=run?.course;cleanup();if(id)begin(id);});retry.id='bossRushRetry';
 const menuButton=button('BOSSラッシュへ',()=>exitToMenu(),'menuBtn leave');
 result.append(retry,menuButton);
 const hud=document.createElement('div');hud.id='bossRushHud';hud.hidden=true;hud.setAttribute('aria-label','BOSSラッシュの進みぐあい');$('battleInfo').insertAdjacentElement('beforebegin',hud);
 const partyHud=document.createElement('div');partyHud.id='bossRushPartyHud';partyHud.hidden=true;$('typingInput').insertAdjacentElement('beforebegin',partyHud);
 function renderMenu(){
  courseList.replaceChildren();
  for(const [id,course] of Object.entries(COURSES)){
   const ready=unlocked(id),r=record(id),b=button('',()=>{if(unlocked(id))begin(id);},'rm2RushCourse');b.id='bossRushCourse'+id;b.disabled=!ready;
   const title=document.createElement('strong');title.textContent=(ready?'':'🔒 ')+course.name;
   const detail=document.createElement('span');detail.textContent=ready?`${course.maps}　${course.stages.length}れんせん`:course.condition;
   b.append(title,detail);
   if(ready){
    const score=document.createElement('span');score.className='rm2RushScore';score.textContent=`ベスト ${time(r.bestTimeMs)}　／　さいこう ${Math.min(course.stages.length,Number(r.highestDefeated)||0)} / ${course.stages.length}体`;b.append(score);
    if(r.cleared===true){const titleText=document.createElement('span');titleText.className='rm2RushTitle';titleText.textContent='🏅 '+course.title;b.append(titleText);}
   }
   courseList.append(b);
  }
  const ultimate=document.createElement('div');ultimate.id='bossRushUltimate';ultimate.className='rm2RushCourse rm2RushUltimate';
  const ready=unlocked('ultimate');
  const text=document.createElement('div');const heading=document.createElement('strong');heading.textContent=(ready?'':'🔒 ')+'究極のBOSS';
  const note=document.createElement('span');note.textContent=ready?'準備中':'BOSSラッシュⅠ・Ⅱ・Ⅲを すべてクリア';text.append(heading,note);ultimate.append(text);
  if(ready){const img=document.createElement('img');img.src=ASSETS.ultimate;img.alt='究極のBOSS';ultimate.append(img);}
  courseList.append(ultimate);
 }
 function open(){cleanup();renderMenu();Screens.show('bossRushMenu');}
 function begin(id){
  if(!COURSES[id]||!unlocked(id))return;
  cleanup();
  const ids=Companions.available();if(!ids.length)return;
  const originalSelected=GameState.selectedCompanion;
  const selected=ids.includes(Companions.info(originalSelected).id)?Companions.info(originalSelected).id:ids[0];
  run={id:++serial,course:id,phase:'select',originalStage:GameState.currentStage,originalSelected,selected,index:0,defeated:0,
   stageKey:'boss-rush:'+id,elapsedMs:0,segmentStart:null,bosses:COURSES[id].stages.map(descriptor),party:ids.map(id=>{
    const s=EvolutionStats.stats(id,GameState.level);return {id,hp:s.maxHP,maxHP:s.maxHP};
   }),pauseRules:document.querySelector('#pauseMenu .rules').innerHTML,pauseTitle:document.querySelector('#pauseMenu h2').textContent};
  showPrepare();
 }
 function showPrepare(){
  if(!run)return;
  run.phase='select';
  prepare.querySelector('h2').textContent=COURSES[run.course].name;
  prepareMessage.textContent=run.defeated?`${run.defeated}体 げきは！ 生きている なかま全員のHPが20％かいふくしたよ。`:'はじめに たたかう なかまを えらぼう！';
  const enemy=boss();nextBoss.replaceChildren();
  const img=document.createElement('img');img.src=enemy.image;img.alt=enemy.name;
  const label=document.createElement('strong');label.textContent=`第${run.index+1}戦 / ${run.bosses.length}　${enemy.name}`;nextBoss.append(img,label);
  party.replaceChildren();
  for(const member of run.party){
   const b=button('',()=>{if(run?.phase!=='select'||member.hp<=0)return;run.selected=member.id;showPrepare();},'rm2RushMember');b.dataset.companion=member.id;b.disabled=member.hp<=0;b.classList.toggle('selected',member.id===run.selected);b.setAttribute('aria-pressed',member.id===run.selected?'true':'false');
   const art=document.createElement('img');art.src=rm2CompanionImage(member.id,Evolution.stage(member.id));art.alt=name(member.id);
   const caption=document.createElement('strong');caption.textContent=name(member.id);
   const hp=document.createElement('span');hp.textContent=`HP ${member.hp} / ${member.maxHP}`;b.append(art,caption,hp);party.append(b);
  }
  prepareNote.textContent=`けいか ${time(elapsed())}　／　なかまを えらんでいる間は タイムが とまるよ。`;
  go.disabled=false;go.textContent=run.defeated?'▶ つぎのBOSSへ':'▶ スタート';
  Screens.show('bossRushPrepare');
 }
 function preload(src){
  return new Promise((resolve,reject)=>{
   const image=new Image();let timer;
   const finish=ok=>{clearTimeout(timer);image.onload=null;image.onerror=null;ok?resolve():reject(new Error('image load failed'));};
   image.onload=()=>image.decode().catch(()=>{}).then(()=>finish(true));image.onerror=()=>finish(false);
   timer=setTimeout(()=>finish(false),15000);image.src=src;
  });
 }
 async function startFight(){
  if(run?.phase!=='select')return;
  const current=run;current.phase='loading';go.disabled=true;prepareNote.textContent='じゅんび中…';
  try{await Promise.all([ASSETS.arena,boss().image,rm2CompanionImage(run.selected,Evolution.stage(run.selected))].map(preload));}
  catch(e){if(run!==current)return;current.phase='select';go.disabled=false;prepareNote.textContent='画像を よみこめなかったよ。もういちど スタートを おしてね。';return;}
  if(run!==current||current.phase!=='loading')return;
  const member=run.party.find(m=>m.id===run.selected);if(!member||member.hp<=0)return;
  GameState.currentStage=run.stageKey;GameState.selectedCompanion=run.selected;
  Battle.cancelPendingNext();Battle.sessionToken=(Battle.sessionToken||0)+1;Battle.pendingNextAfterPause=false;Battle.pendingNextAction=null;
  const enemy=CombatBalance.enemy(run.stageKey,GameState.level),b=GameState.battle;
  Object.assign(b,{qIndex:0,typed:'',attempts:0,correctAnswers:0,queue:questions(run.course),review:[],mistakes:0,hints:0,questionLocked:false,
   maxEnemyHP:enemy.maxHP,enemyHP:enemy.maxHP,maxAllyHP:member.maxHP,allyHP:member.hp});
  const battle=$('battle');battle.classList.remove('rm2Final710Front','rm2Final710FusionFight','rm2SecretBoss369','rm2nc-boss','rm2nc-boss-huge');battle.classList.add('rm2BossRush');
  battle.style.backgroundImage=`linear-gradient(#15243d22,#15243d22),url("${ASSETS.arena}")`;battle.style.backgroundSize='cover';battle.style.backgroundPosition='center';
  rm2Image($('enemyIcon'),boss().image,boss().name,'enemy');$('enemyIcon').classList.remove('rm2TintControlled');$('enemyIcon').classList.add('rm2Boss');
  rm2Image($('allyIcon'),rm2CompanionImage(run.selected,Evolution.stage(run.selected)),name(run.selected),'ally');
  // Await the displayed elements as well: a separate preload can finish while
  // a no-cache/progressive image in the visible DOM is still decoding.
  try{await Promise.all([$('enemyIcon').querySelector('img'),$('allyIcon').querySelector('img')].map(image=>image.decode()));}
  catch(e){if(run!==current)return;current.phase='select';go.disabled=false;prepareNote.textContent='画像を よみこめなかったよ。もういちど スタートを おしてね。';return;}
  if(run!==current||current.phase!=='loading')return;
  run.phase='battle';
  $('levelBadge').textContent='Lv.'+GameState.level;
  $('pauseMenu').classList.remove('open');
  document.querySelector('#pauseMenu h2').textContent='⏸ BOSSラッシュ ちゅうだん';
  document.querySelector('#pauseMenu .rules').textContent='全員のHPが0になるまで ちょうせん！ とちゅうで やめると、ベストタイムは きろくされないよ。';
  hud.hidden=false;partyHud.hidden=false;
  Screens.show('battle');Battle.loadQuestion();Battle.renderHP();Battle.focus();resize();
  clearInterval(hudTimer);hudTimer=setInterval(updateHud,100);
 }
 function updateHud(){
  if(!run)return;
  hud.textContent=`${COURSES[run.course].name}　${Math.min(run.index+1,run.bosses.length)} / ${run.bosses.length}戦　⏱ ${time(elapsed())}`;
 }
 function renderPartyHud(){
  if(!run)return;
  partyHud.replaceChildren();
  for(const member of run.party){
   const label=document.createElement('span');label.className='rm2RushPartyStatus';label.classList.toggle('fallen',member.hp<=0);label.classList.toggle('selected',member.id===run.selected);
   label.textContent=`${name(member.id)}　${member.hp} / ${member.maxHP}`;partyHud.append(label);
  }
 }
 function syncHP(){
  if(!isBattle())return;
  const member=run.party.find(m=>m.id===run.selected);if(member)member.hp=Math.min(member.maxHP,Math.max(0,GameState.battle.allyHP));
  const label=$('enemyHpText'),caption=document.createElement('span'),hp=document.createElement('span');caption.className='rm2HpName';caption.textContent=boss().name;hp.className='rm2HpValue';hp.textContent=`HP ${Math.ceil(GameState.battle.enemyHP)} / ${GameState.battle.maxEnemyHP}`;label.replaceChildren(caption,hp);
  renderPartyHud();
 }
 function win(){
  if(run?.phase!=='battle')return;
  stopClock();run.phase='victory';
  Battle.cancelPendingNext();BattleTimer.stop();GameState.battle.questionLocked=true;$('typingInput').blur();
  syncHP();run.defeated++;
  for(const member of run.party)if(member.hp>0)member.hp=Math.min(member.maxHP,member.hp+Math.round(member.maxHP*.2));
  renderPartyHud();$('battleInfo').textContent='🎉 BOSSを たおした！';
  const complete=run.defeated===run.bosses.length;
  const best=saveRecord(complete);
  Battle.scheduleNext(700,()=>{if(!run)return;if(complete)finish('clear',best);else{run.index++;showPrepare();}});
 }
 function faint(){
  if(run?.phase!=='battle')return;
  syncHP();stopClock();run.phase='handoff';BattleTimer.stop();Battle.cancelPendingNext();GameState.battle.questionLocked=true;
  const next=run.party.find(m=>m.hp>0);
  if(!next){$('battleInfo').textContent='なかま全員のHPが0に なった…';Battle.scheduleNext(650,()=>finish('defeat'));return;}
  $('battleInfo').textContent=`${name(run.selected)}のHPが0に… ${name(next.id)}が たたかう！`;
  const current=run;
  Battle.scheduleNext(650,()=>{
   if(run!==current)return;
   run.selected=next.id;GameState.selectedCompanion=next.id;GameState.battle.allyHP=next.hp;GameState.battle.maxAllyHP=next.maxHP;
   rm2Image($('allyIcon'),rm2CompanionImage(next.id,Evolution.stage(next.id)),name(next.id),'ally');
   run.phase='battle';Battle.renderHP();Battle.next();
  });
 }
 function detachBattle(){
  stopClock();clearInterval(hudTimer);hudTimer=null;
  Battle.cancelPendingNext();Battle.sessionToken=(Battle.sessionToken||0)+1;Battle.pendingNextAfterPause=false;Battle.pendingNextAction=null;BattleTimer.stop();GameState.battle.questionLocked=true;
  $('typingInput').blur();$('pauseMenu').classList.remove('open');hud.hidden=true;partyHud.hidden=true;
  $('battle').classList.remove('rm2BossRush','rm2RushCompact');$('battle').style.removeProperty('--rm2rush-height');
  if(run){
   GameState.currentStage=run.originalStage;GameState.selectedCompanion=run.originalSelected;
   document.querySelector('#pauseMenu .rules').innerHTML=run.pauseRules;document.querySelector('#pauseMenu h2').textContent=run.pauseTitle;
  }
 }
 function finish(kind,best=false){
  if(!run||run.phase==='result')return;
  stopClock();if(kind!=='clear')saveRecord(false);
  const ms=elapsed();detachBattle();run.phase='result';
  result.querySelector('h2').textContent=COURSES[run.course].name;
  outcome.textContent=kind==='clear'?'🏆 全BOSS げきは！':kind==='defeat'?'つぎは もっと先へ！':'ちょうせん おしまい';
  stats.replaceChildren();
  const count=document.createElement('p');count.textContent=`げきは ${run.defeated} / ${run.bosses.length}体`;stats.append(count);
  const duration=document.createElement('p');duration.textContent=(kind==='clear'?'クリアタイム ':'けいか ')+time(ms);stats.append(duration);
  if(best){const mark=document.createElement('p');mark.className='rm2RushNewBest';mark.id='bossRushNewBest';mark.textContent='✨ ベストタイム こうしん！ ✨';stats.append(mark);}
  if(kind==='clear'){const title=document.createElement('p');title.className='rm2RushTitle';title.textContent='称号「'+COURSES[run.course].title+'」';stats.append(title);}
  else{const note=document.createElement('p');note.className='rm2RushGuide';note.textContent='ベストタイムは 全BOSSを たおすと きろくされるよ。';stats.append(note);}
  const r=record(run.course),bestText=document.createElement('p');bestText.textContent=`ベスト ${time(r.bestTimeMs)}　／　さいこう ${r.highestDefeated||0}体`;stats.append(bestText);
  Screens.show('bossRushResult');
 }
 function cleanup(){if(!run)return;if(run.phase!=='result')detachBattle();run=null;serial++;}
 function exitToMenu(){if(run&&run.phase!=='result')saveRecord(false);cleanup();renderMenu();Screens.show('bossRushMenu');}
 function resize(){
  if(!isBattle())return;
  const height=window.visualViewport?.height||window.innerHeight;
  $('battle').style.setProperty('--rm2rush-height',height+'px');$('battle').classList.toggle('rm2RushCompact',height<=550);
 }
 // Only synthetic course stages use these adapters; native adventure calls fall through unchanged.
 const originalEnemy=CombatBalance.enemy.bind(CombatBalance);
 CombatBalance.enemy=function(id,level){
  if(!run||id!==run.stageKey)return originalEnemy(id,level);
  const base=originalEnemy(boss().source,level),course=COURSES[run.course];
  return {...base,maxHP:Math.round(base.maxHP*course.hp),attack:Math.round(base.attack*course.attack),boss:true};
 };
 const originalMapAttr=ElementSystem.mapAttr.bind(ElementSystem);
 ElementSystem.mapAttr=function(id){return run&&id===run.stageKey?boss().attr:originalMapAttr(id);};
 const originalRules=BattleTimer.rules.bind(BattleTimer);
 BattleTimer.rules=function(){return isBattle()?{limit:20,hint1:5,hint2:10,answer:15,damageFullUntil:10,damageMediumUntil:15}:originalRules();};
 const originalRefill=QuestionManager.refill.bind(QuestionManager);
 QuestionManager.refill=function(id){return run&&id===run.stageKey?questions(run.course):originalRefill(id);};
 const originalLoader=Battle.loadQuestion.bind(Battle);
 Battle.loadQuestion=function(){const result=originalLoader();if(isBattle()){startClock();resize();}return result;};
 const originalHP=Battle.renderHP.bind(Battle);
 Battle.renderHP=function(){const result=originalHP();syncHP();return result;};
 const originalWin=Battle.win.bind(Battle);
 Battle.win=function(){return isBattle()?win():originalWin();};
 const originalOpenPause=Pause.open.bind(Pause);
 Pause.open=function(){const result=originalOpenPause();if(isBattle()&&$('pauseMenu').classList.contains('open'))stopClock();return result;};
 const originalClosePause=Pause.close.bind(Pause);
 Pause.close=function(){const result=originalClosePause();if(isBattle()&&!$('pauseMenu').classList.contains('open'))startClock();return result;};
 const originalLeave=Pause.leave.bind(Pause);
 Pause.leave=function(){if(isBattle()){finish('quit');return;}return originalLeave();};
 const originalSave=Save.write.bind(Save);
 Save.write=function(){
  if(!run||run.phase==='result')return originalSave();
  const selected=GameState.selectedCompanion;GameState.selectedCompanion=run.originalSelected;
  try{return originalSave();}finally{GameState.selectedCompanion=selected;}
 };
 // Backgrounding pauses both timers; returning requires the normal resume button.
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&run?.phase==='battle')Pause.open();});
 window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);
 $('homeBossRush').addEventListener('click',open);
 window.RM2BossRush={open,begin,isBattle,faint,courses:COURSES,unlocked,formatTime:time};
})();
