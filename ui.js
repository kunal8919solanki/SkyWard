// ===== SkyWard UI Controller =====
class UI {
  constructor(game){
    this.game=game;this.highScore=this._loadHighScore();this._cacheElements();this._bindButtons();this._bindSettings();this._wireGameCallbacks();this.refreshHighScore();this.showScreen("menu");
  }
  _loadHighScore(){try{return Math.max(0,parseInt(localStorage.getItem("skyward_highscore")||"0",10)||0)}catch(e){return 0}}
  _cacheElements(){const $=id=>document.getElementById(id);this.els={menu:$("menu"),settings:$("settings"),howto:$("howto"),pause:$("pause"),gameover:$("gameover"),hud:$("hud"),score:$("hud-score"),combo:$("hud-combo"),comboCount:$("hud-combo-count"),comboFill:$("combo-fill"),level:$("hud-level"),lives:$("hud-lives"),powerupBanner:$("powerup-banner"),menuHighScore:$("menu-highscore"),goScore:$("go-score"),goBest:$("go-best"),goWave:$("go-wave"),goNewBest:$("go-newbest"),touchControls:$("touch-controls"),setSound:$("set-sound"),setMusic:$("set-music"),setDifficulty:$("set-difficulty"),setControls:$("set-controls")}}
  _bindButtons(){
    const $=id=>document.getElementById(id);
    $("btn-play").addEventListener("click",()=>{SkyAudio.uiClick();SkyAudio.init();SkyAudio.resume();this.game.startGame()});
    $("btn-settings").addEventListener("click",()=>{SkyAudio.uiClick();this.showScreen("settings")});
    $("btn-howto").addEventListener("click",()=>{SkyAudio.uiClick();this.showScreen("howto")});
    $("btn-settings-back").addEventListener("click",()=>{SkyAudio.uiClick();this.showScreen(this.game.state==="paused"?"pause":"menu")});
    $("btn-howto-back").addEventListener("click",()=>{SkyAudio.uiClick();this.showScreen("menu")});
    $("btn-pause").addEventListener("click",()=>{SkyAudio.uiClick();this.game.pause()});
    $("btn-resume").addEventListener("click",()=>{SkyAudio.uiClick();this.game.resume()});
    $("btn-pause-settings").addEventListener("click",()=>{SkyAudio.uiClick();this.showScreen("settings")});
    $("btn-quit").addEventListener("click",()=>{SkyAudio.uiClick();this.game.quitToMenu()});
    $("btn-retry").addEventListener("click",()=>{SkyAudio.uiClick();this.game.startGame()});
    $("btn-go-menu").addEventListener("click",()=>{SkyAudio.uiClick();this.game.quitToMenu()});
  }
  _bindSettings(){
    const e=this.els;
    e.setSound.addEventListener("change",()=>{SkyAudio.setEnabled(e.setSound.checked);SkyAudio.uiClick()});
    e.setMusic.addEventListener("change",()=>{SkyAudio.setMusic(e.setMusic.checked);if(e.setMusic.checked&&this.game.state==="playing")SkyAudio.startMusic();else if(!e.setMusic.checked)SkyAudio.stopMusic();SkyAudio.uiClick()});
    e.setDifficulty.addEventListener("click",ev=>{const b=ev.target.closest(".seg-btn");if(!b)return;e.setDifficulty.querySelectorAll(".seg-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");this.game.setDifficulty(b.dataset.diff==="easy"?0:b.dataset.diff==="hard"?2:1);SkyAudio.uiClick()});
    e.setControls.addEventListener("click",ev=>{const b=ev.target.closest(".seg-btn");if(!b)return;e.setControls.querySelectorAll(".seg-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");this.game.input.setMode(b.dataset.ctrl);SkyAudio.uiClick()});
  }
  _wireGameCallbacks(){const g=this.game;g.onStateChange=s=>this._onStateChange(s);g.onScore=(s,c,t)=>this._updateScore(s,c,t);g.onWave=w=>this._updateWave(w);g.onPowerUp=m=>this._showPowerUpBanner(m);g.onPlayerHit=l=>this._updateLives(l);g.onGameOver=(s,w)=>this._onGameOver(s,w)}
  _onStateChange(s){
    if(s==="playing"){this.els.hud.classList.remove("hidden");this.showScreen(null);this._updateScore(this.game.score,this.game.combo,this.game.comboTimer);this._updateWave(this.game.wave);this._updateLives(this.game.player.lives);this.game.input.reset();SkyAudio.init();SkyAudio.resume();if(SkyAudio.musicOn)SkyAudio.startMusic()}
    else if(s==="paused"){this.showScreen("pause");SkyAudio.stopMusic()}
    else if(s==="gameover"){this.els.hud.classList.add("hidden");SkyAudio.stopMusic()}
    else if(s==="menu"){this.els.hud.classList.add("hidden");this.showScreen("menu");this.refreshHighScore();SkyAudio.stopMusic()}
  }
  _updateScore(score,combo,timer){this.els.score.textContent=score.toLocaleString();if(combo>1){this.els.combo.classList.remove("hidden");this.els.comboCount.textContent="x"+combo;this.els.comboFill.style.transform=`scaleX(${Math.max(0,Math.min(1,timer/3))})`}else this.els.combo.classList.add("hidden")}
  _updateWave(w){this.els.level.textContent="WAVE "+w}
  _updateLives(lives){this.els.lives.innerHTML="";for(let i=0;i<3;i++){const s=document.createElement("span");s.className="life"+(i<lives?"":" lost");s.textContent="◆";this.els.lives.appendChild(s)}}
  _showPowerUpBanner(msg){const b=this.els.powerupBanner;b.textContent=msg;b.classList.remove("hidden");clearTimeout(this._bannerTimer);this._bannerTimer=setTimeout(()=>b.classList.add("hidden"),1400)}
  _onGameOver(score,wave){this.els.goScore.textContent=score.toLocaleString();this.els.goWave.textContent=wave;let fresh=false;if(score>this.highScore){this.highScore=score;fresh=true;try{localStorage.setItem("skyward_highscore",String(score))}catch(e){}}this.els.goBest.textContent=this.highScore.toLocaleString();this.els.goNewBest.classList.toggle("hidden",!fresh);this.showScreen("gameover");this.refreshHighScore()}
  refreshHighScore(){this.els.menuHighScore.textContent=this.highScore.toLocaleString()}
  showScreen(name){const o={menu:this.els.menu,settings:this.els.settings,howto:this.els.howto,pause:this.els.pause,gameover:this.els.gameover};for(const k in o)o[k].classList.toggle("hidden",k!==name)}
}
