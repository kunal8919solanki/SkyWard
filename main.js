// ===== SkyWard Entry Point =====
(function(){
  const canvas=document.getElementById("game-canvas");
  const game=new Game(canvas);
  const ui=new UI(game);
  function resize(){game.resize()}
  window.addEventListener("resize",resize);window.addEventListener("orientationchange",resize);resize();
  function unlockAudio(){SkyAudio.init();SkyAudio.resume();window.removeEventListener("pointerdown",unlockAudio);window.removeEventListener("keydown",unlockAudio)}
  window.addEventListener("pointerdown",unlockAudio);window.addEventListener("keydown",unlockAudio);
  const STEP=1/60;let last=performance.now(),acc=0;
  function loop(now){requestAnimationFrame(loop);let dt=(now-last)/1000;last=now;if(dt>.25)dt=.25;acc+=dt;while(acc>=STEP){game.update(STEP);acc-=STEP}game.draw()}
  requestAnimationFrame(loop);
})();
