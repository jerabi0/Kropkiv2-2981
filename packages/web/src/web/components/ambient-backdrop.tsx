import { useEffect, useRef } from "react";

type Palette = { top: string; mid: string; low: string; colors: string[]; kind: "petal" | "star" | "bubble" | "ember" | "leaf" };
type Particle = { x:number; y:number; vx:number; vy:number; radius:number; depth:number; phase:number; spin:number; alpha:number; color:string; kind:Palette["kind"] };

const PALETTES: Record<number, Palette> = {
  0:{top:"#06101e",mid:"#102b45",low:"#070d1b",colors:["#4ff3ff","#ff62e7","#b8fbff"],kind:"star"},
  1:{top:"#180907",mid:"#512016",low:"#10070a",colors:["#ff7438","#ffc363","#ffe7a0"],kind:"ember"},
  2:{top:"#061522",mid:"#17465b",low:"#07111e",colors:["#d5f4ff","#a8dcf5","#ffffff"],kind:"star"},
  3:{top:"#0a1028",mid:"#20234e",low:"#070b1b",colors:["#b5d5ff","#a891ff","#fff2b1"],kind:"star"},
  4:{top:"#100a1c",mid:"#302043",low:"#090b18",colors:["#c99bff","#ff78bd","#a6f2da"],kind:"star"},
  5:{top:"#03101f",mid:"#07506a",low:"#031421",colors:["#7bd9ff","#d4f7ff","#53a8e5"],kind:"bubble"},
  6:{top:"#081a16",mid:"#25412c",low:"#08120f",colors:["#b1d985","#e2cd82","#a5c8a0"],kind:"leaf"},
  7:{top:"#1b120b",mid:"#50351e",low:"#120d09",colors:["#e7b56d","#f5d89b","#bd8050"],kind:"leaf"},
  8:{top:"#191407",mid:"#51401c",low:"#100d08",colors:["#ffe8a0","#fff5d0","#f2c766"],kind:"star"},
  9:{top:"#091a10",mid:"#27462a",low:"#07120d",colors:["#f4d58b","#98d977","#d8e9a0"],kind:"leaf"},
  10:{top:"#030616",mid:"#111c48",low:"#080b20",colors:["#9b8cff","#7cecff","#f5f1ff"],kind:"star"},
  11:{top:"#160609",mid:"#542016",low:"#10070a",colors:["#ff6847","#ffc06b","#ffedbc"],kind:"ember"},
  12:{top:"#1b0b1c",mid:"#48203e",low:"#100916",colors:["#ffc6dc","#ff8fb5","#ffe2ed"],kind:"petal"},
  13:{top:"#1d160d",mid:"#594127",low:"#120e09",colors:["#e7bd7b","#f2d7a0","#c28e57"],kind:"leaf"},
  14:{top:"#081810",mid:"#1c3828",low:"#07120d",colors:["#a9d879","#d5ed9a","#a78bd8"],kind:"leaf"},
};

