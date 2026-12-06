// Theme and training presentation use the same preferences in the browser and Android.
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const modeNames = {system:'跟随系统',light:'浅色',dark:'深色'};
let themeMode = read('theme','system');
function applyTheme() {
  const dark = themeMode === 'system' ? (window.PulseDevice?.systemDark() ?? systemTheme.matches) : themeMode === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#151619' : '#f6f5f2';
  window.PulseDevice?.appearance(dark);
}
function preferences() {
  const choices = Object.entries(modeNames).map(([mode,label]) =>
    btn('theme',label,'chip '+(themeMode===mode?'chosen':''),'data-mode="'+mode+'" aria-pressed="'+(themeMode===mode)+'"')).join('');
  show('preferences','外观与版本','<h3>显示模式</h3><div class="tabs preference-tabs">'+choices+'</div><h3>训练语音</h3><div class="tabs preference-tabs">'+voiceButton('chip')+(voiceEnabled?btn('sample','试听动作提示','chip'):'')+'</div><p class="intro">休息剩 15 秒时播报下一组动作和要领。</p><p class="intro">脉练 '+APP_VERSION+'</p>'+
    (window.PulseDevice?'<div class="actions">'+btn('updates','检查版本更新','btn secondary')+'</div>':''));
}
systemTheme.addEventListener('change',applyTheme);
applyTheme();

const outcomes = [
  ['下肢控制','练习蹲起时保持膝盖与脚尖同向。'],
  ['上肢推力','练习保持躯干稳定，控制推起和下降。'],
  ['髋部伸展','练习用臀部抬髋，保持腰部自然。'],
  ['核心耐力','在自然呼吸的同时，逐步延长稳定支撑。'],
  ['踝部控制','练习稳定抬起脚跟并控制下降。'],['肩胛控制','练习抬臂时放松颈部，轻轻后收肩胛。']
];
let targetMove = 0;
function outcomeCard() {
  const m=targetMove, volumes=doses.map((row,w)=>row[m]*sets(w)), unit='秒';
  const peak=Math.max(...volumes),points=volumes.map((v,i)=>[12+i*88,65-v/peak*48]);
  const line=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
  return '<section class="panel outlook"><div class="sectiontitle"><h2>预期效果</h2><select id="targetMove" aria-label="查看不同动作的预期效果">'+
    moves.map((x,i)=>'<option value="'+i+'" '+(m===i?'selected':'')+'>'+x.name+'</option>').join('')+'</select></div>'+
    '<h3>'+outcomes[m][0]+'</h3><p class="intro">'+outcomes[m][1]+'</p>'+
    '<div class="target-plot"><svg viewBox="0 0 288 84" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fb7046" stop-opacity=".35"/><stop offset="1" stop-color="#fb7046" stop-opacity=".02"/></linearGradient></defs>'+
    '<path d="M0 65H288M0 40H288M0 16H288" class="chart-grid"/><path d="'+line+'L276 84H12Z" fill="url(#wash)"/><path d="'+line+'" class="trend-line" pathLength="100"/>'+
    points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.7"/>').join('')+'</svg><div class="chart-labels">'+volumes.map((v,i)=>'<span><b>'+v+unit+'</b><small>第 '+(i+1)+' 周</small></span>').join('')+
    '</div></div><small class="chart-caption">安排此动作时的单次练习总时长</small></section>';
}
const chartObserver = new IntersectionObserver(entries => {
  for (const item of entries) {
    if (item.isIntersecting) {
      item.target.classList.add('tracing');
      chartObserver.unobserve(item.target);
    }
  }
}, {threshold: .35});
function observeOutcome() {
  chartObserver.disconnect();
  const card = document.querySelector('.outlook');
  if (card) chartObserver.observe(card);
}
document.addEventListener('change',e=>{
  if(e.target.id==='targetMove'){
    targetMove=Number(e.target.value);
    document.querySelector('.outlook').outerHTML=outcomeCard();
    observeOutcome();
    $('targetMove').focus({preventScroll:true});
  }
});

function evidence(){
 show('evidence','训练计划的依据',
 '<h3>训练频率与强度</h3><p class="modaltext">ACSM 建议健康成人每周至少两天练习主要肌群，逐步增加负荷。居家徒手训练也有效，普通锻炼者无需每组练到力竭。</p>'+
 '<a class="source" href="https://acsm.org/resistance-training-guidelines-update-2026/">阅读 ACSM 2026 阻力训练指南 ↗</a>'+
 '<h3 class="subhead">为什么选这六个动作</h3><p class="modaltext">深蹲和臀桥分别练习蹲起与伸髋，跪姿俯卧撑练习推力，平板练习躯干稳定，提踵练习踝部发力。俯卧 W 抬臂补充肩胛控制，适合无器械练习上背。</p>'+
 '<a class="source" href="https://www.nhs.uk/live-well/exercise/strength-exercises/">NHS 居家力量练习 ↗</a><br><a class="source" href="https://www.acefitness.org/resources/everyone/exercise-library/249/prone-scapular-shoulder-stabilization-series-i-y-t-w-o-formation/">ACE 俯卧肩胛稳定练习 ↗</a>'+
 '<h3 class="subhead">怎样换算成倒计时</h3><p class="modaltext">脉练为健康成人入门设计了每周三次、隔日进行的四周计划。每次选五个动作各两组，组间留一分钟；每组 10–28 秒是本 App 的编排。动作做稳、恢复良好时再加时，第 4 周维持练习量。可提前休息或从计划页重复前一周。</p>'+
 '<p class="modaltext">热身先踏步再交替点脚跟，保持能轻松说话的节奏。</p><a class="source" href="https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/">NHS 运动前热身 ↗</a>');
}

