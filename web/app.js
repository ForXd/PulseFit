'use strict';
const APP_VERSION="1.4.0";
const $=id=>document.getElementById(id);
const paths={
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 theme:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>',
 overview:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 plan:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
 library:'<path d="m3 15 6-6m6 6 6-6M6 6l12 12M3 11l8-8m2 18 8-8"/>',
 history:'<path d="M3 19h18M6 15v-4m6 4V5m6 10V8"/>',
 arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',chev:'<path d="m9 5 7 7-7 7"/>',play:'<path d="M6 4.8a1 1 0 0 1 1.5-.8l12 7.2a1 1 0 0 1 0 1.6l-12 7.2A1 1 0 0 1 6 19z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',level:'<path d="M5 19v-4m7 4v-8m7 8V5" stroke-width="3"/>',spark:'<path d="m12 2 2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3zM20 2v4m-2-2h4"/>',bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',leaf:'<path d="M20 4C5 2 2 10 6 16c6 8 15-1 14-12ZM4 21 16 9"/>',flag:'<path d="M5 21V4c5-4 9 4 14 0v9c-5 4-9-4-14 0"/>'
};
function icon(key){return '<svg class="'+key+'" viewBox="0 0 24 24" aria-hidden="true">'+paths[key]+'</svg>'}
const moves=[
 {name:'徒手深蹲',area:'下肢力量',muscle:'臀腿',pic:'squat',tip:'双脚约与肩同宽，臀部向后下方坐。膝盖朝脚尖方向移动，整个脚掌踩稳地面，再站直。',easy:'减小下蹲幅度，或轻扶墙面保持平衡。'},
 {name:'跪姿俯卧撑',area:'上肢推力',muscle:'胸肩',pic:'push',tip:'双手略宽于肩，膝盖着地。从膝盖到肩膀保持一条直线，屈肘缓慢降低胸口，再推起。',easy:'改为站姿推墙，靠近墙面可以降低负荷。'},
 {name:'仰卧臀桥',area:'后侧力量',muscle:'臀部',pic:'bridge',tip:'仰卧屈膝，双脚踩地。呼气时收紧臀部，抬髋至肩、髋、膝大致成一直线，然后缓慢落下。',easy:'缩小抬髋幅度，保持腰背舒适。'},
 {name:'平板支撑',area:'核心稳定',muscle:'腹部',pic:'plank',tip:'双肘位于肩膀正下方，前臂撑地。收紧腹部，保持头、躯干和腿对齐，持续自然呼吸。',easy:'膝盖着地，每次保持 10 秒。'},
 {name:'站姿提踵',area:'踝部力量',muscle:'小腿',pic:'calf',tip:'双脚与髋同宽。以前脚掌平稳推地，缓慢提起脚跟，短暂停稳，再有控制地落下。踝部保持朝前。',easy:'手轻扶墙面，减小提起高度。'},
 {name:'俯卧 W 抬臂',area:'肩胛控制',muscle:'上背',pic:'pronew',tip:'俯卧，额头轻贴地面，必要时垫薄毛巾。双臂弯成 W 形，肩膀远离耳朵，轻收肩胛，把手肘和手抬离地面少许，再放回。',easy:'双手留在地面，只做轻柔的肩胛后收。'}
];
const phases=['熟悉动作','延长练习','稳定发力','巩固节奏'];
const titles=['全身力量基础','核心与稳定','臀腿与全身'];
const orders=[[0,1,2,5,3],[0,1,5,2,4],[0,1,5,4,3]];
const doses=[[20,16,20,10,20,16],[24,20,24,12,24,20],[28,24,28,15,28,24],[28,24,28,15,28,24]];
const navItems={overview:'训练总览',plan:'训练计划',library:'动作库',history:'训练记录'};
const subtitles={overview:'你的徒手训练计划与每日进度',plan:'四周渐进安排，每次力量训练之间至少休息一天',library:'查看动作要领，找到适合自己的难度',history:'查看已完成的训练与累计时长'};
const weekdays=['日','一','二','三','四','五','六'];
function iso(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function date(key){return new Date(key+'T12:00:00')}
const today=iso(new Date());
function offset(key,n){let d=date(key);d.setDate(d.getDate()+n);return iso(d)}
function dayDiff(a,b){return Math.round((date(a)-date(b))/86400000)}
function read(key,fallback){try{return JSON.parse(localStorage.getItem('pulsefit.'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('pulsefit.'+key,JSON.stringify(value));return true}catch{toast('浏览器未允许保存，本次进度仅在当前页面保留');return false}}
const start=read('start',today);save('start',start);
const logs=read('logs',[]);let session=read('session',null);
const age=Math.max(0,dayDiff(today,start)),currentWeek=Math.min(3,Math.floor(age/7));
let week=currentWeek, selected=Math.min(27,age), page='overview',filter='全部',askKind=0,interval,toastTimer;
const dialog=$('dialog');let modal='';
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2700)}
function sets(){return 2}
function dose(m,w){return doses[w][m]+' 秒'}
function duration(day){return Math.round(stepsFor(day).reduce((sum,step)=>sum+step.seconds,0)/60)}
function workout(day){return [0,2,4].indexOf(day%7)}
function suggested(){for(let i=Math.min(age,28);i<28;i++){if(workout(i)>=0&&!logs.some(l=>l.day===i))return i}return null}
function btn(action,label,kind='btn',extra=''){return '<button class="'+kind+'" data-action="'+action+'" '+extra+'>'+label+'</button>'}
function stats(){let minutes=Math.round(logs.reduce((sum,l)=>sum+l.seconds,0)/60);return '<div class="numbers">'+[[logs.length,'完成训练 / 次'],[minutes,'训练时长 / 分'],[new Set(logs.map(l=>l.date)).size,'训练天数 / 天']].map(([v,t])=>'<div><b>'+v+'</b><small>'+t+'</small></div>').join('')+'</div>'}
function moveTile(m,w,library=false) {
 const x=moves[m];
 return btn('detail','<span class="tile-art"><img src="assets/motion/'+x.pic+'.webp" alt=""><span class="tile-play">'+icon('play')+'</span></span>'+
    '<span class="tile-body"><b>'+x.name+'</b><small>'+(library?x.area+' · '+x.muscle:sets(w)+' 组 × '+dose(m,w))+'</small></span>',
    'move-tile'+(library?' lib':''),'data-m="'+m+'" data-w="'+w+'" aria-label="查看'+x.name+'动作演示"');
}
function dashboard() {
 const next=session?session.day:suggested(), day=next??25, w=Math.floor(day/7), k=workout(day);
 const heading=next===null?'本期训练回顾':titles[k];
 const upcoming=!session && next!==null && day>age;
 const action=next===null?btn('history','查看训练记录 '+icon('arrow')):btn(upcoming?'preview':'start',icon(upcoming?'list':'play')+(session?'继续训练':upcoming?'预览下次训练':'开始训练'),'btn primary','data-day="'+day+'"');
 const hero='<article class="hero"><div class="hero-meta"><span class="live-dot"></span>第 '+(w+1)+' 周 · '+(upcoming?offset(start,day).slice(5)+' 下次训练':phases[w])+'</div>'+
   '<div class="hero-body"><h2>'+heading+'</h2><div class="hero-facts"><span>'+icon('clock')+duration(day)+' 分钟</span><span>'+icon('list')+orders[k].length+' 个动作</span></div>'+action+'</div></article>';
 const gallery='<section class="exercise-block"><div class="sectiontitle"><h2>本次动作</h2>'+btn('library','全部动作 '+icon('arrow'),'textbtn')+'</div><div class="tile-grid">'+
   orders[k].map(m=>moveTile(m,w)).join('')+'</div></section>';
 const data='<section class="panel"><div class="sectiontitle"><h2>训练数据</h2>'+btn('history','记录 '+icon('chev'),'textbtn')+'</div>'+stats()+'</section>';
 return '<div class="dashboard"><div class="home-lead">'+hero+'</div><div class="home-moves">'+gallery+'</div><div class="home-week">'+weekCard()+'</div>'+
   '<div class="home-outlook">'+outcomeCard()+'</div><div class="home-data">'+data+'</div>'+
   '<button class="assist-entry" data-action="ai">'+icon('spark')+'小布问屏训练卡'+icon('chev')+'</button></div>';
}
function weekCard(){
 let base=currentWeek*7,days=Array.from({length:7},(_,i)=>{let idx=base+i,d=date(offset(start,idx)),n=workout(idx);return btn('day','<span>周'+weekdays[d.getDay()]+'</span><strong>'+String(d.getDate()).padStart(2,'0')+'</strong><i></i>','day '+(n>=0?'work ':'')+(selected===idx?'selected':''),'data-day="'+idx+'" aria-label="'+offset(start,idx)+' '+(n<0?'恢复日':titles[n])+'" aria-pressed="'+(idx===selected)+'"')}).join('');
 let k=workout(selected);return '<section class="panel"><div class="weekhead"><h2>本周安排</h2>'+btn('plan','查看计划 '+icon('chev'),'textbtn')+'</div><div class="days">'+days+'</div><div class="weekfoot">'+icon(k<0?'leaf':'library')+'<b>'+(k<0?'主动恢复':titles[k])+'</b><span>'+(k<0?'轻松散步':'第 '+(k+1)+' 次训练')+'</span></div></section>'
}
function planView(){
 return '<div class="tabs">'+phases.map((p,i)=>btn('week','第 '+(i+1)+' 周','chip '+(i===week?'chosen':''),'data-w="'+i+'"')).join('')+'</div><div class="grid"><section class="panel"><div class="sectiontitle"><h2>第 '+(week+1)+' 周 · '+phases[week]+'</h2><span class="tag">每周 3 练</span></div><p class="intro">'+['先熟悉动作。选能平稳呼吸、完成时还能再做几次的幅度。','每组延长 2–4 秒。若上一周仍吃力，可从计划中重复上一周的训练。','保持两组，每组再延长 3–4 秒。动作开始变形时可提前休息。','维持第 3 周的时长，用相同节奏练得更稳，观察自己是否更从容。'][week]+'</p><div class="planrows">'+Array.from({length:7},(_,i)=>{let day=week*7+i,k=workout(day),d=date(offset(start,day));return '<div class="planrow"><span class="planday '+(k<0?'rest':'')+'">'+(d.getMonth()+1)+'/'+d.getDate()+'</span><div><b>'+(k<0?'恢复日':titles[k])+'</b><small>'+(k<0?'休息或轻松步行 10–20 分钟':sets(week)+' 组 / 动作 · '+duration(day)+' 分钟')+'</small></div>'+(k<0?icon('leaf'):btn('preview','查看 '+icon('chev'),'textbtn','data-day="'+day+'"'))+'</div>'}).join('')+'</div></section><div class="stack"><section class="panel"><h2>每次怎么练</h2><div class="note">热身 6 分钟 → 主练 5 个动作 → 放松 3 分钟</div><p class="intro">每个动作两组，组间与动作间休息 60 秒。倒计时结束会自动换段，需要多休息时点暂停。出现锐痛、头晕或明显不适就停下。</p>'+btn('evidence','查看计划依据 '+icon('chev'),'textbtn')+'</section><section class="panel"><h2>本周动作剂量</h2><div class="planrows">'+moves.map((m,i)=>'<div class="row"><span>'+m.name+'</span><span class="dose">'+sets(week)+' 组 × '+dose(i,week)+'</span></div>').join('')+'</div></section></div></div>'
}
function libraryView() {
 const groups={'全部':moves.map((_,i)=>i),'下肢':[0,2,4],'胸肩':[1],'上背':[5],'核心':[3]};
 return '<div class="tabs">'+Object.keys(groups).map(f=>btn('filter',f,'chip '+(filter===f?'chosen':''),'data-f="'+f+'"')).join('')+
 '</div><div class="library">'+groups[filter].map(m=>moveTile(m,currentWeek,true)).join('')+'</div>';
}
function historyView(){return '<div class="panel"><h2>累计训练</h2>'+stats()+'</div><section class="panel" style="margin-top:18px"><h2>训练明细</h2>'+(logs.length?'<div class="feed">'+logs.slice().reverse().map(l=>'<div class="logrow">'+icon('check')+'<div><b>'+titles[workout(l.day)]+'</b><small>'+l.date+' · 第 '+(1+Math.floor(l.day/7))+' 周</small></div><span class="dose">'+clock(l.seconds)+'</span></div>').join('')+'</div>':'<div class="empty">'+icon('history')+'<h3>还没有训练记录</h3><p>完成首次训练后，这里会显示你的进度。</p>'+btn('overview','去训练总览')+'</div>')+'</section>'}
function render(){
 $('nav').innerHTML=Object.entries(navItems).map(([k,v])=>btn(k,icon(k)+'<span class="navtxt">'+v+'</span>',k===page?'active':'','aria-label="'+v+'" '+(k===page?'aria-current="page"':''))).join('');
 const dateText=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
 $('heading').innerHTML='<div><div class="page-meta"><span class="brand-mini">PulseFit</span><span>'+dateText+'</span></div><h1>'+(page==='overview'?'今日训练':navItems[page])+'</h1></div>'+
    btn('preferences',icon('theme'),'appearance','aria-label="外观与版本" title="外观与版本"');
 $('content').innerHTML=({overview:dashboard,plan:planView,library:libraryView,history:historyView})[page]();
 observeOutcome();
}
function show(type,title,body){
 stopVoice();detachPlayer(); clearInterval(interval); clearInterval(preparationTimer);
 const training=['prepare','session','discard'].includes(type);
 if(dialog.classList.contains('focus-screen')&&!training)immersive(false);
 dialog.classList.toggle('focus-screen',training);dialog.dataset.view=type;
 modal=type;$('dialogbody').innerHTML='<div class="modalhead"><h2>'+title+'</h2>'+btn('close',icon('close'),'close','aria-label="关闭"')+'</div>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function closeDialog(){stopVoice();detachPlayer();clearInterval(preparationTimer);if(dialog.classList.contains('focus-screen')){immersive(false);dialog.classList.remove('focus-screen')}if(modal==='session'&&session)pauseSession();dialog.close();modal='';clearInterval(interval);render()}
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
function detail(m,w) {
 const x=moves[m];
 show('detail',x.name,motionWindow(x.pic,x.name,true)+'<div class="detail-summary"><b>'+x.area+' · '+x.muscle+'</b><span>'+sets(w)+' 组 × '+dose(m,w)+'</span></div>'+
   '<h3 class="subhead">动作要领</h3><p class="modaltext">'+x.tip+'</p><h3 class="subhead">简化动作</h3><p class="intro">'+x.easy+'</p>');
 attachPlayer(x.pic,m,false,m===3?.8:1);
}
function preview(day){
 let w=Math.floor(day/7),k=workout(day);show('preview',titles[k],'<p class="intro">'+offset(start,day)+' · 第 '+(w+1)+' 周 · '+duration(day)+' 分钟</p><div class="planrows">'+orders[k].map(m=>'<div class="planrow"><div>'+moves[m].name+'</div><span class="dose">'+sets(w)+' 组 × '+dose(m,w)+'</span></div>').join('')+'</div><div class="actions">'+btn('start',session?'继续进行中的训练':'开始训练','btn','data-day="'+day+'"')+'</div>')
}
const questions=['动作要领','调整强度','训练恢复'];
function ai(){
 let day=session?session.day:(suggested()??25),w=Math.floor(day/7),k=workout(day);
 let summary='第 '+(w+1)+' 周「'+titles[k]+'」，每个动作 '+sets(w)+' 组：'+orders[k].map(m=>moves[m].name+' '+dose(m,w)).join('、')+'。组间休息 60 秒。';
 let question=['请告诉我每个动作最重要的一个发力要点。','今天感觉有些累，怎样减少训练量，同时保持动作质量？','练完这次训练后，明天可以怎样安排轻松的恢复活动？'][askKind];
 show('ai','小布问屏训练卡','<div class="coachbrand"><span class="oppo">oppo</span> ｜ ColorOS AI 一键问屏</div><div class="note">'+summary+'</div><p class="modaltext">在支持「一键问屏」的 OPPO 手机上，保持此卡片可见并唤起小布，选择问屏后提问。也可以将下方问题复制到小布助手。</p><div class="tabs asktabs">'+questions.map((q,i)=>btn('askKind',q,'chip '+(i===askKind?'chosen':''),'data-i="'+i+'"')).join('')+'</div><textarea id="question" aria-label="给小布的训练问题"></textarea><div class="actions">'+btn('copy','复制训练问题')+(navigator.share?btn('share','系统分享','btn secondary'):'')+'</div><p class="mini">由你在系统中唤起小布，支持情况取决于机型和系统版本。<a class="source" href="https://www.oppo.com/cn/smartphones/series-find/find-x8s/" target="_blank" rel="noopener">OPPO 功能说明 ↗</a></p>');
 $('question').className='prompt';$('question').value='我的训练：'+summary+question
}
async function sendQuestion(action){
 let q=$('question');if(!q.value.trim()){q.focus();return}
 if(action==='share'){try{await navigator.share({title:'脉练 · 训练问题',text:q.value})}catch(e){if(e.name!=='AbortError')toast('当前环境无法分享，请复制问题')}return}
 try{await navigator.clipboard.writeText(q.value);toast('训练问题已复制')}catch{q.select();try{if(!document.execCommand('copy'))throw Error();toast('训练问题已复制')}catch{toast('问题已选中，请使用系统复制')}}
}
function clock(seconds){let n=Math.max(0,Math.floor(seconds));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function stepsFor(day) {
 const w=Math.floor(day/7);
 const steps=[
  {name:'踏步热身',clip:'march',seconds:240,hint:'左右交替踏步，双臂自然摆动，从小步开始，逐渐加快到身体微暖。'},
  {name:'交替点脚跟',clip:'heeldig',seconds:120,hint:'左右交替把脚跟轻点在身前，脚尖上翘，支撑腿微屈，保持舒适节奏。'}
 ];
 for(const m of orders[workout(day)]){
  for(let set=1;set<=sets(w);set++){
   steps.push({name:moves[m].name,m,set,seconds:doses[w][m],hint:moves[m].tip});
   steps.push({name:'组间休息',rest:true,seconds:60,hint:'放松肩膀，自然呼吸。留意下个动作，提前准备好姿势。'});
  }
 }
 steps.pop();
 steps.push({name:'慢步放松',clip:'march',speed:.65,seconds:180,hint:'逐渐放慢步伐，放松双肩，让呼吸自然回落。'});
 return steps;
}
// Resume an older workout at its original movement and set, with a timed work interval.
function restoreSession(){
 if(!session)return;
 if(!session.stages){
  const w=Math.floor(session.day/7), rounds=w<2?2:3;
  const order=[[0,1,2,3],[3,2,1,0],[2,0,1,3]][workout(session.day)];
  const oldHolds=[15,20,15,20];
  const stages=[{...stepsFor(session.day)[0],seconds:240}];
  for(const m of order)for(let set=1;set<=rounds;set++){
   stages.push({name:moves[m].name,m,set,seconds:m===3?oldHolds[w]:doses[w][m],hint:moves[m].tip});
   stages.push({name:'组间休息',rest:true,seconds:60,hint:'调整呼吸，准备下一组。'});
  }
  stages.pop(); stages.push(stepsFor(session.day).at(-1));
  session.stages=stages;
 }
 session.since=null;
 session.elapsed=Math.min(session.elapsed,session.stages[session.step].seconds);
 save('session',session);
}
function checkpoint(){
 if(!session)return;
 save('session',{...session,since:null,elapsed:Math.min(elapsed(),session.stages[session.step].seconds)});
}
function elapsed(){return session.elapsed+(session.since===null?0:Math.max(0,(Date.now()-session.since)/1000))}
function pauseSession(){stopVoice();if(session&&session.since!==null){session.elapsed=Math.min(elapsed(),session.stages[session.step].seconds);session.since=null;checkpoint()}}
function startSession(day){
 if(!session){session={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),day,stages:stepsFor(day),step:0,elapsed:0,total:0,since:Date.now()};checkpoint()}
 focusSession()
}
function nextStep(automatic=false){
 if(!session || modal!=='session')return;
 const stages=session.stages, paused=session.since===null;
 let passed=elapsed();
 do{
  const limit=stages[session.step].seconds;
  session.total+=Math.min(passed,limit);
  passed=automatic?Math.max(0,passed-limit):0;
  session.step++;
 }while(session.step<stages.length && automatic && passed>=stages[session.step].seconds);
 if(session.step<stages.length){
  session.elapsed=passed;
  session.since=paused?null:Date.now();
  checkpoint();focusSession();if(!paused)playCue(true);return;
 }
 playCue(true);
 let l={id:session.id,day:session.day,date:iso(new Date()),seconds:Math.round(session.total)};
 if(!logs.some(item=>item.id===l.id)){logs.push(l);save('logs',logs)}
 session=null;save('session',null);clearInterval(interval);render();show('done','训练完成', '<div class="note">'+titles[workout(l.day)]+' · 用时 '+clock(l.seconds)+'</div><p class="modaltext">本次训练已记录。下个恢复日可以轻松散步，让身体充分休息。</p><div class="actions">'+btn('history','查看训练记录')+'</div>');
 if(!paused)say(['done']);
}
function navigate(dest){if(dialog.open)closeDialog();page=dest;history.replaceState(null,'','#'+page);render();window.scrollTo(0,0)}
document.addEventListener('click',event=>{
 let button=event.target.closest('button[data-action]');if(!button)return;let {action,day,m,w,i,f}=button.dataset;
 if(Object.hasOwn(navItems,action)){navigate(action);return}
 switch(action){
 case 'week':week=Number(w);render();break;case 'day':selected=Number(day);render();break;
 case 'filter':filter=f;render();break;case 'detail':detail(Number(m),Number(w));break;
 case 'preview':preview(Number(day));break;case 'ai':askKind=0;ai();break;
 case 'askKind':askKind=Number(i);ai();break;case 'copy':case 'share':sendQuestion(action);break;
 case 'close':case 'leave':closeDialog();break;case 'start':prepareTraining(Number(day));break;
 case 'go':beginPrepared();break;
 case 'demoPlayback':player?.toggle();break;
 case 'preferences':preferences();break;
 case 'theme':themeMode=button.dataset.mode;save('theme',themeMode);applyTheme();preferences();break;
 case 'evidence':evidence();break;
 case 'updates':closeDialog();window.PulseDevice?.updates();break;
 case 'voice':toggleVoice();break;
 case 'sample':unlockSound();say(['next','squat','squat_tip']);break;
 case 'sound':toggleSound();break;
 case 'pause':if(session.since===null){session.since=Date.now();checkpoint()}else pauseSession();updateSessionControls();syncPlayer(true);tick();break;
 case 'next':nextStep();break;case 'discard':pauseSession();show('discard','放弃本次训练？','<p class="modaltext">本次未完成的进度会被清除。</p><div class="actions">'+btn('keep','保留并返回')+btn('clear','确认放弃','btn secondary')+'</div>');break;
 case 'keep':focusSession();break;case 'clear':session=null;save('session',null);closeDialog();break;
 }
});
window.addEventListener('hashchange',()=>{let dest=location.hash.slice(1);if(Object.hasOwn(navItems,dest)){if(dialog.open)closeDialog();page=dest;render()}});
function boot(){
if(session&&logs.some(l=>l.id===session.id)){session=null;save('session',null)}
restoreSession();
if(Object.hasOwn(navItems,location.hash.slice(1)))page=location.hash.slice(1);
render();
if(location.hostname!=='appassets.androidplatform.net'&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
