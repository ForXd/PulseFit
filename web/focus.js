// Theme and training presentation use the same preferences in the browser and Android.
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const modeNames = {system:'跟随系统',light:'浅色',dark:'深色'};
let themeMode = read('theme','system');
function applyTheme() {
  const dark = themeMode === 'system' ? (window.PulseDevice?.systemDark() ?? systemTheme.matches) : themeMode === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0c100f' : '#f1f4ed';
  window.PulseDevice?.appearance(dark);
}
function preferences() {
  const choices = Object.entries(modeNames).map(([mode,label]) =>
    btn('theme',label,'chip '+(themeMode===mode?'chosen':''),'data-mode="'+mode+'" aria-pressed="'+(themeMode===mode)+'"')).join('');
  show('preferences','外观与版本','<h3>显示模式</h3><div class="tabs preference-tabs">'+choices+'</div><p class="intro">脉练 '+APP_VERSION+'</p>'+
    (window.PulseDevice?'<div class="actions">'+btn('updates','检查版本更新','btn secondary')+'</div>':''));
}
systemTheme.addEventListener('change',applyTheme);
applyTheme();

const outcomes = [
  ['下肢控制','练习蹲起时保持膝盖与脚尖同向。'],
  ['上肢推力','练习保持躯干稳定，控制推起和下降。'],
  ['髋部伸展','练习用臀部抬髋，保持腰部自然。'],
  ['核心耐力','在自然呼吸的同时，逐步延长稳定支撑。']
];
let targetMove = 0;
function outcomeCard() {
  const m = targetMove;
  const volumes = doses.map((row,w)=>row[m]*sets(w));
  const unit = m===3 ? '秒' : '次';
  return '<article class="panel outlook"><div class="sectiontitle"><h2>预期效果</h2>'+
    '<select id="targetMove" aria-label="查看不同动作的预期效果">'+moves.map((x,i)=>'<option value="'+i+'" '+(m===i?'selected':'')+'>'+x.name+'</option>').join('')+'</select></div>'+
    '<h3>'+outcomes[m][0]+'</h3><p class="intro">'+outcomes[m][1]+'</p>'+
    '<div class="target-plot" aria-label="每次训练目标总量">'+volumes.map((v,i)=>
      '<div><b>'+v+unit+'</b><div class="column" style="--height:'+Math.round(v/Math.max(...volumes)*100)+'%;--delay:'+i*55+'ms"></div><small>第 '+(i+1)+' 周</small></div>').join('')+'</div><small>每次训练目标总量</small></article>';
}
document.addEventListener('change',e=>{
  if(e.target.id==='targetMove'){
    targetMove=Number(e.target.value);
    document.querySelector('.outlook').outerHTML=outcomeCard();
    $('targetMove').focus({preventScroll:true});
  }
});

let preparationTimer, preparingDay;
function immersive(enabled) {
  if(window.PulseDevice) { window.PulseDevice.training(enabled); return; }
  if(enabled && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(()=>{});
  if(!enabled && document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
}
function prepareTraining(day) {
  immersive(true);
  if(session){startSession(day);return}
  preparingDay=day;
  show('prepare','训练准备','<div class="ready"><div class="count-orbit"><strong id="countdown" aria-live="polite">3</strong></div><h3>准备热身</h3><p>站稳双脚，留出伸展空间。</p>'+btn('go','立即开始','btn')+'</div>');
  const until=Date.now()+3000;
  preparationTimer=setInterval(()=>{
    const remaining=Math.ceil((until-Date.now())/1000);
    if(remaining<=0){beginPrepared();return}
    const counter=$('countdown');
    if(counter && counter.textContent!==String(remaining)){
      counter.textContent=remaining;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        counter.animate([{transform:'scale(.82)',opacity:.45},{transform:'scale(1)',opacity:1}],{duration:230});
    }
  },100);
}
function beginPrepared() {
  clearInterval(preparationTimer);
  if(modal==='prepare')startSession(preparingDay);
}
function cue(step) {
  if(step.m!==undefined) {
    const cues=[['向后坐髋','踩稳站起'],['屈肘下降','伸臂推起'],['收臀抬髋','缓慢落下'],['稳定躯干','自然呼吸']];
    const [first,second]=cues[step.m];
    return thumb(step.m,'focus-photo')+'<div class="motion-guide" aria-label="动作提示：'+first+'，'+second+'"><span>'+first+'</span><i>→</i><span>'+second+'</span></div>';
  }
  return '<div class="pace '+(step.rest?'recover':'')+'" aria-hidden="true"><i></i><i></i><i></i></div>';
}
function focusSession() {
  const steps=stepsFor(session.day), step=steps[session.step], w=Math.floor(session.day/7);
  const paused=session.since===null;
  const label=step.m===undefined?step.name:'第 '+step.set+' / '+sets(w)+' 组';
  const next=steps[session.step+1];
  show('session',titles[workout(session.day)],
    '<div class="focus-track"><span>'+label+'</span><span>'+String(session.step+1).padStart(2,'0')+' / '+steps.length+'</span></div>'+
    '<div class="bar"><i style="width:'+((session.step+1)/steps.length*100)+'%"></i></div>'+
    '<div class="focus-cue '+(paused?'paused':'')+'">'+cue(step)+'</div>'+
    '<div class="focus-data"><h3 class="stage">'+step.name+'</h3><div id="timer" class="timer"></div><p id="timerinfo" class="intro"></p></div>'+
    '<p class="stage-hint">'+step.hint+'</p>'+
    '<div class="focus-controls"><small>'+(next?'接下来 · '+next.name:'本次训练的最后一步')+'</small><div class="actions">'+
    btn('next',next?(step.rest?'结束休息':step.m!==undefined?'完成本组':'结束热身'):'完成并记录')+
    btn('pause',paused?'继续计时':'暂停','btn secondary')+'</div><div class="row">'+btn('leave','稍后继续','textbtn')+btn('discard','放弃本次训练','textbtn')+'</div></div>');
  clearInterval(interval); tick(); interval=setInterval(tick,250);
}

boot();