let soundEnabled=read('trainingSound',true), soundContext;
function unlockSound(){
 if((!soundEnabled && !voiceEnabled) || !window.AudioContext)return;
 try{
  soundContext??=new AudioContext();
  if(voiceEnabled)loadVoice()?.catch(()=>{});
  if(soundContext.state==='suspended')soundContext.resume().catch(()=>{});
 }catch{}
}
function playCue(change){
 if(!soundEnabled || document.hidden || soundContext?.state!=='running')return;
 const tone=soundContext.createOscillator(), gain=soundContext.createGain(), now=soundContext.currentTime;
 tone.frequency.value=change?790:520;
 gain.gain.setValueAtTime(.0001,now);
 gain.gain.exponentialRampToValueAtTime(.10,now+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,now+(change?.23:.10));
 tone.connect(gain);gain.connect(soundContext.destination);
 tone.onended=()=>{tone.disconnect();gain.disconnect()};
 tone.start(now);tone.stop(now+.25);
}
function toggleSound(){
 soundEnabled=!soundEnabled;save('trainingSound',soundEnabled);unlockSound();
 updateSessionControls();if(soundEnabled)playCue(false);
}
let preparationTimer, preparingDay;
function immersive(enabled) {
  if(window.PulseDevice) { window.PulseDevice.training(enabled); return; }
  if(enabled && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(()=>{});
  if(!enabled && document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
}
function prepareTraining(day) {
  unlockSound();immersive(true);
  if(session){session.since=Date.now();startSession(day);return}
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
let activeStep=null;
function focusSession() {
  const steps=session.stages, step=steps[session.step], w=Math.floor(session.day/7);
  const next=steps[session.step+1], move=step.m, indexed=move!==undefined;
  activeStep=step;
  const name=indexed?moves[move].pic:step.clip;
  const lead=step.rest ? '<div class="recovery-stage"><div class="breath-mark"><i></i><i></i><i></i></div><span>调整呼吸</span></div>' :
    motionWindow(name,step.name,reducedMotion.matches);
  const goal=indexed?step.seconds+' 秒':clock(step.seconds);
  const rounds=indexed?Math.max(...steps.filter(x=>x.m===move).map(x=>x.set)):0;
  show('session',titles[workout(session.day)],
    '<div class="sequence"><div class="sequence-copy"><span>第 '+(w+1)+' 周 · '+(indexed?'第 '+step.set+' / '+rounds+' 组':step.name)+'</span><b>'+String(session.step+1).padStart(2,'0')+' / '+steps.length+'</b></div>'+
    '<div class="segments">'+steps.map((_,i)=>'<i class="'+(i<session.step?'passed':i===session.step?'now':'')+'"></i>').join('')+'</div></div>'+
    '<div class="training-stage">'+lead+'</div><div class="stage-title"><h3 class="stage">'+step.name+'</h3><span class="goal">'+goal+(indexed?' / 组':' 目标')+'</span></div>'+
    '<div class="clock-row"><div id="timer" class="timer"></div><span id="timerinfo" class="clock-label"></span></div><div class="time-track"><i id="timeFill"></i></div>'+
    '<p class="stage-hint">'+step.hint+'</p><div class="focus-controls"><small>'+(next?'接下来 · '+next.name:'放松结束后自动保存训练')+'</small>'+
    '<div class="actions">'+btn('pause','暂停','btn')+
    btn('next','跳过本段','btn secondary')+'</div>'+
    '<div class="utility-row">'+btn('leave','稍后继续','textbtn')+voiceButton('textbtn')+btn('sound','提示音','textbtn')+btn('discard','放弃训练','textbtn')+'</div></div>');
  if(!step.rest) attachPlayer(name,move,true,step.speed??(move===3?.8:1));
  previousRemaining=null; updateSessionControls(); interval=setInterval(tick,100); tick();
}
function updateSessionControls(){
  const paused=session.since===null;
  dialog.classList.toggle('clock-paused',paused);
  const control=dialog.querySelector('[data-action="pause"]');
  const sound=dialog.querySelector('[data-action="sound"]');
  const voice=dialog.querySelector('[data-action="voice"]');
  voice.textContent=voiceEnabled?'中文语音开':'中文语音关';
  voice.setAttribute('aria-pressed',String(voiceEnabled));
  sound.textContent=soundEnabled?'提示音开':'提示音关';
  sound.setAttribute('aria-pressed',String(soundEnabled));
  control.innerHTML=icon(paused?'play':'pause')+(paused?'继续':'暂停');
}
let previousRemaining=null;
function tick(){
 if(!session || modal!=='session')return;
 const time=elapsed(), paused=session.since===null;
 const left=Math.max(0,Math.ceil(activeStep.seconds-time));
 if(!paused && left===0){nextStep(true);return}
 const display=clock(left);
 if($('timer').textContent!==display)$('timer').textContent=display;
 if(!paused)guideWorkout(left);
 if(left!==previousRemaining){
  if(!paused && left<=3 && left>0)playCue(false);
  if(left%5===0 && !paused)checkpoint();
  previousRemaining=left;
 }
 dialog.classList.toggle('last-seconds',!paused && left<=3);
 $('timerinfo').textContent=paused?'已暂停':left<=3?'即将换段':'剩余 · 自动换段';
 $('timeFill').style.transform='scaleX('+Math.max(0,1-time/activeStep.seconds)+')';
}
function suspendTraining(){
 stopVoice();
 if(modal==='prepare'){closeDialog();return}
 if(!session || modal!=='session')return;
 pauseSession();updateSessionControls();tick();syncPlayer(true);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendTraining()});
window.addEventListener('pagehide',suspendTraining);
boot();
