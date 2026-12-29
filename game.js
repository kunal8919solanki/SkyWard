// ===== SkyWard Core Game Engine =====
class Game {
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext("2d");this.width=window.innerWidth;this.height=window.innerHeight;this.state="menu";
    this.player=new Player(this.width,this.height);this.particles=new ParticleSystem();this.background=new SkyBackground(this.width,this.height);this.input=new InputManager(canvas);
    this.bullets=[];this.enemies=[];this.powerups=[];this.score=0;this.combo=1;this.comboTimer=0;this.wave=0;this.waveTimer=0;this.spawnTimer=0;this.difficulty=1;this.time=0;this.flash=0;
    this.onStateChange=null;this.onWave=null;this.onScore=null;this.onPowerUp=null;this.onPlayerHit=null;this.onGameOver=null;
  }
  resize(){this.width=window.innerWidth;this.height=window.innerHeight;this.canvas.width=Math.floor(this.width*devicePixelRatio);this.canvas.height=Math.floor(this.height*devicePixelRatio);this.ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);this.player.width=this.width;this.player.height=this.height;this.background.resize(this.width,this.height);this.player.x=Math.min(this.width-this.player.w/2,Math.max(this.player.w/2,this.player.x));this.player.y=Math.min(this.height-this.player.h/2,Math.max(this.player.h/2,this.player.y))}
  setDifficulty(d){this.difficulty=Math.max(0,Math.min(2,Number(d)||0))}
  startGame(){this.player.reset();this.bullets=[];this.enemies=[];this.powerups=[];this.particles.clear();this.score=0;this.combo=1;this.comboTimer=0;this.wave=0;this.waveTimer=0;this.spawnTimer=0;this.flash=0;this.time=0;this.setState("playing");this._nextWave()}
  pause(){if(this.state==="playing")this.setState("paused")}
  resume(){if(this.state==="paused")this.setState("playing")}
  quitToMenu(){this.input.reset();this.bullets=[];this.enemies=[];this.powerups=[];this.setState("menu")}
  setState(s){this.state=s;if(this.onStateChange)this.onStateChange(s)}
  _nextWave(){this.wave++;this.waveTimer=2.5;this.spawnTimer=0;if(this.onWave)this.onWave(this.wave);if(this.wave>1)SkyAudio.wave()}
  _spawnEnemy(type){const margin=30,x=margin+Math.random()*Math.max(1,this.width-margin*2);this.enemies.push(new Enemy(type,x,-50,this.width,this.height,this.difficulty))}
  _spawnWaveContent(){const w=this.wave,d=this.difficulty,roll=Math.random(),tank=Math.min(.06+w*.015+d*.03,.22),dart=Math.min(.12+w*.02+d*.05,.4);this._spawnEnemy(roll<tank?"tank":roll<tank+dart?"dart":"drone");if(Math.random()<.05+d*.02){const r=Math.random();this.powerups.push(new PowerUp(r<.35?"weapon":r<.6?"shield":"star",30+Math.random()*Math.max(1,this.width-60),-20))}}
  update(dt){
    this.time+=dt;this.background.update(dt,this.time);this.particles.update(dt,this.width,this.height);
    // Menus, pause and game-over freeze all gameplay systems.
    if(this.state!=="playing")return;
    if(this.flash>0)this.flash=Math.max(0,this.flash-dt);
    if(this.comboTimer>0){this.comboTimer-=dt;if(this.comboTimer<=0){this.comboTimer=0;this.combo=1;if(this.onScore)this.onScore(this.score,this.combo,this.comboTimer)}}
    if(this.waveTimer>0){this.waveTimer-=dt;this.spawnTimer-=dt;if(this.spawnTimer<=0){const gap=Math.max(.35,1.4-this.wave*.06-this.difficulty*.15);this._spawnWaveContent();this.spawnTimer=gap}}
    else if(this.enemies.length===0&&this.bullets.every(b=>b.from!=="enemy"))this._nextWave();

    if(this.player.alive){const trail=this.player.update(dt,this.input);if(trail)this.particles.trail(this.player.x,this.player.y,"rgba(76,201,240,.7)");if(this.player.canFire()&&this.input.isFiring()){for(const s of this.player.fire())this.bullets.push(new Bullet(s.x,s.y,s.vx,s.vy,s.dmg,"player"));SkyAudio.shoot()}}
    for(let i=this.bullets.length-1;i>=0;i--){const b=this.bullets[i];b.update(dt);if(b.y<-30||b.y>this.height+30||b.x<-30||b.x>this.width+30)this.bullets.splice(i,1)}
    for(let i=this.enemies.length-1;i>=0;i--){const e=this.enemies[i];e.update(dt,this.player);if(e.y>this.height+60)e.alive=false;if(e.canShoot()){const s=e.fire();this.bullets.push(new Bullet(s.x,s.y,s.vx,s.vy,1,"enemy"))}if(!e.alive)this.enemies.splice(i,1)}
    for(let i=this.powerups.length-1;i>=0;i--){const p=this.powerups[i];p.update(dt);if(p.y>this.height+30)this.powerups.splice(i,1)}
    this._handleCollisions();
  }
  _handleCollisions(){
    const p=this.player;if(!p.alive)return;
    for(let i=this.bullets.length-1;i>=0;i--){const b=this.bullets[i];if(b.from!=="player")continue;for(let j=this.enemies.length-1;j>=0;j--){const e=this.enemies[j];if(this._circleRectHit(b.x,b.y,b.r,e.x-e.w/2,e.y-e.h/2,e.w,e.h)){this.bullets.splice(i,1);SkyAudio.enemyHit();this.particles.burst(b.x,b.y,e.color,6);if(e.takeHit(b.dmg)){this._onEnemyKilled(e);this.enemies.splice(j,1)}break}}}
    if(p.invincible<=0){for(let i=this.bullets.length-1;i>=0;i--){const b=this.bullets[i];if(b.from==="enemy"&&this._circleRectHit(b.x,b.y,b.r,p.x-p.w/2,p.y-p.h/2,p.w,p.h)){this.bullets.splice(i,1);this._playerHit("bullet");break}}}
    if(p.invincible<=0){for(let i=this.enemies.length-1;i>=0;i--){const e=this.enemies[i];if(this._circleRectHit(p.x,p.y,16,e.x-e.w/2,e.y-e.h/2,e.w,e.h)){this.enemies.splice(i,1);this.particles.explosion(e.x,e.y,e.color,18);SkyAudio.explosion(.8);this._playerHit("collide");break}}}
    for(let i=this.powerups.length-1;i>=0;i--){const pu=this.powerups[i];if(this._circleRectHit(pu.x,pu.y,pu.r,p.x-p.w/2,p.y-p.h/2,p.w,p.h)){this._applyPowerUp(pu);this.powerups.splice(i,1)}}
  }
  _circleRectHit(cx,cy,cr,rx,ry,rw,rh){const x=Math.max(rx,Math.min(cx,rx+rw)),y=Math.max(ry,Math.min(cy,ry+rh)),dx=cx-x,dy=cy-y;return dx*dx+dy*dy<cr*cr}
  _onEnemyKilled(e){this.combo=Math.min(8,this.combo+1);this.comboTimer=3;const gained=e.score*this.combo;this.score+=gained;this.particles.explosion(e.x,e.y,e.color,24,1.2);this.particles.ring(e.x,e.y,e.color);SkyAudio.explosion(.9);if(this.onScore)this.onScore(this.score,this.combo,this.comboTimer)}
  _applyPowerUp(pu){const p=this.player;if(pu.type==="weapon"){p.weaponLevel=Math.min(3,p.weaponLevel+1);SkyAudio.powerup();this.particles.burst(pu.x,pu.y,COLORS.powerWeapon,22);if(this.onPowerUp)this.onPowerUp("WEAPON UPGRADED!")}else if(pu.type==="shield"){p.shield=Math.min(3,p.shield+1);SkyAudio.shield();this.particles.burst(pu.x,pu.y,COLORS.powerShield,22);if(this.onPowerUp)this.onPowerUp("SHIELD +1")}else{const gained=250*this.combo;this.score+=gained;SkyAudio.powerup();this.particles.burst(pu.x,pu.y,COLORS.powerStar,22);if(this.onScore)this.onScore(this.score,this.combo,this.comboTimer);if(this.onPowerUp)this.onPowerUp("+"+gained+" POINTS")}}
  _playerHit(){const p=this.player,result=p.takeHit();if(result==="shield"){SkyAudio.shield();this.particles.ring(p.x,p.y,COLORS.powerShield);return}this.combo=1;this.comboTimer=0;this.flash=.3;SkyAudio.playerHit();this.particles.explosion(p.x,p.y,COLORS.player,26,1.3);if(this.onScore)this.onScore(this.score,this.combo,this.comboTimer);if(!p.alive){SkyAudio.gameOver();this.particles.explosion(p.x,p.y,COLORS.player,50,2);this._endGame()}else if(this.onPlayerHit)this.onPlayerHit(p.lives)}
  _endGame(){this.setState("gameover");if(this.onGameOver)this.onGameOver(this.score,this.wave)}
  draw(){const ctx=this.ctx;ctx.clearRect(0,0,this.width,this.height);this.background.draw(ctx,this.time);for(const p of this.powerups)p.draw(ctx);for(const e of this.enemies)e.draw(ctx);for(const b of this.bullets)b.draw(ctx);if(this.player.alive&&this.state!=="menu")this.player.draw(ctx,this.time);this.particles.draw(ctx);if(this.flash>0){ctx.fillStyle=`rgba(239,71,111,${this.flash*.35})`;ctx.fillRect(0,0,this.width,this.height)}}
}
