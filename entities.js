// ===== SkyWard Entities =====
const COLORS={player:"#4cc9f0",playerAccent:"#7b5cff",drone:"#ef476f",dart:"#ffd166",tank:"#a06bff",bullet:"#7df9ff",enemyBullet:"#ff8fa3",powerWeapon:"#ffd166",powerShield:"#06d6a0",powerStar:"#4cc9f0"};
class Player {
  constructor(w,h){this.width=w;this.height=h;this.w=40;this.h=46;this.x=w/2;this.y=h-120;this.speed=420;this.lives=3;this.shield=0;this.weaponLevel=1;this.fireCooldown=0;this.fireRate=.18;this.invincible=0;this.alive=true;this.trailTimer=0}
  reset(){this.x=this.width/2;this.y=this.height-120;this.lives=3;this.shield=0;this.weaponLevel=1;this.fireCooldown=0;this.invincible=0;this.alive=true;this.trailTimer=0}
  update(dt,input){const m=input.getMovement();this.x+=m.x*this.speed*dt;this.y+=m.y*this.speed*dt;const margin=16;this.x=Math.max(margin+this.w/2,Math.min(this.width-margin-this.w/2,this.x));this.y=Math.max(margin+this.h/2,Math.min(this.height-margin-this.h/2,this.y));if(this.invincible>0)this.invincible=Math.max(0,this.invincible-dt);if(this.fireCooldown>0)this.fireCooldown-=dt;this.trailTimer-=dt;if(this.trailTimer<=0){this.trailTimer=.02;return true}return false}
  canFire(){return this.fireCooldown<=0}
  fire(){this.fireCooldown=this.fireRate;const out=[],v=-720;if(this.weaponLevel>=3){out.push({x:this.x-16,y:this.y-14,vx:-60,vy:v,dmg:1},{x:this.x+16,y:this.y-14,vx:60,vy:v,dmg:1},{x:this.x,y:this.y-20,vx:0,vy:v-60,dmg:1})}else if(this.weaponLevel===2){out.push({x:this.x-10,y:this.y-16,vx:0,vy:v,dmg:1},{x:this.x+10,y:this.y-16,vx:0,vy:v,dmg:1})}else out.push({x:this.x,y:this.y-18,vx:0,vy:v,dmg:1});return out}
  takeHit(){if(this.invincible>0)return false;if(this.shield>0){this.shield--;this.invincible=1.2;return"shield"}this.lives--;this.invincible=2;if(this.lives<=0)this.alive=false;return"hit"}
  draw(ctx,time){
    if(this.invincible>0&&Math.floor(time*12)%2===0)ctx.globalAlpha=.35;
    const x=this.x,y=this.y,glow=.6+.4*Math.sin(time*20);ctx.globalAlpha=(ctx.globalAlpha===.35?.35:1)*glow;
    const eg=ctx.createRadialGradient(x,y+22,2,x,y+22,18);eg.addColorStop(0,"rgba(76,201,240,.9)");eg.addColorStop(1,"rgba(76,201,240,0)");ctx.fillStyle=eg;ctx.beginPath();ctx.arc(x,y+22,18,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle=COLORS.player;ctx.beginPath();ctx.moveTo(x,y-24);ctx.lineTo(x+20,y+4);ctx.lineTo(x+12,y+22);ctx.lineTo(x-12,y+22);ctx.lineTo(x-20,y+4);ctx.closePath();ctx.fill();
    ctx.fillStyle="#0a0e2a";ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(x+6,y+6);ctx.lineTo(x-6,y+6);ctx.closePath();ctx.fill();
    ctx.fillStyle=COLORS.playerAccent;ctx.beginPath();ctx.moveTo(x-20,y+4);ctx.lineTo(x-30,y+16);ctx.lineTo(x-12,y+14);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(x+20,y+4);ctx.lineTo(x+30,y+16);ctx.lineTo(x+12,y+14);ctx.closePath();ctx.fill();
    if(this.shield>0){ctx.strokeStyle="rgba(6,214,160,.85)";ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,34,0,Math.PI*2);ctx.stroke();ctx.fillStyle="rgba(6,214,160,.12)";ctx.beginPath();ctx.arc(x,y,34,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
  }
}
class Bullet {
  constructor(x,y,vx,vy,dmg,from){this.x=x;this.y=y;this.vx=vx;this.vy=vy;this.dmg=dmg;this.from=from;this.r=from==="player"?4:5;this.alive=true}
  update(dt){this.x+=this.vx*dt;this.y+=this.vy*dt}
  draw(ctx){ctx.fillStyle=this.from==="player"?COLORS.bullet:COLORS.enemyBullet;ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(this.x,this.y,this.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
}
class Enemy {
  constructor(type,x,y,width,height,difficulty){
    this.type=type;this.x=x;this.y=y;this.width=width;this.height=height;this.alive=true;this.baseY=y;this.time=Math.random()*10;this.shootTimer=1+Math.random()*2;this.difficulty=difficulty;
    if(type==="drone"){this.w=34;this.h=30;this.hp=1;this.speed=90+30*difficulty;this.sway=1.5;this.score=100;this.color=COLORS.drone}
    else if(type==="dart"){this.w=26;this.h=34;this.hp=1;this.speed=260+60*difficulty;this.sway=0;this.score=200;this.color=COLORS.dart;this.dive=false}
    else{this.w=52;this.h=46;this.hp=4+difficulty;this.maxHp=this.hp;this.speed=40+10*difficulty;this.sway=.6;this.score=350;this.color=COLORS.tank;this.shootTimer=.8}
  }
  update(dt,player){this.time+=dt;if(this.type==="drone"){this.y+=this.speed*dt;this.x+=Math.sin(this.time*2)*this.sway*60*dt}else if(this.type==="dart"){if(!this.dive&&this.y<this.height*.4){this.y+=this.speed*dt;this.x+=Math.sin(this.time*3)*40*dt}else{this.dive=true;const dx=player.x-this.x,dy=player.y-this.y,len=Math.hypot(dx,dy)||1,sp=this.speed*1.6;this.x+=dx/len*sp*dt;this.y+=dy/len*sp*dt}}else{this.y+=this.speed*dt;this.x+=Math.sin(this.time*1.2)*this.sway*40*dt;this.shootTimer-=dt}}
  canShoot(){return this.type==="tank"&&this.shootTimer<=0}
  fire(){this.shootTimer=2+Math.random()*1.5;return{x:this.x,y:this.y+this.h/2,vx:0,vy:220}}
  takeHit(dmg){this.hp-=dmg;if(this.hp<=0){this.alive=false;return true}return false}
  draw(ctx){
    const x=this.x,y=this.y;ctx.fillStyle=this.color;
    if(this.type==="drone"){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(this.time*3)*.15);ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(17,10);ctx.lineTo(0,4);ctx.lineTo(-17,10);ctx.closePath();ctx.fill();ctx.fillStyle="rgba(10,14,42,.7)";ctx.beginPath();ctx.arc(0,-2,4,0,Math.PI*2);ctx.fill();ctx.restore()}
    else if(this.type==="dart"){ctx.beginPath();ctx.moveTo(x,y+17);ctx.lineTo(x+13,y-12);ctx.lineTo(x,y-4);ctx.lineTo(x-13,y-12);ctx.closePath();ctx.fill();ctx.fillStyle="#0a0e2a";ctx.beginPath();ctx.arc(x,y+6,3.5,0,Math.PI*2);ctx.fill()}
    else{ctx.beginPath();ctx.moveTo(x,y-23);ctx.lineTo(x+26,y-8);ctx.lineTo(x+20,y+20);ctx.lineTo(x-20,y+20);ctx.lineTo(x-26,y-8);ctx.closePath();ctx.fill();ctx.fillStyle="rgba(10,14,42,.6)";ctx.beginPath();ctx.arc(x,y+2,8,0,Math.PI*2);ctx.fill();const ratio=Math.max(0,this.hp/(this.maxHp||5));ctx.fillStyle="rgba(255,255,255,.2)";ctx.fillRect(x-22,y-30,44,4);ctx.fillStyle="#06d6a0";ctx.fillRect(x-22,y-30,44*ratio,4)}
  }
}
class PowerUp {
  constructor(type,x,y){this.type=type;this.x=x;this.y=y;this.vy=70;this.r=14;this.time=Math.random()*5;this.alive=true;this.color=COLORS["power"+(type==="weapon"?"Weapon":type==="shield"?"Shield":"Star")]}
  update(dt){this.time+=dt;this.y+=this.vy*dt;this.x+=Math.sin(this.time*2)*30*dt}
  draw(ctx){const pulse=1+.15*Math.sin(this.time*5);ctx.fillStyle=this.color;ctx.shadowColor=this.color;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(this.x,this.y,this.r*pulse,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#0a0e2a";ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(this.type==="weapon"?"W":this.type==="shield"?"S":"★",this.x,this.y+1)}
}
