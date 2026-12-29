// ===== SkyWard Audio Engine (Web Audio API synth) =====
class AudioManager {
  constructor() {
    this.ctx=null; this.master=null; this.sfxGain=null; this.musicGain=null;
    this.musicTimer=null; this.musicStep=0; this.enabled=true; this.musicOn=true; this.noiseBuffer=null;
  }
  init() {
    if (this.ctx) return;
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    this.master=this.ctx.createGain(); this.master.gain.value=.9; this.master.connect(this.ctx.destination);
    this.sfxGain=this.ctx.createGain(); this.sfxGain.gain.value=1; this.sfxGain.connect(this.master);
    this.musicGain=this.ctx.createGain(); this.musicGain.gain.value=.28; this.musicGain.connect(this.master);
    const len=Math.floor(this.ctx.sampleRate*1.5);
    this.noiseBuffer=this.ctx.createBuffer(1,len,this.ctx.sampleRate);
    const data=this.noiseBuffer.getChannelData(0);
    for(let i=0;i<len;i++) data[i]=Math.random()*2-1;
    this.setEnabled(this.enabled); this.setMusic(this.musicOn);
  }
  resume(){ if(this.ctx && this.ctx.state==="suspended") this.ctx.resume().catch(()=>{}); }
  setEnabled(on){ this.enabled=!!on; if(this.sfxGain) this.sfxGain.gain.value=this.enabled?1:0; }
  setMusic(on){ this.musicOn=!!on; if(this.musicGain) this.musicGain.gain.value=this.musicOn?.28:0; }
  _osc(type,freq,endFreq,dur,gain,dest){
    if(!this.ctx || !dest && !this.sfxGain) return;
    const t=this.ctx.currentTime, osc=this.ctx.createOscillator(), g=this.ctx.createGain();
    osc.type=type; osc.frequency.setValueAtTime(freq,t);
    if(endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),t+dur);
    g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
    osc.connect(g); g.connect(dest||this.sfxGain); osc.start(t); osc.stop(t+dur+.02);
  }
  _noise(dur,gain,filterFreq,filterType){
    if(!this.ctx||!this.noiseBuffer||!this.sfxGain)return;
    const t=this.ctx.currentTime,src=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),g=this.ctx.createGain();
    src.buffer=this.noiseBuffer; filter.type=filterType||"lowpass"; filter.frequency.value=filterFreq||1200;
    g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
    src.connect(filter); filter.connect(g); g.connect(this.sfxGain); src.start(t); src.stop(t+dur+.02);
  }
  shoot(){if(this.enabled)this._osc("square",880,220,.12,.12)}
  enemyHit(){if(this.enabled)this._osc("triangle",300,150,.08,.15)}
  explosion(size=1){if(this.enabled){this._noise(.5*size,.4*size,900,"lowpass");this._osc("sine",160,40,.4*size,.3)}}
  powerup(){if(this.enabled){this._osc("sine",523,523,.1,.2);setTimeout(()=>this._osc("sine",784,784,.12,.2),80);setTimeout(()=>this._osc("sine",1046,1046,.2,.2),160)}}
  playerHit(){if(this.enabled){this._noise(.3,.35,600,"lowpass");this._osc("sawtooth",200,60,.3,.25)}}
  shield(){if(this.enabled)this._osc("sine",660,990,.25,.2)}
  wave(){if(this.enabled){this._osc("triangle",440,440,.12,.18);setTimeout(()=>this._osc("triangle",660,660,.12,.18),120);setTimeout(()=>this._osc("triangle",880,880,.2,.2),240)}}
  uiClick(){if(this.enabled)this._osc("sine",700,500,.08,.15)}
  gameOver(){if(this.enabled){this._osc("sawtooth",300,80,.7,.25);this._noise(.6,.3,500,"lowpass")}}
  startMusic(){
    if(!this.ctx||this.musicTimer||!this.musicOn)return;
    const notes=[220,261.63,329.63,392,329.63,261.63,246.94,293.66];
    const playStep=()=>{if(!this.musicOn)return;const note=notes[this.musicStep%notes.length];this._osc("sine",note,note,.35,.5,this.musicGain);this._osc("triangle",note*2,note*2,.2,.15,this.musicGain);this.musicStep++};
    playStep();this.musicTimer=setInterval(playStep,220);
  }
  stopMusic(){if(this.musicTimer){clearInterval(this.musicTimer);this.musicTimer=null}}
}
window.SkyAudio=new AudioManager();
