const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The latest absolute scroll position is the only target; wheel deltas never queue.
export class ScrollMotion {
 constructor(position=0){this.reset(position);}
 reset(position=0){this.position=clamp(position,0,1);this.velocity=0;this.target=this.position;}
 get settled(){return Math.abs(this.target-this.position)<.00005&&Math.abs(this.velocity)<.0005;}
 step(target,elapsed){
  this.target=clamp(target,0,1);
  // Substeps keep braking stable at low refresh rates and after a main-thread stall.
  let time=clamp(elapsed,0,.05);
  while(time>0){const dt=Math.min(time,1/240);time-=dt;
   const distance=this.target-this.position;
   // Slow down the initial orientation handoff and the rear-to-display rotation.
   const limit=this.position<.075?.12:(this.position>.565&&this.position<.71?.20:.55);
   const desired=clamp(distance*12,-limit,limit);
   this.velocity+=clamp(desired-this.velocity,-3*dt,3*dt);
   const next=this.position+this.velocity*dt;
   if((distance>0&&next>=this.target)||(distance<0&&next<=this.target)){
    this.position=this.target;this.velocity=0;
   }else{this.position=clamp(next,0,1);if(this.position===0||this.position===1)this.velocity=0;}
   if(Math.abs(this.target-this.position)<.00005&&Math.abs(this.velocity)<.0005){this.position=this.target;this.velocity=0;}
  }
  return this.position;
 }
}

