// ===== SkyWard Input Manager =====
class InputManager {
  constructor(canvas){
    this.canvas=canvas;this.keys=new Set();this.moveX=0;this.moveY=0;this.firing=true;
    this.controlMode="touch";this.isTouchDevice=window.matchMedia("(pointer: coarse)").matches;
    this.joystickEl=document.getElementById("joystick");this.joystickKnob=document.getElementById("joystick-knob");
    this.touchControlsEl=document.getElementById("touch-controls");this.joystickActive=false;
    this.joystickCenter={x:0,y:0};this.joystickRadius=44;
    this._bindKeyboard();this._bindJoystick();this._bindMouseDrag();this.setMode(this.isTouchDevice?"touch":"keyboard");
  }
  setMode(mode){this.controlMode=mode==="touch"?"touch":"keyboard";if(this.touchControlsEl)this.touchControlsEl.classList.toggle("hidden",this.controlMode!=="touch")}
  _bindKeyboard(){
    window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();this.keys.add(e.code);if(e.code==="Space")this.firing=true});
    window.addEventListener("keyup",e=>{this.keys.delete(e.code);if(e.code==="Space")this.firing=false});
    window.addEventListener("blur",()=>{this.keys.clear();this.moveX=0;this.moveY=0;this.firing=true;this._resetKnob()});
  }
  _bindJoystick(){
    if(!this.joystickEl||!this.joystickKnob)return;
    const updateKnob=()=>{if(!this.joystickActive)return;const dx=this.moveX*this.joystickRadius,dy=this.moveY*this.joystickRadius;this.joystickKnob.style.transform=`translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`};
    const point=e=>{const t=e.changedTouches&&e.changedTouches[0]||e.touches&&e.touches[0];return t?{x:t.clientX,y:t.clientY}:null};
    const start=e=>{const t=point(e);if(!t)return;const r=this.joystickEl.getBoundingClientRect();this.joystickCenter={x:r.left+r.width/2,y:r.top+r.height/2};this.joystickActive=true;this._setJoystickFromPoint(t.x,t.y);updateKnob();e.preventDefault()};
    const move=e=>{if(!this.joystickActive)return;const t=point(e);if(!t)return;this._setJoystickFromPoint(t.x,t.y);updateKnob();e.preventDefault()};
    const end=e=>{this.joystickActive=false;this.moveX=0;this.moveY=0;this._resetKnob();if(e)e.preventDefault()};
    this.joystickEl.addEventListener("touchstart",start,{passive:false});this.joystickEl.addEventListener("touchmove",move,{passive:false});
    this.joystickEl.addEventListener("touchend",end,{passive:false});this.joystickEl.addEventListener("touchcancel",end,{passive:false});
    this.joystickEl.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")return;});
  }
  _resetKnob(){if(this.joystickKnob)this.joystickKnob.style.transform="translate(-50%, -50%)"}
  _setJoystickFromPoint(px,py){
    let dx=px-this.joystickCenter.x,dy=py-this.joystickCenter.y,len=Math.hypot(dx,dy);
    if(len>this.joystickRadius){dx=dx/len*this.joystickRadius;dy=dy/len*this.joystickRadius}
    this.moveX=dx/this.joystickRadius;this.moveY=dy/this.joystickRadius;
  }
  _bindMouseDrag(){
    let dragging=false,last={x:0,y:0};
    const down=e=>{if(e.button!==undefined&&e.button!==0)return;dragging=true;last={x:e.clientX,y:e.clientY}};
    const move=e=>{if(!dragging)return;const dx=e.clientX-last.x,dy=e.clientY-last.y;last={x:e.clientX,y:e.clientY};this.moveX=Math.max(-1,Math.min(1,dx/30));this.moveY=Math.max(-1,Math.min(1,dy/30))};
    const up=()=>{dragging=false;this.moveX=0;this.moveY=0};
    this.canvas.addEventListener("mousedown",down);window.addEventListener("mousemove",move);window.addEventListener("mouseup",up);
    this.canvas.addEventListener("touchstart",e=>{if(e.target.closest&&e.target.closest("#joystick"))return;const t=e.touches[0];if(!t)return;dragging=true;last={x:t.clientX,y:t.clientY};e.preventDefault()},{passive:false});
    this.canvas.addEventListener("touchmove",e=>{if(!dragging)return;const t=e.touches[0];if(!t)return;const dx=t.clientX-last.x,dy=t.clientY-last.y;last={x:t.clientX,y:t.clientY};this.moveX=Math.max(-1,Math.min(1,dx/30));this.moveY=Math.max(-1,Math.min(1,dy/30));e.preventDefault()},{passive:false});
    this.canvas.addEventListener("touchend",up,{passive:false});this.canvas.addEventListener("touchcancel",up,{passive:false});
  }
  getMovement(){
    if(this.controlMode==="keyboard"){let x=0,y=0;if(this.keys.has("ArrowLeft")||this.keys.has("KeyA"))x--;if(this.keys.has("ArrowRight")||this.keys.has("KeyD"))x++;if(this.keys.has("ArrowUp")||this.keys.has("KeyW"))y--;if(this.keys.has("ArrowDown")||this.keys.has("KeyS"))y++;return{x,y}}
    return{x:this.moveX,y:this.moveY};
  }
  isFiring(){return this.controlMode==="touch"||this.firing}
  reset(){this.moveX=0;this.moveY=0;this.firing=true;this.joystickActive=false;this._resetKnob()}
}
