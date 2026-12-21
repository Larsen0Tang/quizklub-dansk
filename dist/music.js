// Original, offline-friendly Quizklub score. No audio files or third-party music.
const QK_MUSIC_SCENES=new Set(['lobby','play','tense','celebration','pointless-reveal','silent']);
const QK_MUSIC_CHORDS=[[48,52,55],[45,48,52],[41,45,48],[43,47,50],[48,52,55],[40,43,47],[41,45,48],[43,47,50]];
const QK_MUSIC_MELODY=[
 [76,79,null,76,74,72,null,67], [72,null,76,79,81,79,76,null],
 [77,76,74,72,null,69,72,74], [74,71,67,null,74,76,79,null],
 [79,null,84,83,81,79,76,null], [79,76,null,71,74,76,79,76],
 [77,null,81,79,77,76,74,null], [74,76,79,71,72,null,null,null]
];
const QK_MUSIC_FANFARE=[72,null,76,null,79,79,84,null,83,79,81,77,79,null,84,null];

export class QuizMusic{
 constructor({enabled=true,volume=.3,env=globalThis}={}){
  this.env=env;this.enabled=!!enabled;this.volume=this._clamp(volume);this.scene='silent';
  this.context=null;this.master=null;this.compressor=null;this.noise=null;
  this.unlocked=false;this.destroyed=false;this.active=null;this.fading=new Set();
  this.visibilityHandler=()=>this._sync();
  env.document?.addEventListener?.('visibilitychange',this.visibilityHandler);
 }
 _clamp(value){return Number.isFinite(Number(value))?Math.min(1,Math.max(0,Number(value))):.3;}
 async unlock(){
  if(this.destroyed)return false;
  try{
   if(!this.context){
    const Audio=this.env.AudioContext||this.env.webkitAudioContext;if(!Audio)return false;
    const ctx=this.context=new Audio();this.master=ctx.createGain();
    this.master.gain.value=this.volume*.32;
    this.compressor=ctx.createDynamicsCompressor();
    this.compressor.threshold.value=-16;this.compressor.knee.value=12;
    this.compressor.ratio.value=5;this.compressor.attack.value=.005;this.compressor.release.value=.2;
    this.master.connect(this.compressor);this.compressor.connect(ctx.destination);
    this.noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.18),ctx.sampleRate);
    const samples=this.noise.getChannelData(0);let seed=0x514b;
    for(let i=0;i<samples.length;i++){seed=(1664525*seed+1013904223)>>>0;samples[i]=seed/2147483648-1;}
   }
   // resume() is called directly inside the user's click/key handler, before awaiting.
   if(this.context.state!=='running')await this.context.resume();
   if(this.destroyed)return false;
   this.unlocked=this.context.state==='running';this._sync();return this.unlocked;
  }catch{return false;}
 }
 setScene(scene){const next=QK_MUSIC_SCENES.has(scene)?scene:'silent';if(this.scene===next)return;this.scene=next;this._sync();}
 setGame(game){if(this.game===game)return;this.game=game;if(this.active?.name==='play'){this._stop();this._sync();}}
 setRevealProgress(value){this.revealProgress=Math.max(0,Math.min(1,Number(value)||0));}
 setEnabled(enabled){this.enabled=!!enabled;this._sync();}
 setVolume(volume){this.volume=this._clamp(volume);if(this.context&&this.master){const param=this.master.gain;param.cancelScheduledValues(this.context.currentTime);param.setTargetAtTime(this.volume*.32,this.context.currentTime,.06);}this._sync();}
 _sync(){
  if(this.destroyed)return;
  const audible=this.unlocked&&this.enabled&&this.volume>0&&this.scene!=='silent'&&!this.env.document?.hidden;
  if(!audible){this._stop();return;}
  if(this.active?.name===this.scene)return;
  this._stop();const ctx=this.context,bus=ctx.createGain();bus.gain.setValueAtTime(0,ctx.currentTime);bus.gain.linearRampToValueAtTime(1,ctx.currentTime+.2);bus.connect(this.master);
  const scene=this.active={name:this.scene,bus,sources:new Set(),step:0,next:ctx.currentTime+.035,timer:null,cleanupTimer:null};
  const schedule=()=>{
   if(this.active!==scene||this.destroyed)return;
   try{
    // Skip missed music after a sleeping/throttled tab rather than bunching notes together.
    if(scene.next<ctx.currentTime-.15)scene.next=ctx.currentTime+.035;
    const bpm=scene.name==='pointless-reveal'?132+(this.revealProgress||0)*72:scene.name==='tense'?132:scene.name==='lobby'?104:scene.name==='celebration'?116:({tour:106,pointless:94,million:96,logic:92,potato:124,guru:100,heroes:112,quizmaster:108}[this.game]||108);
    while(scene.next<ctx.currentTime+.12){this._step(scene,scene.step,scene.next,60/bpm/2);scene.step++;scene.next+=60/bpm/2;}
   }catch{this._stop();}
  };
  schedule();if(this.active===scene){scene.timer=this.env.setInterval(schedule,30);scene.timer?.unref?.();}
 }
 _stop(){
  const scene=this.active;if(!scene)return;this.active=null;
  this.env.clearInterval(scene.timer);const now=this.context.currentTime;
  scene.bus.gain.cancelScheduledValues(now);scene.bus.gain.setTargetAtTime(0,now,.045);
  for(const source of scene.sources){try{source.stop(now+.18);}catch{}}
  this.fading.add(scene);
  scene.cleanupTimer=this.env.setTimeout(()=>{scene.bus.disconnect();this.fading.delete(scene);},220);
  scene.cleanupTimer?.unref?.();
 }
 _tone(scene,midi,at,length,level=.1,type='triangle'){
  const ctx=this.context,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=type;osc.frequency.setValueAtTime(440*2**((midi-69)/12),at);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,at+Math.max(.025,length));
  osc.connect(gain);gain.connect(scene.bus);scene.sources.add(osc);
  osc.onended=()=>{scene.sources.delete(osc);osc.disconnect();gain.disconnect();};
  osc.start(at);osc.stop(at+length+.03);
 }
 _kick(scene,at,level=.2){
  const ctx=this.context,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.frequency.setValueAtTime(105,at);osc.frequency.exponentialRampToValueAtTime(43,at+.12);
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(level,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+.16);
  osc.connect(gain);gain.connect(scene.bus);scene.sources.add(osc);
  osc.onended=()=>{scene.sources.delete(osc);osc.disconnect();gain.disconnect();};
  osc.start(at);osc.stop(at+.18);
 }
 _tap(scene,at,snare=false){
  const ctx=this.context,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  source.buffer=this.noise;filter.type=snare?'bandpass':'highpass';filter.frequency.value=snare?1800:7200;filter.Q.value=snare?.65:.7;
  const duration=snare?.1:.035;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(snare?.075:.035,at+.003);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  source.connect(filter);filter.connect(gain);gain.connect(scene.bus);scene.sources.add(source);
  source.onended=()=>{scene.sources.delete(source);source.disconnect();filter.disconnect();gain.disconnect();};
  source.start(at);source.stop(at+duration+.01);
 }
 _step(scene,step,at,eighth){
  const beat=step%8,bar=Math.floor(step/8)%8,chord=QK_MUSIC_CHORDS[bar];
  if(scene.name==='pointless-reveal'){
   // Countdown: a driving minor ostinato that climbs, rolls and brightens as the sand runs out.
   const intensity=this.revealProgress||0,lift=Math.floor(intensity*6);
   const bass=[33,33,45,33,36,33,45,40][beat]+lift;
   this._tone(scene,bass,at,eighth*.8,.1,'sine');
   this._tone(scene,bass+12,at,eighth*.35,.035+intensity*.03,'sawtooth');
   if(beat%2===0)this._kick(scene,at,.13+intensity*.1);
   if(beat===2||beat===6)this._tap(scene,at,true);
   if(intensity>.45)this._tap(scene,at,beat%2===1);
   if(intensity>.8)this._tap(scene,at+eighth/2,true);
   else this._tap(scene,at+eighth/2);
   // A held tension note one semitone higher every bar.
   if(beat===0)this._tone(scene,69+(Math.floor(step/8)%8)+lift,at,eighth*7.5,.035+intensity*.04,'triangle');
   if(intensity>.35)this._tone(scene,[69,72,76,81,76,72,69,76][beat]+lift,at,eighth*.4,.03+intensity*.04,'square');
   return;
  }
  if(scene.name==='tense'){
   if(beat%2===0)this._tone(scene,beat%4===0?45:52,at,eighth*.65,.11,'sine');
   if(beat%2===1)this._tap(scene,at);
   if(beat===0)this._tone(scene,69+(bar%2)*3,at,eighth*1.6,.045,'sine');
   return;
  }
  const party=scene.name==='celebration',lobby=scene.name==='lobby';
  if(beat===0||beat===4){this._tone(scene,beat===0?chord[0]:chord[2],at,eighth*1.65,lobby?.12:.17,'sine');this._kick(scene,at,lobby?.09:.16);}
  if(beat===2||beat===6){if(!lobby||bar%2===0)this._tap(scene,at,true);}
  if(beat%2===1&&!lobby)this._tap(scene,at);
  if(beat===0||beat===4)for(const note of chord)this._tone(scene,note+12,at+.012,eighth*1.2,lobby?.025:.033,'sine');
  let note=party&&step<16?QK_MUSIC_FANFARE[step]:QK_MUSIC_MELODY[bar][beat];
  // The question bed leaves space for reading and discussion; the lobby is sparser still.
  if(lobby&&beat%2===1)note=null;
  if(scene.name==='play'&&bar%2===1&&beat>3)note=null;
  if(scene.name==='play'){
   // Distinct original arrangements. Themes never depend on hidden answers or tricks.
   if(this.game==='million'&&beat%2===1)note=null;
   if(this.game==='logic'&&beat%3!==0)note=null;
   if(this.game==='pointless'&&beat%2===1&&bar%2===0)note=null;
   if(this.game==='guru'&&note!==null)note-=12;
   if(this.game==='heroes'&&note!==null)note+=(bar%2===0?0:-5);
   if(this.game==='potato'&&beat===7)note=79;
  }
  if(note!==null){this._tone(scene,note,at,eighth*(party?1.35:1.1),party?.13:lobby?.07:.08,'triangle');if(party)this._tone(scene,note+12,at+.012,eighth*.65,.025,'sine');}
  if(party&&beat===7&&bar%2===1)this._tap(scene,at+eighth*.5,true);
 }
 destroy(){
  if(this.destroyed)return;this._stop();this.destroyed=true;this.unlocked=false;
  this.env.document?.removeEventListener?.('visibilitychange',this.visibilityHandler);
  for(const scene of this.fading){this.env.clearTimeout(scene.cleanupTimer);for(const source of scene.sources){try{source.stop();source.disconnect();}catch{}}scene.bus.disconnect();}
  this.fading.clear();this.master?.disconnect();this.compressor?.disconnect();
  if(this.context&&this.context.state!=='closed')this.context.close().catch(()=>{});
 }
}
