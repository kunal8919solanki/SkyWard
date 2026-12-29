// ===== SkyWard Particle System & Background =====
class ParticleSystem {
  constructor(){this.particles=[];this.maxParticles=600}
  spawn(p){if(this.particles.length>=this.maxParticles)this.particles.shift();this.particles.push(p)}
  explosion(x,y,color,count=22,power=1){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=(60+Math.random()*180)*power,l=.5+Math.random()*.5;this.spawn({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:l,maxLife:l,size:2+Math.random()*3.5*power,color,type:"spark"})}}
  ring(x,y,color,count=14){for(let i=0;i<count;i++){const a=i/count*Math.PI*2,l=.4;this.spawn({x,y,vx:Math.cos(a)*160,vy:Math.sin(a)*160,life:l,maxLife:l,size:3,color,type:"ring"})}}
  trail(x,y,color){this.spawn({x:x+(Math.random()-.5)*6,y:y+8,vx:(Math.random()-.5)*20,vy:60+Math.random()*40,life:.35,maxLife:.35,size:3+Math.random()*3,color,type:"trail"})}
  burst(x,y,color,count=18){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*120,l=.6+Math.random()*.4;this.spawn({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:l,maxLife:l,size:2+Math.random()*3,color,type:"spark"})}}
  update(dt){for(let i=this.particles.length-1;i>=0;i--){const p=this.particles[i];p.life-=dt;if(p.life<=0){this.particles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-1.8*dt;p.vy*=1-1.8*dt;if(p.type==="trail")p.vy+=40*dt}}
  draw(ctx){for(const p of this.particles){const t=p.life/p.maxLife;ctx.globalAlpha=Math.max(0,t);ctx.fillStyle=p.color;if(p.type==="ring"){ctx.strokeStyle=p.color;ctx.lineWidth=2.5*t;ctx.beginPath();ctx.arc(p.x,p.y,(1-t)*26+4,0,Math.PI*2);ctx.stroke()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.size*(.4+t*.6),0,Math.PI*2);ctx.fill()}}ctx.globalAlpha=1}
  clear(){this.particles.length=0}
}
class SkyBackground {
  constructor(width,height){this.width=width;this.height=height;this.stars=[];this.clouds=[];for(let i=0;i<70;i++)this.stars.push({x:Math.random()*width,y:Math.random()*height,r:.5+Math.random()*1.6,tw:.5+Math.random()*.5,phase:Math.random()*Math.PI*2});for(let i=0;i<8;i++)this.clouds.push({x:Math.random()*width,y:Math.random()*height,w:90+Math.random()*160,speed:8+Math.random()*18,alpha:.05+Math.random()*.08,puffs:3+Math.floor(Math.random()*3)})}
  resize(w,h){this.width=w;this.height=h}
  update(dt){for(const s of this.stars){s.y+=14*dt;if(s.y>this.height){s.y=-4;s.x=Math.random()*this.width}}for(const c of this.clouds){c.x-=c.speed*dt;if(c.x+c.w<0){c.x=this.width+c.w;c.y=Math.random()*this.height}}}
  draw(ctx,time){
    const g=ctx.createLinearGradient(0,0,0,this.height);g.addColorStop(0,"#0a0e2a");g.addColorStop(.55,"#141a4a");g.addColorStop(1,"#0d1236");ctx.fillStyle=g;ctx.fillRect(0,0,this.width,this.height);
    for(const s of this.stars){ctx.globalAlpha=.4+.6*(.5+.5*Math.sin(time*s.tw+s.phase));ctx.fillStyle="#dce6ff";ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
    ctx.fillStyle="#bcd0ff";for(const c of this.clouds){ctx.globalAlpha=c.alpha;for(let i=0;i<c.puffs;i++){const x=c.x+i*(c.w/c.puffs),y=c.y+Math.sin(i*1.7)*10;ctx.beginPath();ctx.arc(x,y,c.w/(c.puffs+1),0,Math.PI*2);ctx.fill()}}ctx.globalAlpha=1;
  }
}