export function AmbientBackdrop({terrain,enabled}:{terrain:number;enabled:boolean}) {
  const canvasRef=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=canvasRef.current;
    const ctx=canvas?.getContext("2d",{alpha:true});
    const palette=PALETTES[terrain] ?? PALETTES[0]!;
    if(!canvas || !ctx || !enabled) return;
    let width=0,height=0,frame=0,last=0,disposed=false,compact=false;
    let particles:Particle[]=[];
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const resize=()=>{
      width=window.innerWidth;height=window.innerHeight;
      compact=width<680;
      const ratio=Math.min(window.devicePixelRatio||1,compact?1.2:1.5);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      const baseCount=Math.max(36,Math.min(110,Math.round(width*height/11500)));
      const count=compact?Math.max(18,Math.round(baseCount*.55)):baseCount;
      particles=Array.from({length:count},(_,i)=>{
        const depth=i%3,scale=.42+depth*.43;
        const pick=(n:number)=>{const v=Math.sin((i+1)*127.1+n*311.7)*43758.5453;return v-Math.floor(v);};
        const kind=palette.kind;
        return {x:pick(1)*width,y:pick(2)*height,vx:(pick(3)-.5)*.24*scale,vy:(kind==="ember"?-.16:kind==="petal"?.18:kind==="leaf"?.08:.1)*scale+pick(4)*.12*scale,radius:(.8+pick(5)*2.2)*scale,depth,phase:pick(6)*Math.PI*2,spin:(pick(7)-.5)*.012,alpha:.18+pick(8)*.38,color:palette.colors[Math.floor(pick(9)*palette.colors.length)]!,kind};
      });
    };
    const render=(time:number)=>{
      const gradient=ctx.createLinearGradient(0,0,0,height);
      gradient.addColorStop(0,palette.top);gradient.addColorStop(.52,palette.mid);gradient.addColorStop(1,palette.low);
      ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
      const glow=ctx.createRadialGradient(width*.5,height*.32,0,width*.5,height*.32,Math.max(width,height)*.72);
      glow.addColorStop(0,"#8bdcff12");glow.addColorStop(1,"#02061100");
      ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
      for(const p of particles){
        const parallax=p.depth;
        const x=p.x+Math.sin(time*.00012+p.phase)*8*parallax;
        const y=p.y+Math.cos(time*.0001+p.phase)*5*parallax;
        ctx.save();ctx.globalAlpha=p.alpha;ctx.shadowColor=p.color;ctx.shadowBlur=compact?2+p.depth*2:5+p.depth*5;ctx.fillStyle=p.color;ctx.strokeStyle=p.color;
        if(p.kind==="petal"||p.kind==="leaf"){
          ctx.translate(x,y);ctx.rotate(p.phase+time*p.spin);
          ctx.beginPath();ctx.ellipse(0,0,p.radius*.55,p.radius*1.45,0,0,Math.PI*2);ctx.fill();
          ctx.globalAlpha*=.55;ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(0,-p.radius);ctx.lineTo(0,p.radius);ctx.stroke();
        }else if(p.kind==="bubble"){
          ctx.beginPath();ctx.arc(x,y,p.radius*1.25,0,Math.PI*2);ctx.stroke();
          ctx.globalAlpha*=.65;ctx.beginPath();ctx.arc(x-p.radius*.4,y-p.radius*.45,Math.max(.4,p.radius*.2),0,Math.PI*2);ctx.fill();
        }else if(p.kind==="ember"){
          ctx.beginPath();ctx.arc(x,y,p.radius*.65,0,Math.PI*2);ctx.fill();
          ctx.globalAlpha*=.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.vx*28,y-p.vy*28);ctx.stroke();
        }else{
          ctx.beginPath();ctx.arc(x,y,p.radius*.55,0,Math.PI*2);ctx.fill();
          if(p.depth>1){ctx.globalAlpha*=.55;ctx.beginPath();ctx.moveTo(x-p.radius*2,y);ctx.lineTo(x+p.radius*2,y);ctx.moveTo(x,y-p.radius*2);ctx.lineTo(x,y+p.radius*2);ctx.stroke();}
        }
        ctx.restore();
      }
    };
    const tick=(time:number)=>{
      if(disposed||document.hidden||reduced.matches)return;
      frame=requestAnimationFrame(tick);
      if(time-last<30)return;
      const delta=Math.min(2,(time-last)/16.67||1);last=time;
      for(const p of particles){
        p.phase+=p.spin*delta;p.x+=p.vx*delta;p.y+=p.vy*delta;
        if(p.x<-24)p.x=width+18;if(p.x>width+24)p.x=-18;
        if(p.y<-24)p.y=height+18;if(p.y>height+24)p.y=-18;
      }
      render(time);
    };
    const sync=()=>{cancelAnimationFrame(frame);if(!document.hidden&&!reduced.matches){last=performance.now();frame=requestAnimationFrame(tick);}};
    resize();render(performance.now());
    window.addEventListener("resize",resize,{passive:true});
    document.addEventListener("visibilitychange",sync);
    reduced.addEventListener("change",sync);
    if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
    return ()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener("resize",resize);document.removeEventListener("visibilitychange",sync);reduced.removeEventListener("change",sync);ctx.clearRect(0,0,width,height);};
  },[terrain,enabled]);
  if(!enabled)return null;
  return <canvas ref={canvasRef} className="ambient-backdrop" aria-hidden="true"/>;
}
