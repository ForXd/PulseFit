// All speech uses a bundled Mandarin recording. The workout clock owns cue timing.
let voiceEnabled=read('trainingVoice',read('trainingSound',true));
let voiceRecording=null, voiceGeneration=0, playingVoice=[], lastVoiceCue='', preparedStep='';
let voiceErrorShown=false;

function loadVoice(){
 if(!voiceRecording && soundContext){
  voiceRecording=fetch('assets/coach-zh.mp3').then(response=>{
   if(!response.ok)throw new Error('voice recording');
   return response.arrayBuffer();
  }).then(bytes=>soundContext.decodeAudioData(bytes)).catch(error=>{
   voiceRecording=null;
   throw error;
  });
 }
 return voiceRecording;
}
function stopVoice(){
 voiceGeneration++;
 for(const source of playingVoice){
  source.onended=null;
  source.stop();
  source.disconnect();
 }
 playingVoice=[];
 lastVoiceCue='';
}
async function say(parts,finished){
 stopVoice();
 if(!voiceEnabled || document.hidden)return;
 const generation=voiceGeneration;
 try{
  if(!soundContext)throw new Error('audio unavailable');
  await soundContext.resume();
  const buffer=await loadVoice();
  if(generation!==voiceGeneration || document.hidden)return;
  let when=soundContext.currentTime+.025;
  for(const key of parts){
   const [offset,duration]=voiceClips[key];
   const source=soundContext.createBufferSource();
   source.buffer=buffer;source.connect(soundContext.destination);
   playingVoice.push(source);
   source.onended=()=>{
    source.disconnect();
    playingVoice=playingVoice.filter(item=>item!==source);
    if(!playingVoice.length && generation===voiceGeneration)finished?.();
   };
   source.start(when,offset,duration);
   when+=duration+.12;
  }
 }catch{
  if(generation===voiceGeneration && !voiceErrorShown){
   voiceErrorShown=true;toast('语音暂时无法播放，可关闭再开启语音重试');
  }
 }
}
function guideKey(step){
 if(step.m!==undefined)return moves[step.m].pic;
 return step.speed<1?'cool':step.clip;
}
function guideWorkout(left){
 if(!voiceEnabled || session.since===null || document.hidden)return;
 const step=session.stages[session.step], next=session.stages[session.step+1];
 const id=session.id+'/'+session.step;
 const preview=next?.m!==undefined && (step.rest || step.m===undefined) && left<=15;
 const cue=id+(preview?'/preview':'/start');
 if(lastVoiceCue===cue)return;
 let parts,finished;
 if(preview){
  if(left<=3)return;
  const key=guideKey(next);
  parts=['next',key];
  if(left>=voiceClips.next[1]+voiceClips[key][1]+voiceClips[key+'_tip'][1]+2){
   parts.push(key+'_tip');
   const upcoming=session.id+'/'+(session.step+1);
   finished=()=>{preparedStep=upcoming};
  }
 }else if(step.rest){
  if(left<step.seconds-1)return;
  parts=['rest'];
 }else{
  const key=guideKey(step);
  parts=[key];
  if(step.m!==undefined)parts.push('begin');
  if(preparedStep!==id && left>=voiceClips[key+'_tip'][1]+voiceClips[key][1]+2){
   parts.push(key+'_tip');
  }
 }
 say(parts,finished);
 lastVoiceCue=cue;
}
function toggleVoice(){
 voiceEnabled=!voiceEnabled;
 save('trainingVoice',voiceEnabled);
 stopVoice();voiceErrorShown=false;
 if(voiceEnabled)unlockSound();
 if(modal==='preferences'){preferences();return}
 updateSessionControls();tick();
}
function voiceButton(kind){
 return btn('voice',voiceEnabled?'中文语音开':'中文语音关',kind,'aria-pressed="'+voiceEnabled+'"');
}
