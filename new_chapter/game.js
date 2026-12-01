/*
 * ローマ字モンスター２ 追加新章 MAP9-12 統合確認版 (2026-11-28)
 * 既存MAP1-8の画面・操作・画像・保存形式を維持し、共通画面と戦闘処理へ接続。
 * 正式採用の長文120問を維持。全16戦のブラウザ入力試験済み。iPad実機は未検証。
 * GitHub Pagesには未公開。実セーブと実機の確認範囲は同梱レポートを参照。
 */
(function(){
'use strict';
const PREFIX='./new_chapter/';
const QA_PREVIEW=(location.protocol==='file:' || ['localhost','127.0.0.1'].includes(location.hostname) || /^192\.168\./.test(location.hostname) || /^10\./.test(location.hostname) || /^172\.(1[6-9]|2\d|3[01])\./.test(location.hostname)) && new URLSearchParams(location.search).has('rm2newpreview');
const OFFICIAL_QUESTIONS=window.RM2_NEW_CHAPTER_APPROVED_QUESTIONS || null;
const stageDefs=[
 ['9-1','白銀の雪原','雪のキツネ','ice','characters/map09_enemy_01_snow_fox.png','stages/map09_stage_01_snowfield.png',180,false],
 ['9-2','蒼氷の洞窟','氷晶のトカゲ','ice','characters/map09_enemy_02_ice_lizard.png','stages/map09_stage_02_ice_cave.png',180,false],
 ['9-3','氷封の山頂','巨大な雪男','ice','characters/map09_boss_01_giant_yeti.png','stages/map09_stage_03_mountain_gate.png',300,true],
 ['10-1','天空への参道','光のハヤブサ','light','characters/map10_enemy_01_light_falcon.png','stages/map10_stage_01_sky_approach.png',200,false],
 ['10-2','光輝の回廊','聖なる石像兵','light','characters/map10_enemy_02_sacred_stone_guard.png','stages/map10_stage_02_radiant_corridor.png',200,false],
 ['10-3','聖光の祭壇','黄金のグリフォン','light','characters/map10_boss_01_golden_griffin.png','stages/map10_stage_03_sacred_altar.png',350,true],
 ['11-1','忘れられた機械街','歯車のクモ','earth','characters/map11_enemy_01_gear_spider.png','stages/map11_stage_01_abandoned_city.png',220,false],
 ['11-2','古代動力炉','電磁のサソリ','thunder','characters/map11_enemy_02_electromagnetic_scorpion.png','stages/map11_stage_02_power_reactor.png',220,false],
 ['11-3','中央制御塔','古代機神ゴーレム','earth','characters/map11_boss_01_ancient_golem.png','stages/map11_stage_03_control_tower.png',400,true],
 ['12-1','氷封の城門','氷鎖の騎士','ghost','characters/map12_enemy_01_ice_chain_knight.png','stages/map12_stage_01_ice_gate.png',250,false],
 ['12-2','幽閉の回廊','氷牢のオオカミ','ghost','characters/map12_enemy_02_ice_prison_wolf.png','stages/map12_stage_02_confinement_corridor.png',250,false],
 ['12-3','封印の牢獄','封印の大蛇','ghost','characters/map12_enemy_03_sealed_serpent.png','stages/map12_stage_03_sealed_prison.png',250,false],
 ['12-4','封印の大門','氷獄の番人','ghost','characters/map12_enemy_04_ice_prison_guardian.png','stages/map12_stage_04_sealed_great_gate.png',300,true],
 ['12-5','氷王の玉座','封印されし王','ice','characters/map12_boss_01_sealed_king.png','stages/map12_stage_05_ice_throne.png',350,true],
 ['12-6','崩壊する王宮','氷獄の暴君','ice','characters/map12_boss_02_ice_tyrant.png','stages/map12_stage_06_falling_palace.png',400,true],
 ['12-7','永遠の氷獄','永劫の氷獣',['ice','ghost'],'characters/map12_boss_03_eternal_ice_beast.png','stages/map12_stage_07_eternal_ice_prison.png',500,true]
];
const STAGE={}; stageDefs.forEach(([id,title,enemy,attr,image,bg,exp,boss])=>STAGE[id]={id,title,enemy,attr,image:PREFIX+image,bg:PREFIX+bg,exp,boss});
const ORDER=stageDefs.map(v=>v[0]);
const MAPS={9:{name:'氷雪の山脈',bg:PREFIX+'maps/map09_select_background.png',icon:'❄️'},10:{name:'光の神殿',bg:PREFIX+'maps/map10_select_background.png',icon:'✨'},11:{name:'失われた機械都市',bg:PREFIX+'maps/map11_select_background.png',icon:'⚙️'},12:{name:'氷獄の王宮',bg:PREFIX+'maps/map12_select_background.png',icon:'🏰'}};
const iceImages=[1,2,3].map(i=>PREFIX+`characters/ally_ice_polar_bear_form_0${i}.png`);
const ITEM={sacred:PREFIX+'items/item_01_sacred_ice_crystal.png',ancient:PREFIX+'items/item_02_ancient_ice_crystal.png',memory:PREFIX+'items/item_03_memory_crystal.png',bond:PREFIX+'items/item_04_bond_crystal.png'};
const BEFORE={
 '9-1':[['ものがたり','雪の なかに、こおりで ねむる シロクマを みつけた。'],['シロクマ','……ここは？ ぼくは……だれ……？'],['シロクマ','あの やまの むこうに、だいじな なにかが ある きがする。'],['シロクマ','ぼくも いっしょに たたかう！']],
 '9-2':[['シロクマ','ここ、きたことが あるような……。'],['ものがたり','きおくの けっしょうが ひかり、みどりの こおりの おしろが うつる。'],['なぞの こえ','おまえだけでも……にげるのだ……！'],['シロクマ','いまの こえ……だれの こえだったの……？']],
 '9-3':[['ものがたり','ゆきやまの ちょうじょうに、こだいの とびらが ある。'],['シロクマ','この もよう……どこかで みたような……。'],['ものがたり','おおきな ゆきおとこが とびらを まもっている！']],
 '10-1':[['ものがたり','くもの うえの さんどうに、ふるい せきひが ある。'],['せきひ','ふたつの わざわいを ふうじるため、ひかりの ちからを ここに のこす。'],['シロクマ','ふたつの わざわい……？']],
 '10-2':[['ものがたり','かべがに、かんむりの ひとと しろい けものが えがかれている。'],['シロクマ','この しろい モンスター……ぼくに にている。'],['ものがたり','もうひとつの かべがには、やみと みどりの こおりの ふういんが えがかれていた。'],['せきぞうへい','しんでんの おくへ すすむ ものよ。その ちからを しめせ。']],
 '10-3':[['グリフォン','よくぞ、ここまで たどりついた。'],['グリフォン','おまえは かつて せかいを まもった しゅごじゅうだ。'],['シロクマ','ぼくが……せかいを まもっていた……？'],['グリフォン','その ちからを、ためさせてもらおう！']],
 '11-1':[['ものがたり','こだいの きかいの まちは、しずかに ねむっていた。'],['こだいの そうち','ふたつの ふういんは、ひとつの しくみで まもられている。'],['ものがたり','ぼうえい きかいの はぐるまの クモが うごきだした！']],
 '11-2':[['こだいの そうち','こおりの おうに かんする きろくを さいせいします。'],['こだいの そうち','かつて せかいを まもった おうは、すべてを こおらせようとした。'],['シロクマ','ちがう……！ きっと、なにか りゆうが あったんだ！'],['こだいの そうち','りゆうの きろくは はそんしています。']],
 '11-3':[['ものがたり','ちゅうおう せいぎょとうが、さいごの きろくを まもっている。'],['シロクマ','ぼくの きおくが、この さきに ある！']],
 '12-1':[['ものがたり','みどりの こおりに おおわれた おうきゅうに たどりついた。'],['シロクマ','まちがいない……ここだよ。'],['こおりの きし','おうの ねむりを じゃまする ものは、とおさぬ。']],
 '12-2':[['ものがたり','かいろうには、いきたまま こおりに とじこめられた なかまが いた。'],['シロクマ','まだ、いのちを かんじる。みんなを たすけたい！'],['こおりの オオカミ','おうの もとへは……いかせぬ……。']],
 '12-3':[['ものがたり','ちかの ろうごくに、おうの こえが ひびく。'],['こおりの おう','……ここから さるのだ。'],['シロクマ','ぼくだよ！ きみを たすけに きたんだ！'],['こおりの おう','……かえるのだ……。']],
 '12-4':[['こおりの ばんにん','わたしは、おうの さいごの ばんにん。'],['シロクマ','ぼくは もういちど あのひとと はなしたい！'],['こおりの ばんにん','その おもいが ほんものならば、わたしを こえて ゆけ！']],
 '12-5':[['ものがたり','こおりの おうが ぎょくざから たちあがる。'],['シロクマ','……やっと あえた！ いっしょに かえろう！'],['こおりの おう','いきて……いたのか……。よかった……。'],['こおりの おう','だが わたしには、まだ やるべき ことが ある。'],['シロクマ','こんどこそ、ぼくが きみを とめる！']],
 '12-6':[['シロクマ','きみを たすけたいんだ！'],['こおりの おう','おまえは……わたしが なにを みてきたのか しらない。']],
 '12-7':[['ものがたり','こおりの おうは、ふういんの ちからで こだいの ひょうじゅうに かわっていた。'],['シロクマ','こんどは、ぼくが きみを まもる ばんだ！']]
};
const AFTER={
 '9-1':[['シロクマ','こおりの なかに、あおい けっしょうが ある。'],['シロクマ','これ、ずっと むかしから しっている きがする……。'],['ものがたり','きおくの けっしょうを てにいれた！']],
 '9-2':[['シロクマ','さっきの こえの ひとに、もういちど あいたい。'],['ものがたり','ちょうじょうに おおきな とびらが みえる。']],
 '9-3':[['ものがたり','シロクマが とびらに ふれると、こだいの ちからが ひかりだした。'],['シロクマ','ぼくの ちから……？'],['ものがたり','とびらが ひらき、ひかりの しんでんへの みちが あらわれた！']],
 '10-1':[['シロクマ','ふたつの わざわい……。もっと しらべてみよう。']],
 '10-2':[['せきぞうへい','その ちから、たしかに みとめた。'],['シロクマ','ぼくは、だれかと いっしょに ここを まもっていたのかな……。']],
 '10-3':[['グリフォン','この ひょうしょうで、ねむる ちからを とりもどせ。'],['ものがたり','せいこうの ひょうしょうを てにいれた！'],['ものがたり','こだいの きかいとしへの てんそうそうちが うごきはじめた。']],
 '11-1':[['こだいの そうち','こおりの ふういんの きろくは、どうりょくろに あります。']],
 '11-2':[['こだいの そうち','こおりの しゅごじゅうの きろくは、ちゅうおう せいぎょとうに あります。'],['シロクマ','いこう！ ぼく、ぜんぶ おもいだしたい！']],
 '12-1':[['こおりの きし','……おうを……たのむ……。'],['ものがたり','こおりの くさりが くだけ、もんが ひらいた。']],
 '12-2':[['こおりの オオカミ','しろき しゅごじゅう……おうを すくって……。'],['シロクマ','ぜったいに たすけるよ！']],
 '12-3':[['シロクマ','この さきに、ぼくの しゅじんが いる！'],['ものがたり','おおきな くさりの おとが きこえた。']],
 '12-4':[['こおりの ばんにん','おうを、ほんとうの すがたに もどしてくれ……。'],['ものがたり','さいごの おおもんが ひらいた！']],
 '12-5':[['こおりの おう','なぜ……おまえたちは あきらめない……。'],['ものがたり','おうの くさりが くだけ、こおりの ちからが ふくらむ。']],
 '12-6':[['こおりの おう','……つよく なったな。'],['シロクマ','きみが そだててくれたからだよ！'],['ものがたり','ふういんの ちからが ぼうそうし、おうは こだいの ひょうじゅうに へんかした！']]
};

// MAP9-12 questions are loaded from approved_questions.js.
// The 2026-11-27 long-form question set is user-approved; iPad tests remain pending.
// Existing sentence questions remain fallback for QA only.
// Strictly validate approved source data; partial or malformed sets never unlock release mode.
function validOfficialSet(source){
 if(!Array.isArray(source)||source.length!==30)return false;
 if(!source.every(q=>Array.isArray(q)&&q.length===2&&q.every(v=>typeof v==='string'&&v.trim().length>0)))return false;
 return new Set(source.map(q=>q[0].replace(/\s+/g,'').normalize('NFKC'))).size===30;
}
function officialReady(){return Object.keys(MAPS).every(num=>validOfficialSet(OFFICIAL_QUESTIONS?.[num]));}
function releaseBlocked(){return !approvedQuestionsLoaded&&!QA_PREVIEW;}
function notifyMissingQuestions(){alert('承認済みの正式120問が未登録のため、追加新章はまだ公開できません。開発用プレビューでは仮問題を使用できます。');}
function injectQuestions(){
 const questionSets={};
 for(const id of ORDER){
  const num=id.split('-')[0];
  const source=OFFICIAL_QUESTIONS&&OFFICIAL_QUESTIONS[num];
  const valid=validOfficialSet(source);
  questionSets[id]=valid?source:SENTENCE_QUESTIONS;
  STAGES[id]=questionSets[id];
 }
 return Object.keys(MAPS).every(num=>validOfficialSet(OFFICIAL_QUESTIONS?.[num]));
}
let approvedQuestionsLoaded=false;
const UI={};
function $id(id){return document.getElementById(id);}
function isNew(id=GameState.currentStage){return !!STAGE[String(id)];}
function pData(){GameState.progress ||= {}; GameState.progress.rm2NewChapter ||= {seen:{},items:{},wonKizuna:false}; const p=GameState.progress.rm2NewChapter; p.seen ||= {};p.items ||= {};return p;}
function hasSeen(key){return !!pData().seen[key];}
function setSeen(key){pData().seen[key]=true;Save.write();}
function saveItem(key){const p=pData();p.items[key]=true;Save.write();}
function hasItem(key){return !!pData().items[key];}
function saveSafely(){Save.write();}
const REWARD_STAGES=['9-1','10-3','11-3','12-7'];
// Save earned rewards with the clear, independently of the following dialogue.
// The existing receipt flags also protect consumed items and legacy saves.
function claimStageRewards(stage){
 if(!REWARD_STAGES.includes(stage))return false;
 const progress=GameState.progress,p=pData();let changed=false;
 const mark=(object,key,value)=>{if(object[key]!==value){object[key]=value;changed=true;}};
 if(stage==='9-1'&&!p.items.bond&&!p.wonKizuna)mark(p.items,'memory',true);
 const reward=stage==='10-3'?{flag:'sacredGiven',item:'sacred',bucket:'evolutionItems',form:2}
  :stage==='11-3'?{flag:'ancientGiven',item:'ancient',bucket:'thirdEvolutionItems',form:3}:null;
 if(reward){
  if(!p[reward.flag]){
   const stock=progress[reward.bucket]||{};
   const received=p.items[reward.item]||p.seen[stage+':after']
    ||(Number(progress.evolutionStage?.ice)||1)>=reward.form||(Number(stock.ice)||0)>0;
   if(!received){
    progress[reward.bucket] ||= {};
    progress[reward.bucket].ice=(Number(stock.ice)||0)+1;changed=true;
   }
   mark(p,reward.flag,true);
  }
  mark(p.items,reward.item,true);
 }
 if(stage==='12-7'){
  mark(p.items,'bond',true);mark(p.items,'memory',false);mark(p,'wonKizuna',true);
 }
 return changed;
}
function recoverClearedRewards(){
 const cleared=GameState.progress?.clearedStages||[];let changed=false;
 for(const stage of REWARD_STAGES){if(cleared.includes(stage))changed=claimStageRewards(stage)||changed;}
 return changed;
}
function bgFor(id){return STAGE[id]?.bg||MAPS[9].bg;}
function imageFor(id){return STAGE[id]?.image||'';}
function updateKeyboardLayout(){
 const battle=$id('battle');if(!battle)return;
 const active=isNew()&&battle.classList.contains('active');
 const vv=window.visualViewport,height=vv?.height||window.innerHeight;
 const keyboard=active&&window.innerHeight-height>120;
 battle.classList.toggle('rm2nc-compact',active&&height<=650);
 battle.classList.toggle('rm2nc-keyboard',keyboard);
 if(active){battle.style.setProperty('--rm2nc-viewport-height',height+'px');battle.style.setProperty('--rm2nc-viewport-top',(vv?.offsetTop||0)+'px');}
 if(isNew())battle.classList.toggle('keyboard-open',keyboard);
 const special=$id('rm2nc-kizuna');
 if(special){
  const visible=special.classList.contains('active');
  special.classList.toggle('rm2nc-compact-input',visible&&height<=500);
  special.classList.toggle('rm2nc-keyboard',visible&&window.innerHeight-height>120);
  special.style.setProperty('--rm2nc-viewport-height',height+'px');special.style.setProperty('--rm2nc-viewport-top',(vv?.offsetTop||0)+'px');
 }
}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function mapUnlocked(num){if(QA_PREVIEW)return true; if(!GameState.progress?.trueEndingCompleted)return false; if(num===9)return true; return !!(GameState.progress?.clearedStages||[]).includes(`${num-1}-${num===12?3:3}`) || !!(GameState.progress?.unlockedStages||[]).includes(`${num}-1`);}
function stageUnlocked(id){if(QA_PREVIEW)return true;if(!mapUnlocked(Number(id.split('-')[0])))return false;if(id==='9-1')return true;return (GameState.progress.unlockedStages||[]).includes(id);}
function updateNewButton(){
 const list=$id('rm2AdventureListV385');if(!list)return;
 for(const no of [9,10,11,12]){
  const btn=$id('map'+no+'Btn');if(!btn)continue;
  const ready=mapUnlocked(no)&&!releaseBlocked();
  btn.style.display=ready?'block':'none';btn.disabled=!ready;
  // Keep the secret map before MAP9 even when the legacy renderer moves it.
  list.appendChild(btn);
 }
}
function openMaps(){
 showAdventureV27();
 const current=$id('map'+activeMap+'Btn');
 current?.focus({preventScroll:true});current?.scrollIntoView({block:'nearest'});
}
let activeMap=9;
function openStages(no){
 if(!MAPS[no]||!mapUnlocked(no)||releaseBlocked())return;
 activeMap=no;const m=MAPS[no],root=$id('rm2nc-stages');
 $id('rm2nc-map-number').textContent='MAP '+no;$id('rm2nc-map-title').textContent=m.name;
 $id('rm2nc-map-icon').textContent=m.icon;
 const themes={9:['#64acd9','#2673a1','#e1f3ff'],10:['#e3bd51','#96701e','#fff7d5'],11:['#b29a74','#736347','#f4eede'],12:['#ab8cd1','#665098','#f1e9fa']};
 ['accent','deep','pale'].forEach((key,i)=>root.style.setProperty('--rm2-s-'+key,themes[no][i]));
 root.style.setProperty('--rm2nc-map-art',`url("${new URL(m.bg,location.href).href}")`);
 const grid=$id('rm2nc-stage-grid');grid.innerHTML='';
 for(const stage of ORDER.filter(x=>x.startsWith(no+'-'))){
  const info=STAGE[stage],ready=stageUnlocked(stage);if(!ready)continue;
  const b=document.createElement('button');b.type='button';b.className='rm2StageEntry'+(info.boss?' rm2StageBoss':'');b.dataset.s=stage;
  const stars=Math.max(0,Math.min(3,Number(GameState.progress.stageStars?.[stage])||0));
  b.innerHTML=`<span class="rm2StageNum">${stage}</span><span class="rm2StageText"><span class="rm2StageName">${info.title}${info.boss?'<span class="rm2StageBadge">BOSS</span>':''}</span></span><span class="rm2StageRight"><span class="stageStars"><span class="earnedStars">${'★'.repeat(stars)}</span><span class="emptyStars">${'☆'.repeat(3-stars)}</span></span><span class="rm2StageArrow">›</span></span>`;
  b.addEventListener('click',()=>enterStage(stage));grid.appendChild(b);
 }
 Screens.show('rm2nc-stages');grid.scrollTop=0;
}
function updateItemPanel(){
 const grid=$id('rm2ItemsGrid');if(!grid)return;
 grid.querySelectorAll('[data-rm2nc-item]').forEach(el=>el.remove());
 const p=GameState.progress?.rm2NewChapter;if(!p)return;
 const crystals=[['memory','きおくの けっしょう'],['sacred','せいこうの ひょうしょう'],['ancient','こだいの ひょうしょう'],['bond','きずなの けっしょう']];
 for(const [key,name] of crystals){
  if(!p.items?.[key]||(key==='memory'&&p.items?.bond)||(key==='sacred'&&!(GameState.progress.evolutionItems?.ice>0))||(key==='ancient'&&!(GameState.progress.thirdEvolutionItems?.ice>0)))continue;
  const button=document.createElement('button');button.type='button';button.className='rm2ItemSlot found';button.dataset.rm2ncItem=key;
  button.innerHTML=`<div class="rm2ItemArt"><img src="${ITEM[key]}" alt="${name}"></div><span class="rm2ItemLetter">${name}</span>`;
  button.onclick=()=>{$id('rm2ItemsInfo').textContent=name+(key==='sacred'||key==='ancient'?'。モンスターの がめんで シロクマを しんかさせられるよ。':'。シロクマと おうの たいせつな おもいが こめられている。');};
  grid.appendChild(button);
 }
}
function joinBear(){const p=GameState.progress;p.companions ||= [];if(!p.companions.includes('ice'))p.companions.push('ice');p.evolutionStage ||= {};p.evolutionItems ||= {};p.thirdEvolutionItems ||= {};p.evolutionStage.ice ||= 1;p.evolutionItems.ice ||= 0;p.thirdEvolutionItems.ice ||= 0;saveSafely();}
function enterStage(stage){
 if(releaseBlocked()){notifyMissingQuestions();return;}
 if(!stageUnlocked(stage))return;
 GameState.currentStage=stage;
 // Heal legacy partial saves in which joining was seen but the party was not saved.
 if(hasSeen('9-1:before')&&!Companions.available().includes('ice'))joinBear();
 const before=()=>PreBattle.open(stage);
 if(stage==='9-1' && !hasSeen('9-1:before')){
  const bridge=[['ものがたり','せかいに へいわが もどったころ、きたの やまから ふしぎな ひかりが とどいた。'],['ものがたり','なかまたちと、ゆきやまへ むかうと……。']];
  playText(stage,bridge,()=>playText(stage,BEFORE[stage],()=>{joinBear();setSeen('9-1:before');before();}),false,'starter');return;
 }
 if(stage==='12-6' && !hasSeen('12-6:before')){
  playText(stage,BEFORE[stage],()=>playImages('map12_6',()=>{setSeen('12-6:before');before();}));return;
 }
 if(!hasSeen(stage+':before')){
  playText(stage,BEFORE[stage],()=>{setSeen(stage+':before');before();});return;
 }
 before();
}

// Reuse the original EventScene, dialogue controls and memory list.
let scene=null,eventTransitionToken=0;
function playText(stage,lines,done,after=false,companion='ice'){
 const slide={textOnly:true,companion,after,image:bgFor(stage),heading:STAGE[stage]?.title||'おもいで',transition:'fade',lines:(lines||[]).map(([who,text])=>({who,text}))};
 playSlides([slide],done,stage,stage);
}
function playImages(key,done,stage=GameState.currentStage){
 const ev=window.RM2_EVENT_DATA?.events?.[key];
 if(!ev){console.error('Missing event',key);done?.();return;}
 playSlides(ev.slides.map(sl=>({...sl,image:PREFIX+sl.image})),done,ev.title,stage);
}
function playSlides(slides,done,title,stage){
 if(!slides.length){done?.();return;}
 eventTransitionToken++;
 scene={slides,slide:0,done,title,stage};
 renderSlide();
}
function renderSlide(){
 if(!scene)return;
 const sl=scene.slides[scene.slide],token=++eventTransitionToken;
 EventScene.reset();Screens.show('eventScene');
 const root=$id('eventScene'),art=$id('rm2nc-cinematic-art');
 root.classList.add('rm2nc-story');
 root.classList.toggle('rm2nc-blackout',sl.transition==='blackout');
 root.classList.toggle('rm2nc-flash',sl.transition==='whiteflash');
 root.classList.toggle('rm2nc-glow',sl.transition==='glow');
 $id('rm2nc-event-skip').hidden=false;
 EventScene.setBackground('grass');
 // Replays use their own scene layout while preserving the live play stage.
 root.dataset.rm2Stage=String(scene.stage||'');
 if(sl.textOnly){
  art.hidden=true;
  const world=$id('eventWorld');world.style.backgroundImage=`url("${sl.image}")`;
  EventScene.showHero();
  if(sl.companion==='starter')EventScene.showPartner();
  else{
   rm2Image($id('eventPartnerSprite'),iceImages[Math.max(0,Evolution.stage('ice')-1)],'こおりの シロクマ','event');
   document.querySelector('#eventPartner .eventLabel').textContent='シロクマ';$id('eventPartner').classList.add('show');
  }
  const def=STAGE[scene.stage];
  if(def && sl.companion!=='starter' && (!sl.after || ['10-2','10-3','12-1','12-2','12-4','12-5','12-6'].includes(scene.stage))){
   const sprite=$id('eventEnemySprite'),actor=$id('eventEnemy');
   sprite.classList.remove('rm2TintControlled','rm2Boss');
   rm2Image(sprite,def.image,def.enemy,'event');
   $id('eventEnemyLabel').textContent=def.enemy;actor.classList.add('show');
   if(!sl.after)actor.animate?.([{opacity:0},{opacity:1}],{duration:450});
  }
 }else{
  art.hidden=false;
  const img=$id('rm2nc-event-image');img.removeAttribute('src');img.alt=sl.heading||'ものがたりの え';
  const preload=new Image();preload.onload=()=>{if(scene&&eventTransitionToken===token){img.src=sl.image;}};
  preload.onerror=()=>{if(scene&&eventTransitionToken===token)console.error('Event image failed',sl.image);};
  preload.src=sl.image;
 }
 EventScene.title(sl.heading||scene.title||'');
 EventScene.dialogue(sl.lines||[],()=>{
  if(!scene||eventTransitionToken!==token)return;
  if(scene.slide+1<scene.slides.length){scene.slide++;renderSlide();}else finishSlide();
 });
}
function finishSlide(){
 if(!scene)return;
 const done=scene.done;scene=null;eventTransitionToken++;
 $id('rm2nc-cinematic-art').hidden=true;$id('rm2nc-event-skip').hidden=true;
 $id('eventScene').classList.remove('rm2nc-story','rm2nc-blackout','rm2nc-flash','rm2nc-glow');
 document.querySelector('#eventPartner .eventLabel').textContent='相棒';
 EventScene.reset();done?.();
}
function extendOriginalMemories(){
 const list=$id('rm2MemoriesList');if(!list)return;
 list.querySelectorAll('[data-rm2nc-memory]').forEach(el=>el.remove());
 const seen=GameState.progress?.rm2NewChapter?.seen||{};
 const special={'11-3:after':'map11_3','12-6:before':'map12_6','12-7:seal':'map12_7_seal','12-7:after':'map12_7_end'};
 for(const no of [9,10,11,12]){
  const group=document.createElement('div');group.className='rm2MemoryMap';group.dataset.rm2ncMemory=String(no);
  const heading=document.createElement('h3');heading.textContent=`MAP ${no}　${MAPS[no].name}`;group.appendChild(heading);
  for(const stage of ORDER.filter(id=>id.startsWith(no+'-'))){
   for(const part of ['before','seal','after']){
    const flag=stage+':'+part;if(!seen[flag])continue;
    const eventKey=special[flag],lines=part==='before'?BEFORE[stage]:AFTER[stage];
    if(!eventKey&&!lines?.length)continue;
    const button=document.createElement('button');button.type='button';button.className='rm2MemoryBtn';button.dataset.memoryKey=flag;
    const label=eventKey?window.RM2_EVENT_DATA.events[eventKey].title.split('｜').pop():STAGE[stage].title;
    const kind=part==='before'?'たたかう まえ':part==='seal'?'ふういん':'たたかった あと';
    button.innerHTML=`<span class="rm2MemoryIcon">📖</span><span class="rm2MemoryLabel">${stage}　${escapeHtml(label)}</span><span class="rm2MemoryKind">${kind}</span><span class="rm2MemoryArrow">▶</span>`;
    button.onclick=()=>{
     const done=()=>Screens.show('rm2Memories');
     if(eventKey)playImages(eventKey,done,stage);else playText(stage,lines,done,part==='after');
    };
    group.appendChild(button);
   }
  }
  if(group.childElementCount>1){list.querySelector('#rm2MemoriesEmpty')?.remove();list.appendChild(group);}
 }
}
function replayMenu(){RM2Memories.render();Screens.show('rm2Memories');}

let currentSpecial={stage:'',triggered:false};
const native={};
function registerBaseIntegration(){
 approvedQuestionsLoaded=injectQuestions();
 const originalApply=Save.apply.bind(Save);
 Save.apply=function(saved){
  const applied=originalApply(saved);
  if(applied&&recoverClearedRewards())Save.write();
  return applied;
 };
 const originalEnemyCount=Object.keys(MONSTER_DB).length;
 const originalCompanionCount=COMPANION_DEX_V208.length*3;
 // Companion added to the shared party and native monster / evolution / dex screens.
 Companions.all.ice={id:'ice',icon:'❄️',name:'こおりの シロクマ',attribute:'❄️ こおり'};
 COMPANION_DEX_V208.push({id:'ice',name:'こおりの シロクマ',color:'#78bfed'});
 RM2_EVOLUTION_ITEM_IMAGES.ice=[ITEM.sacred,ITEM.ancient];
 if(!CompanionNicknameV392.ids.includes('ice'))CompanionNicknameV392.ids.push('ice');
 // Append new dex numbers without renumbering any of the existing monsters.
 const origCompanionDetail=MonsterDex.openCompanionDetail.bind(MonsterDex);
 MonsterDex.openCompanionDetail=function(monster,stage){
  if(monster.id!=='ice')return origCompanionDetail(monster,stage);
  const descriptions=['きおくを なくしていた、こおりの シロクマ。なかまと ぼうけんを つづける。','せいこうの ひょうしょうで、ねむっていた ちからを とりもどした すがた。','こだいの ひょうしょうで しんかした、たいせつな ともだちを まもる しゅごじゅう。'];
  this.showDetail({no:originalCompanionCount+originalEnemyCount+stage,name:monster.name+' 第'+stage+'進化',attr:this.attrLabel('ice'),color:monster.color,imageSrc:rm2CompanionImage('ice',stage),type:'なかまモンスター',area:stage===1?MAPS[9].name:'進化で すがたが変わる',desc:descriptions[stage-1]});
 };
 const origEnemyDetail=MonsterDex.openEnemyDetail.bind(MonsterDex);
 MonsterDex.openEnemyDetail=function(monster){
  const result=origEnemyDetail(monster),index=Object.keys(MONSTER_DB).indexOf(monster.id);
  if(index<originalEnemyCount)$id('dexDetailNo').textContent='No.'+String(originalCompanionCount+index+1).padStart(3,'0');
  return result;
 };
 const origComp=rm2CompanionImage;
 rm2CompanionImage=function(id,stage){
  const monster=Companions.info(id).id;
  if(monster==='ice')return iceImages[Math.max(0,Math.min(2,(stage||1)-1))];
  return origComp(id,stage);
 };
 const origEvolutionName=Evolution.itemName.bind(Evolution);
 Evolution.itemName=function(id){if(id==='ice')return (this.stage('ice')===2?'こだいの ひょうしょう':'せいこうの ひょうしょう');return origEvolutionName(id);};
 const origMonsterAttr=ElementSystem.monsterAttr.bind(ElementSystem);
 ElementSystem.monsterAttr=function(key){if(key==='ice')return 'ice';return origMonsterAttr(key);};
 const origMapAttr=ElementSystem.mapAttr.bind(ElementSystem);
 ElementSystem.mapAttr=function(stage){return isNew(stage)?STAGE[stage].attr:origMapAttr(stage);};
 const origMultiplier=ElementSystem.multiplierFor.bind(ElementSystem);
 ElementSystem.multiplierFor=function(a,d){
  if(Array.isArray(a)){const mult=a.map(x=>this.multiplierFor(x,d));return mult.includes(1.25)?1.25:mult.includes(1)?1:0.75;}
  if(Array.isArray(d)){const mult=d.map(x=>this.multiplierFor(a,x));return mult.includes(1.25)?1.25:mult.includes(1)?1:0.75;}
  if(a==='ice'&&d==='ghost')return 1.25;
  if(a==='ghost'&&d==='ice')return 0.75;
  return origMultiplier(a,d);
 };
 const origEnemy=CombatBalance.enemy.bind(CombatBalance);
 CombatBalance.enemy=function(id,level){if(!isNew(id))return origEnemy(id,level);const p=this.player(level),boss=STAGE[id].boss;return {maxHP:p.attack*(boss?20:12.5),attack:p.attack,boss};};
 const origIsBoss=StageRules.isBoss.bind(StageRules);
 StageRules.isBoss=function(id){return isNew(id)?STAGE[id].boss:origIsBoss(id);};
 const origReward=ExpSystem.reward.bind(ExpSystem);
 ExpSystem.reward=function(stage){return isNew(stage)?STAGE[stage].exp:origReward(stage);};
 const origClear=Progression.clearStage.bind(Progression);
 Progression.clearStage=function(id){
  if(!isNew(id))return origClear(id);
  const p=GameState.progress;p.clearedStages ||= [];p.unlockedStages ||= [];
  if(!p.clearedStages.includes(id))p.clearedStages.push(id);
  const next=ORDER[ORDER.indexOf(id)+1];if(next&&!p.unlockedStages.includes(next))p.unlockedStages.push(next);
  claimStageRewards(id);
  MonsterDex.discoverByStage(id);Save.write();
 };
 const origEnemyId=MonsterDex.enemyId.bind(MonsterDex);
 MonsterDex.enemyId=function(stage){return isNew(stage)?'rm2new_'+stage.replace('-','_'):origEnemyId(stage);};
 const origEnemyAttr=MonsterDex.enemyAttr.bind(MonsterDex);
 MonsterDex.enemyAttr=function(m){if(m?.id?.startsWith('rm2new_'))return m.attr;return origEnemyAttr(m);};
 const origAttrLabel=MonsterDex.attrLabel.bind(MonsterDex);
 MonsterDex.attrLabel=function(id){if(Array.isArray(id))return id.map(x=>this.attrLabel(x)).join(' ＋ ');return id==='ice'?'❄️ 氷':id==='ghost'?'👻 ゴースト':origAttrLabel(id);};
 for(const def of Object.values(STAGE)){
  MONSTER_DB[MonsterDex.enemyId(def.id)]={id:MonsterDex.enemyId(def.id),name:def.enemy,area:MAPS[Number(def.id.split('-')[0])].name,color:'#82bfca',boss:def.boss,attr:def.attr,restoredImage:def.image,controlledImage:def.image};
 }
 const origBg=rm2StageBackground;
 rm2StageBackground=function(stage){return isNew(stage)?bgFor(stage):origBg(stage);};
 const origEnemyImage=rm2EnemyImage;
 rm2EnemyImage=function(stage){return isNew(stage)?imageFor(stage):origEnemyImage(stage);};
 const origEnemyMarker=EnemyAttributeMarker.attr.bind(EnemyAttributeMarker);
 EnemyAttributeMarker.attr=function(stage){return isNew(stage)?(Array.isArray(STAGE[stage].attr)?'ghost':STAGE[stage].attr):origEnemyMarker(stage);};
 const origBossColor=BossColorV199.isBoss.bind(BossColorV199);
 BossColorV199.isBoss=function(stage){return isNew(stage)?STAGE[stage].boss:origBossColor(stage);};
 // 新章では各問題の開始ごとに45秒/30秒の目盛りを表示する。
 // 既存Battle.loadQuestion()がBattleTimer.reset()を呼び、目盛りを初期化するため
 // 戦闘開始時だけの書き換えでは2問目以降に10秒表示へ戻ってしまう。
 const origUpdateMarks=BattleTimer.updateMarks.bind(BattleTimer);
 BattleTimer.updateMarks=function(){
  if(!isNew())return origUpdateMarks();
  const marks=document.querySelector('#battle .timerMarks');
  if(!marks)return;
  marks.replaceChildren();
  const times=STAGE[GameState.currentStage].boss
    ?['5秒 ヒント①','10秒 ヒント②','25秒 こたえ','30秒 ⚔️']
    :['5秒 ヒント①','10秒 ヒント②','35秒 こたえ','45秒 ⚔️'];
  for(const value of times){const span=document.createElement('span');span.textContent=value;marks.appendChild(span);}
 };
 // Other modules also consult BattleTimer.rules(). Keep the public rules
 // consistent with the 45/30-second timer used by the new chapter.
 // MAP1-8 keep their original rules unchanged.
 const origTimerRules=BattleTimer.rules.bind(BattleTimer);
 BattleTimer.rules=function(){
  if(!isNew())return origTimerRules();
  const boss=STAGE[GameState.currentStage].boss,limit=boss?30:45;
  return {limit,hint1:5,hint2:10,answer:boss?25:35,damageFullUntil:limit/3,damageMediumUntil:limit*2/3};
 };
 // The original timer tick reads rules(); no separate new-chapter clock is needed.
 const origTimerRender=BattleTimer.render.bind(BattleTimer);
 BattleTimer.render=function(){
  if(!isNew())return origTimerRender();
  const b=GameState.battle,limit=STAGE[GameState.currentStage].boss?30:45,e=b.elapsed;
  $id('timerBar').style.width=Math.max(0,100-e/limit*100)+'%';
  const q=b.queue[b.qIndex];if(!q)return;
  const answer=String(q[1]).toUpperCase();
  $id('hintBox').textContent=e>=limit-(STAGE[GameState.currentStage].boss?5:10)?'💡 '+answer:e>=10?'💡 '+answer.slice(0,Math.max(2,Math.floor(answer.length/2)))+'…':e>=5?'💡 '+answer[0]+'…':' ';
 };
 const origLongQuestionLoader=Battle.loadQuestion.bind(Battle);
 Battle.loadQuestion=function(){
  const result=origLongQuestionLoader();
  document.getElementById('battle')?.classList.toggle('rm2nc-long-question',isNew());
  updateKeyboardLayout();
  return result;
 };
 const origBattleStart=Battle.start.bind(Battle);
 Battle.start=function(){
  if(isNew()){currentSpecial={stage:GameState.currentStage,triggered:false};}
  clearSpecialTimer();specialDeadline=0;
  const val=origBattleStart();
  // MAP9〜12だけ専用の敵サイズを適用。旧MAPの配置は変更しない。
  const battleElement=$id('battle');
  battleElement?.classList.toggle('rm2nc-boss',isNew() && STAGE[GameState.currentStage].boss);
  battleElement?.classList.toggle('rm2nc-boss-huge',isNew() && ['12-6','12-7'].includes(GameState.currentStage));
  if(isNew()){
   BattleTimer.updateMarks();
   const info=$id('battleInfo');if(info&&!approvedQuestionsLoaded){info.textContent='※ テスト用の仮問題です（正式120問の登録に不備があります）';}
  }
  return val;
 };
 const origStats=EvolutionStats.stats.bind(EvolutionStats);
 EvolutionStats.stats=function(id,level){
  const stats=origStats(id,level);
  if(GameState.currentStage==='12-7'&&currentSpecial.unlocked&&$id('battle').classList.contains('active'))stats.attack=Math.round(stats.attack*1.25);
  return stats;
 };
 const origRenderHP=Battle.renderHP.bind(Battle);
 Battle.renderHP=function(){
  const b=GameState.battle;
  if(GameState.currentStage==='12-7'&&!currentSpecial.triggered&&b.enemyHP<=b.maxEnemyHP/2)b.enemyHP=b.maxEnemyHP/2;
  return origRenderHP();
 };
 const origCorrect=Battle.correct.bind(Battle);
 Battle.correct=function(){
  if(!isNew())return origCorrect();
  const b=GameState.battle;if(b.questionLocked)return;
  // Damage, attacks, hit reactions and damage numbers all use the native pipeline.
  const result=origCorrect();
  if(GameState.currentStage==='12-7'&&!currentSpecial.triggered&&b.enemyHP<=b.maxEnemyHP/2){
   currentSpecial.triggered=true;Battle.scheduleNext(450,beginSeal);
  }
  return result;
 };
 const origWin=Battle.win.bind(Battle);
 Battle.win=function(){
  if(!isNew())return origWin();
  if(GameState.currentStage==='12-7'&&!currentSpecial.unlocked)return;
  $id('typingInput')?.blur();
  origWin();
 };
 const origStageReturn=StageReturn.show.bind(StageReturn);
 StageReturn.show=function(stage){if(isNew(stage||GameState.currentStage)){openStages(Number((stage||GameState.currentStage).split('-')[0]));return;}return origStageReturn(stage);};
}
function beginSeal(){
 Battle.cancelPendingNext();BattleTimer.stop();GameState.battle.questionLocked=true;
 playImages('map12_7_seal',()=>{setSeen('12-7:seal');startKizuna();});
}
let specialTimer=null,specialRemaining=20,specialDeadline=0;
function clearSpecialTimer(){if(specialTimer){clearInterval(specialTimer);specialTimer=null;}}
function refreshSpecialTimer(){
 if(!specialDeadline || !$id('rm2nc-kizuna').classList.contains('active'))return;
 specialRemaining=Math.max(0,(specialDeadline-performance.now())/1000);
 $id('rm2nc-kizuna-time').textContent=String(Math.ceil(specialRemaining));
 if(specialRemaining<=0){clearSpecialTimer();specialFail();}
}
function startKizuna(){
 specialRemaining=20;$id('rm2nc-kizuna-status').textContent='20びょう いないに「きずな」を にゅうりょく！';
 $id('rm2nc-kizuna-typed').value='';$id('rm2nc-kizuna-time').textContent='20';Screens.show('rm2nc-kizuna');
 clearSpecialTimer();specialDeadline=performance.now()+20000;
 specialTimer=setInterval(refreshSpecialTimer,100);
 setTimeout(()=>$id('rm2nc-kizuna-typed')?.focus(),80);
}
// バックグラウンド復帰時にも残り時間を実経過時間に合わせる。
document.addEventListener('visibilitychange',refreshSpecialTimer);
function specialInput(){
 if(!$id('rm2nc-kizuna').classList.contains('active'))return;
 if(performance.now()>=specialDeadline){specialFail();return;}
 const input=$id('rm2nc-kizuna-typed'); const clean=input.value.normalize('NFKC').replace(/\s+/g,'').toUpperCase();
 if(clean==='KIZUNA'||clean==='きずな'){
  clearSpecialTimer();specialDeadline=0;currentSpecial.unlocked=true;
  const b=GameState.battle;b.allyHP=b.maxAllyHP;
  Screens.show('battle');b.questionLocked=false;Battle.next();Battle.renderHP();
  $id('battleInfo').textContent='きずなの ちから！ HPかいふく・こうげきアップ！';return;
 }
 if(clean.length>=6 && clean!=='KIZUNA'&&clean!=='きずな'){
  $id('rm2nc-kizuna-status').textContent='ちがう もじです。もういちど！';
  input.select();
 }
}
function specialFail(){
 if(!$id('rm2nc-kizuna').classList.contains('active'))return;
 clearSpecialTimer();specialDeadline=0;Battle.cancelPendingNext();BattleTimer.stop();GameState.battle.questionLocked=true;
 // KIZUNA battle failure is intentionally a stage defeat. Previously earned items remain.
 GameState.battle.allyHP=0;
 alert('きずなが とどかなかった……。もういちど ちょうせんしよう！');
 StageReturn.show('12-7');
}
function createScreens(){
 document.body.insertAdjacentHTML('beforeend',`
 <section class="screen center rm2StageView" id="rm2nc-stages" aria-label="ステージ選択">
  <div class="card rm2StageCard">
   <div class="rm2StageHeader"><button id="rm2nc-stages-back" class="rm2StageBack" type="button" aria-label="ぼうけんにもどる">←</button>
    <div class="rm2StageHeaderTitle"><div class="rm2StageMapNumber" id="rm2nc-map-number"></div><div class="rm2StageMapTitle" id="rm2nc-map-title"></div><div class="rm2StageHeaderDescription">ステージを えらぼう</div></div><div class="rm2StageIcon" id="rm2nc-map-icon"></div>
   </div><div class="rm2StageList" id="rm2nc-stage-grid"></div><div class="rm2StageFootnote">ステージを えらんで すすもう</div>
  </div>
 </section>
 <section class="screen center" id="rm2nc-kizuna" aria-label="きずなのタイピング">
  <div class="card rm2nc-kizuna-panel"><img src="${ITEM.bond}" alt="きずなの けっしょう"><h2>きずなを つなごう</h2>
   <p>「きずな」を いれて なかまを たすけよう！</p><div class="rm2nc-big">きずな</div><p>のこり <strong id="rm2nc-kizuna-time">20</strong>びょう</p>
   <input id="rm2nc-kizuna-typed" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="KIZUNA" aria-label="きずな を にゅうりょく"><div id="rm2nc-kizuna-status" role="status"></div>
  </div>
 </section>`);
 const art=document.createElement('div');art.id='rm2nc-cinematic-art';art.hidden=true;
 art.innerHTML='<img id="rm2nc-event-image" alt="ものがたりの え">';$id('eventWorld').prepend(art);
 const skip=document.createElement('button');skip.type='button';skip.id='rm2nc-event-skip';skip.className='stop';skip.textContent='スキップ';skip.hidden=true;skip.onclick=finishSlide;$id('eventWorld').appendChild(skip);
 const colors={9:['#c9e8ff','#9eddf3'],10:['#fff1ae','#ffe18a'],11:['#e8dccb','#b99873'],12:['#d9d0ff','#a4bce6']};
 const mapList=$id('rm2AdventureListV385');
 for(const no of [9,10,11,12]){
  const m=MAPS[no],button=document.createElement('button');button.id='map'+no+'Btn';button.className='mapCard rm2AdventureMapBtnV385';button.type='button';button.style.display='none';
  button.innerHTML=`<div class="mapLine" style="background:linear-gradient(135deg,${colors[no][0]} 0%,${colors[no][1]} 100%)"><div class="mapIconWrap">${m.icon}</div><div class="mapMeta"><div class="mapNo">MAP ${no}</div><div class="mapName">${m.name}</div><div class="mapDesc">${no===12?7:3}ステージ</div></div><div class="mapArrow">›</div></div>`;
  button.onclick=()=>openStages(no);mapList.appendChild(button);
 }
 $id('rm2nc-stages-back').onclick=openMaps;
 $id('rm2nc-kizuna-typed').addEventListener('input',specialInput);
 $id('preBattleBack').addEventListener('click',e=>{if(!isNew())return;e.preventDefault();e.stopImmediatePropagation();openStages(Number(GameState.currentStage.split('-')[0]));},true);
 $id('resultNext').addEventListener('click',e=>{
  if(!isNew())return;e.preventDefault();e.stopImmediatePropagation();
  if(LevelMilestone.runIfPending())return;
  const stage=GameState.currentStage,first=!hasSeen(stage+':after');
  async function finish(){
   if(GameState.currentStage!==stage)return;
   claimStageRewards(stage);
   const reward={
    '9-1':['memory','きおくの けっしょう'],
    '10-3':['sacred','だい2けいたいへの しんかアイテム'],
    '11-3':['ancient','だい3けいたいへの しんかアイテム'],
    '12-7':['bond','きずなの けっしょう']
   }[stage];
   if(first&&reward){
    EventScene.reset();Screens.show('eventScene');
    EventScene.setBackground('grass');
    $id('eventWorld').style.backgroundImage='url("'+bgFor(stage)+'")';
    EventScene.showHero();
    rm2Image($id('eventPartnerSprite'),iceImages[Math.max(0,Evolution.stage('ice')-1)],'シロクマ','event');
    document.querySelector('#eventPartner .eventLabel').textContent='シロクマ';
    $id('eventPartner').classList.add('show');
    await EventScene.showRewardPopup('✨ アイテムを てにいれた！',ITEM[reward[0]],reward[1]);
   }
   if(GameState.currentStage!==stage)return;
   setSeen(stage+':after');
   openStages(Number(stage.split('-')[0]));
  }
  if(!first){finish();return;}
  if(stage==='11-3'){playImages('map11_3',finish);return;}
  if(stage==='12-7'){playImages('map12_7_end',finish);return;}
  const lines=AFTER[stage]||[];
  if(lines.length){playText(stage,lines,finish,true);return;}
  finish();
 },true);
 const originalShow=Screens.show.bind(Screens);
 Screens.show=function(screen){
  if(screen!=='rm2nc-kizuna'){
   $id('rm2nc-kizuna-typed').blur();
   if(specialDeadline){clearSpecialTimer();specialDeadline=0;}
  }
  if(screen!=='eventScene'){
   $id('eventScene').classList.remove('rm2nc-story','rm2nc-blackout','rm2nc-flash','rm2nc-glow');
   art.hidden=true;skip.hidden=true;document.querySelector('#eventPartner .eventLabel').textContent='相棒';
   if(scene){scene=null;eventTransitionToken++;}
  }
  const result=originalShow(screen);
  updateKeyboardLayout();
  if(screen==='map')updateNewButton();
  if(screen==='rm2Memories')extendOriginalMemories();
  if(screen==='rm2Items')updateItemPanel();
  $id('preBattle').classList.toggle('rm2nc-party-five',Companions.available().length>4);
  return result;
 };
 updateNewButton();
}
try{registerBaseIntegration();createScreens();window.RM2NewChapter={openMaps,openStages,replayMenu,updateKeyboardLayout,stageDefs:STAGE,approvedQuestionsLoaded,previewMode:QA_PREVIEW};}
catch(e){console.error('[RM2 New Chapter] integration error',e);}
})();



