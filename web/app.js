'use strict';
const APP_VERSION="1.1.0";
const $=id=>document.getElementById(id);
const paths={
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
 {name:'平板支撑',area:'核心稳定',muscle:'腹部',pic:'plank',tip:'双肘位于肩膀正下方，前臂撑地。收紧腹部，保持头、躯干和腿对齐，持续自然呼吸。',easy:'膝盖着地，每次保持 10 秒。'}
];
const phases=['基础适应','稳定发力','力量进阶','巩固提升'];
const titles=['全身力量基础','核心与稳定','臀腿与全身'];
const orders=[[0,1,2,3],[3,2,1,0],[2,0,1,3]];
const doses=[[8,6,10,15],[10,8,12,20],[8,6,10,15],[10,8,12,20]];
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
function sets(w){return w<2?2:3}
function dose(m,w){return doses[w][m]+(m===3?' 秒':' 次')}
function duration(w){return w<2?'18–22':'24–30'}
function workout(day){return [0,2,4].indexOf(day%7)}
function suggested(){for(let i=Math.min(age,28);i<28;i++){if(workout(i)>=0&&!logs.some(l=>l.day===i))return i}return null}
function thumb(m,cls='thumb'){return '<img class="'+cls+'" src="assets/'+moves[m].pic+'.webp" alt="'+moves[m].name+'示意">'}
function btn(action,label,kind='btn',extra=''){return '<button class="'+kind+'" data-action="'+action+'" '+extra+'>'+label+'</button>'}
function stats(){let minutes=Math.round(logs.reduce((sum,l)=>sum+l.seconds,0)/60);return '<div class="numbers">'+[[logs.length,'完成训练 / 次'],[minutes,'训练时长 / 分'],[new Set(logs.map(l=>l.date)).size,'训练天数 / 天']].map(([v,t])=>'<div><b>'+v+'</b><small>'+t+'</small></div>').join('')+'</div>'}
function dashboard(){
 let next=session?session.day:suggested(),ended=next===null,day=next??25,w=Math.floor(day/7),k=workout(day);
 let hero='<article class="hero"><span class="tag">'+icon('bolt')+(session?'训练进行中':ended?'四周计划':age===day?'今日主练':'计划训练')+'</span><div><h2>'+(ended?'本期训练回顾':titles[k])+'</h2><p>第 '+(w+1)+' 周 · '+phases[w]+' · 徒手训练</p><div class="meta"><span>'+icon('clock')+duration(w)+' 分钟</span><span>'+icon('list')+'4 个动作</span><span>'+icon('level')+'初级</span></div></div>'+(ended?btn('history','查看训练记录 '+icon('arrow')):btn('start',icon('play')+(session?'继续训练':'开始训练'),'btn primary','data-day="'+day+'"'))+'</article>';
 let list='<section class="panel"><div class="sectiontitle"><h2>'+(ended?'末次计划动作':'本次训练动作')+' <span class="count">04</span></h2>'+btn('library','动作库 '+icon('chev'),'textbtn')+'</div><div>'+orders[k].map((m,i)=>'<button class="exercise" data-action="detail" data-m="'+m+'" data-w="'+w+'"><span class="num">0'+(i+1)+'</span>'+thumb(m)+'<span class="exinfo"><b>'+moves[m].name+'</b><small>'+moves[m].area+' · '+moves[m].muscle+'</small></span><span class="dose">'+sets(w)+' 组 × '+dose(m,w)+'</span>'+icon('chev')+'</button>').join('')+'</div></section>';
 return '<div class="grid frontgrid">'+hero+outcomeCard()+'</div><div class="grid">'+list+'<div class="stack">'+weekCard()+'<section class="panel"><div class="sectiontitle"><h2>训练数据</h2>'+btn('history','全部 '+icon('chev'),'textbtn')+'</div>'+stats()+'</section><button class="assist-entry" data-action="ai">'+icon('spark')+' 小布问屏训练卡 '+icon('chev')+'</button></div></div>'
}
function weekCard(){
 let base=currentWeek*7,days=Array.from({length:7},(_,i)=>{let idx=base+i,d=date(offset(start,idx)),n=workout(idx);return btn('day','<span>周'+weekdays[d.getDay()]+'</span><strong>'+String(d.getDate()).padStart(2,'0')+'</strong><i></i>','day '+(n>=0?'work ':'')+(selected===idx?'selected':''),'data-day="'+idx+'" aria-label="'+offset(start,idx)+' '+(n<0?'恢复日':titles[n])+'" aria-pressed="'+(idx===selected)+'"')}).join('');
 let k=workout(selected);return '<section class="panel"><div class="weekhead"><h2>本周安排</h2>'+btn('plan','查看计划 '+icon('chev'),'textbtn')+'</div><div class="days">'+days+'</div><div class="weekfoot">'+icon(k<0?'leaf':'library')+'<b>'+(k<0?'主动恢复':titles[k])+'</b><span>'+(k<0?'轻松散步':'第 '+(k+1)+' 次训练')+'</span></div></section>'
}
function planView(){
 return '<div class="tabs">'+phases.map((p,i)=>btn('week','第 '+(i+1)+' 周','chip '+(i===week?'chosen':''),'data-w="'+i+'"')).join('')+'</div><div class="grid"><section class="panel"><div class="sectiontitle"><h2>第 '+(week+1)+' 周 · '+phases[week]+'</h2><span class="tag">每周 3 练</span></div><p class="intro">'+['先熟悉动作，每组结束时保留约 2–3 次余力。','动作稳定且恢复良好时，每组略加次数。','增加到 3 组，同时回到第 1 周的单组次数。','保持 3 组，动作从容时再增加次数或支撑时间。'][week]+'</p><div class="planrows">'+Array.from({length:7},(_,i)=>{let day=week*7+i,k=workout(day),d=date(offset(start,day));return '<div class="planrow"><span class="planday '+(k<0?'rest':'')+'">'+(d.getMonth()+1)+'/'+d.getDate()+'</span><div><b>'+(k<0?'恢复日':titles[k])+'</b><small>'+(k<0?'休息或轻松步行 10–20 分钟':sets(week)+' 组 / 动作 · '+duration(week)+' 分钟')+'</small></div>'+(k<0?icon('leaf'):btn('preview','查看 '+icon('chev'),'textbtn','data-day="'+day+'"'))+'</div>'}).join('')+'</div></section><div class="stack"><section class="panel"><h2>每次怎么练</h2><div class="note">热身 4 分钟 → 主练 4 个动作 → 放松 3 分钟</div><p class="intro">同一动作做完所有组后再换动作，组间与动作间休息 60 秒，需要时延长。出现锐痛、头晕或明显不适就停下。</p></section><section class="panel"><h2>本周动作剂量</h2><div class="planrows">'+moves.map((m,i)=>'<div class="row"><span>'+m.name+'</span><span class="dose">'+sets(week)+' 组 × '+dose(i,week)+'</span></div>').join('')+'</div></section></div></div>'
}
function libraryView(){return '<div class="tabs">'+['全部','臀腿','胸肩','核心'].map(f=>btn('filter',f,'chip '+(filter===f?'chosen':''),'data-f="'+f+'"')).join('')+'</div><div class="library">'+moves.map((m,i)=>filter==='全部'||[0,2].includes(i)&&filter==='臀腿'||i===1&&filter==='胸肩'||i===3&&filter==='核心'?btn('detail',thumb(i,'libphoto')+'<div><h3>'+m.name+'</h3><p>'+m.area+' · '+m.muscle+'</p></div>','panel lib','data-m="'+i+'" data-w="'+currentWeek+'"'):'').join('')+'</div>'}
function historyView(){return '<div class="panel"><h2>累计训练</h2>'+stats()+'</div><section class="panel" style="margin-top:18px"><h2>训练明细</h2>'+(logs.length?'<div class="feed">'+logs.slice().reverse().map(l=>'<div class="logrow">'+icon('check')+'<div><b>'+titles[workout(l.day)]+'</b><small>'+l.date+' · 第 '+(1+Math.floor(l.day/7))+' 周</small></div><span class="dose">'+clock(l.seconds)+'</span></div>').join('')+'</div>':'<div class="empty">'+icon('history')+'<h3>还没有训练记录</h3><p>完成首次训练后，这里会显示你的进度。</p>'+btn('overview','去训练总览')+'</div>')+'</section>'}
function render(){
 $('nav').innerHTML=Object.entries(navItems).map(([k,v])=>btn(k,icon(k)+'<span class="navtxt">'+v+'</span>',k===page?'active':'','aria-label="'+v+'" '+(k===page?'aria-current="page"':''))).join('');
 $('heading').innerHTML='<div><h1>'+navItems[page]+'</h1><p>'+subtitles[page]+'</p></div><span class="date">'+icon('plan')+new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})+'</span>'+btn('preferences','◐','appearance','aria-label="外观与版本" title="外观与版本"');
 $('content').innerHTML=({overview:dashboard,plan:planView,library:libraryView,history:historyView})[page]();
}
function show(type,title,body){
 clearInterval(preparationTimer);
 const training=['prepare','session','discard'].includes(type);
 if(dialog.classList.contains('focus-screen')&&!training)immersive(false);
 dialog.classList.toggle('focus-screen',training);dialog.dataset.view=type;
 modal=type;$('dialogbody').innerHTML='<div class="modalhead"><h2>'+title+'</h2>'+btn('close',icon('close'),'close','aria-label="关闭"')+'</div>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function closeDialog(){clearInterval(preparationTimer);if(dialog.classList.contains('focus-screen')){immersive(false);dialog.classList.remove('focus-screen')}if(modal==='session'&&session)pauseSession();dialog.close();modal='';clearInterval(interval);render()}
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
function detail(m,w){
 let x=moves[m];show('detail',x.name,thumb(m,'detailphoto')+'<p class="tag">'+x.area+' · '+x.muscle+'</p><p class="modaltext" style="margin-top:12px">'+x.tip+'</p><div class="note">第 '+(w+1)+' 周目标：'+sets(w)+' 组 × '+dose(m,w)+'，组间休息 60 秒。</div><p class="intro"><strong>简化动作</strong>　'+x.easy+'</p>')
}
function preview(day){
 let w=Math.floor(day/7),k=workout(day);show('preview',titles[k],'<p class="intro">'+offset(start,day)+' · 第 '+(w+1)+' 周 · '+duration(w)+' 分钟</p><div class="planrows">'+orders[k].map(m=>'<div class="planrow"><div>'+moves[m].name+'</div><span class="dose">'+sets(w)+' 组 × '+dose(m,w)+'</span></div>').join('')+'</div><div class="actions">'+btn('start',session?'继续进行中的训练':'开始训练','btn','data-day="'+day+'"')+'</div>')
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
function stepsFor(day){
 let w=Math.floor(day/7),k=workout(day),s=[{name:'动态热身',seconds:240,hint:'原地踏步，然后做肩部绕环、轻柔髋部活动与浅蹲，逐渐加快节奏。'}];
 for(let m of orders[k]){for(let n=1;n<=sets(w);n++){
 s.push({name:moves[m].name,m,set:n,seconds:m===3?doses[w][m]:0,hint:moves[m].tip});
 s.push({name:'组间休息',seconds:60,hint:'放松肩膀，平稳呼吸。需要更多时间时可以暂停。',rest:true})
 }}
 s.pop();s.push({name:'训练放松',seconds:180,hint:'慢走，让呼吸渐渐平稳，再轻柔拉伸臀腿和胸肩。保持舒适，避免弹震。'});return s
}
function elapsed(){return session.elapsed+(session.since===null?0:Math.max(0,(Date.now()-session.since)/1000))}
function pauseSession(){if(session&&session.since!==null){session.elapsed=elapsed();session.since=null;save('session',session)}}
function startSession(day){
 if(!session){session={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),day,step:0,elapsed:0,total:0,since:Date.now()};save('session',session)}
 focusSession()
}
function tick(){if(!session||modal!=='session')return;let w=Math.floor(session.day/7),s=stepsFor(session.day)[session.step],t=elapsed(),paused=session.since===null,timed=s.seconds>0;
 $('timer').textContent=timed?clock(Math.max(0,Math.ceil(s.seconds-t))):dose(s.m,w);
 $('timerinfo').textContent=paused?'计时已暂停':timed?(t>=s.seconds?'计时结束，准备好后进入下一步。':'倒计时 · 准备好后可手动进入下一步'):'按自己的节奏完成，已用 '+clock(t);
}
function nextStep(){
 let steps=stepsFor(session.day);session.total+=elapsed();session.elapsed=0;session.since=Date.now();
 if(session.step<steps.length-1){session.step++;save('session',session);focusSession();return}
 let l={id:session.id,day:session.day,date:iso(new Date()),seconds:Math.round(session.total)};
 if(!logs.some(item=>item.id===l.id)){logs.push(l);save('logs',logs)}
 session=null;save('session',null);clearInterval(interval);render();show('done','训练完成', '<div class="note">'+titles[workout(l.day)]+' · 用时 '+clock(l.seconds)+'</div><p class="modaltext">本次训练已记录。下个恢复日可以轻松散步，让身体充分休息。</p><div class="actions">'+btn('history','查看训练记录')+'</div>')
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
 case 'preferences':preferences();break;
 case 'theme':themeMode=button.dataset.mode;save('theme',themeMode);applyTheme();preferences();break;
 case 'updates':closeDialog();window.PulseDevice?.updates();break;
 case 'pause':if(session.since===null){session.since=Date.now();save('session',session)}else pauseSession();focusSession();break;
 case 'next':nextStep();break;case 'discard':pauseSession();show('discard','放弃本次训练？','<p class="modaltext">本次未完成的进度会被清除。</p><div class="actions">'+btn('keep','保留并返回')+btn('clear','确认放弃','btn secondary')+'</div>');break;
 case 'keep':focusSession();break;case 'clear':session=null;save('session',null);closeDialog();break;
 }
});
window.addEventListener('hashchange',()=>{let dest=location.hash.slice(1);if(Object.hasOwn(navItems,dest)){if(dialog.open)closeDialog();page=dest;render()}});
function boot(){
if(session&&logs.some(l=>l.id===session.id)){session=null;save('session',null)}
if(Object.hasOwn(navItems,location.hash.slice(1)))page=location.hash.slice(1);
render();
if(location.hostname!=='appassets.androidplatform.net'&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
