// The reference motion and the training clock share the saved elapsed time.
// Loading a local Blob also supports seeking in Android's packaged assets.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let player = null;
const phaseCues = [
  ['向后坐髋','踩稳站起'], ['屈肘下降','伸臂推起'],
  ['收臀抬髋','缓慢落下'], ['缓缓吸气','缓缓呼气'],
  ['稳稳提踵','控制落下'], ['轻收肩胛','缓慢放回']
];
function motionWindow(name, label, interactive=false) {
  const control = btn('demoPlayback',icon('pause'),'video-toggle','aria-label="暂停演示"'+(interactive?'':' hidden'));
  return '<div class="motion-window"><video id="demoVideo" muted playsinline loop preload="auto" poster="assets/motion/'+name+'.webp" aria-label="'+label+'动作演示"></video>'+
    '<div class="video-top"><span class="film-label"><i></i>动作演示</span>'+control+'</div>'+
    '<div class="video-foot"><span id="phaseCue">'+label+'</span><div class="phase-line"><i id="phaseFill"></i></div></div></div>';
}
function detachPlayer(){
  if(!player)return;
  const old=player; player=null;
  cancelAnimationFrame(old.frame);
  old.abort.abort();
  old.video.pause();
  old.video.removeAttribute('src');
  old.video.load();
  if(old.url)URL.revokeObjectURL(old.url);
}
function attachPlayer(name, move, training, speed=1) {
  const video=$('demoVideo');
  if(!video)return;
  const p={video, name, move, training, speed, frame:0, url:null,abort:new AbortController(),
    motion:!reducedMotion.matches,ready:false,failed:false,starting:false};
  player=p;
  video.muted=true;
  const toggle=dialog.querySelector('[data-action=demoPlayback]');
  const updateToggle=()=>{
    if(!toggle)return;
    toggle.innerHTML=icon(p.motion?'pause':'play');
    toggle.setAttribute('aria-label',p.motion?'暂停演示':'播放演示');
  };
  p.toggle=()=>{p.motion=!p.motion;updateToggle();syncPlayer(true)};
  updateToggle();
  const fail=()=>{
    if(player!==p)return;
    p.failed=true;
    $('phaseCue').textContent='演示暂不可用 · 可按下方要领练习';
    if(toggle)toggle.hidden=true;
  };
  p.fail=fail;
  video.addEventListener('error',fail,{once:true});
  video.addEventListener('loadedmetadata',()=>{
    if(player!==p)return;
    p.ready=true;video.playbackRate=speed;syncPlayer(true);
  },{once:true});
  fetch('assets/motion/'+name+'.mp4',{signal:p.abort.signal})
    .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
    .then(bytes=>{
      if(player!==p)return;
      p.url=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'})); video.src=p.url;
    }).catch(e=>{if(e.name!=='AbortError')fail()});
  function animate() {
    if(player!==p)return;
    syncPlayer(false);
    p.frame=requestAnimationFrame(animate);
  }
  p.frame=requestAnimationFrame(animate);
}
function syncPlayer(force) {
  const p=player;
  if(!p||!p.ready||p.failed||!Number.isFinite(p.video.duration))return;
  const v=p.video, length=v.duration;
  const step=p.training?activeStep:null;
  const time=p.training?elapsed():v.currentTime;
  const ended=step && step.seconds>0 && time>=step.seconds;
  const running=p.motion && !document.hidden && (!p.training || session.since!==null && !ended);
  let progress=v.currentTime/length;
  if(p.training && p.motion){
    const target=((ended?step.seconds:time)*p.speed)%length;
    const delta=Math.abs(target-v.currentTime);
    if(!v.seeking && (force || Math.min(delta,length-delta)>.16))v.currentTime=target;
    progress=target/length;
  }
  if(running && v.paused && !p.starting){
    p.starting=true;
    v.play().catch(error=>{
      if(player!==p || error.name==='AbortError')return;
      if(error.name==='NotAllowedError'){
        p.motion=false;
        const button=dialog.querySelector('[data-action=demoPlayback]');
        button.hidden=false;
        button.innerHTML=icon('play');
        button.setAttribute('aria-label','播放演示');
      }else p.fail();
    }).finally(()=>{p.starting=false});
  }else if(!running && !v.paused){v.pause()}
  const phase=$('phaseCue');
  const cue=!p.motion?'演示已暂停':ended?'本段结束':p.training && session.since===null?'本组已暂停':p.move===undefined?(p.name==='heeldig'?'交替点脚跟':'左右交替踏步'):p.move!==3 && progress>=.42 && progress<.5?'短暂停稳':phaseCues[p.move][progress<.5?0:1];
  if(phase.textContent!==cue)phase.textContent=cue;
  $('phaseFill').style.transform='scaleX('+Math.max(.015,progress)+')';
}
document.addEventListener('visibilitychange',()=>syncPlayer(true));
