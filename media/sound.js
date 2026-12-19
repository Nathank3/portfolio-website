/* Original synthesized rhythm and wildlife soundscapes. Audio starts only on selection. */
function startSoundMenu(scene,button){
 const menu=document.querySelector('#sounds');
 const options=[...menu.querySelectorAll('button')];
 let ctx,master,noise,interval,mode='off',step,next;
 const close=()=>{menu.hidden=true;button.setAttribute('aria-expanded','false')};
 button.onclick=()=>{
   if(!menu.hidden)return close();
   menu.hidden=false;button.setAttribute('aria-expanded','true');
   options.find(b=>b.dataset.track===mode).focus({preventScroll:true});
 };
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!button.contains(e.target))close()});
 menu.onkeydown=e=>{if(e.key==='Escape'){close();button.focus()}};
 menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget)&&e.relatedTarget!==button)close()});
 function voice(source,t,len,gain,attack=.005){
   const env=ctx.createGain();
   env.gain.setValueAtTime(0,t);
   env.gain.linearRampToValueAtTime(gain,t+attack);
   env.gain.exponentialRampToValueAtTime(.00001,t+len);
   env.gain.setValueAtTime(0,t+len+.005);
   source.connect(env).connect(master);
 }
 function pitch(t,start,end,len,gain,type='sine',attack){
   const osc=ctx.createOscillator();
   osc.type=type;osc.frequency.setValueAtTime(start,t);
   osc.frequency.exponentialRampToValueAtTime(end,t+len*.68);
   voice(osc,t,len,gain,attack);osc.start(t);osc.stop(t+len+.02);
 }
 function air(t,hz,len,gain,attack=.003,q=.7){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
   src.connect(filter);voice(filter,t,len,gain,attack);
   src.start(t,Math.random());src.stop(t+len+.02);
 }
 function doba(t,n){
   // Sixteenth-note swing, alternating kick patterns and offbeat bass.
   const i=n%16,bar=Math.floor(n/16)%4;
   t+=i%2?.017:0;
   if((bar%2?[0,3,6,10,14]:[0,3,7,10]).includes(i)){
     pitch(t,135,48,.19,.37);pitch(t+.055,52,45,.26,.18);
     air(t,2100,.023,.085);
   }
   if(i===4||i===12){
     for(let j=0;j<3;j++)air(t+.012*j,1600+j*220,j===2?.17:.04,.16);
     pitch(t,214,156,.085,.08);
   }
   if(i%2===0||i===7||i===15)air(t,7200,i%4===2?.115:.054,i%4===2?.075:.036);
   if([2,5,9,11,15].includes(i)){
     const f=i===5||i===11?260:340;
     pitch(t,f*1.23,f,.12,.085);pitch(t,f*1.59,f*1.55,.08,.026);
   }
   const root=[55,65.406,49,41.203][bar];
   if([0,3,6,10,13].includes(i)){
     const f=root*(i===6?2:i===13?1.5:1);
     pitch(t+.028,f,f,.36,.19,'triangle',.016);
     pitch(t+.028,f*2,f*2,.25,.05);
   }
   if(bar===3&&i>=13)air(t,1000,.052,.055);
 }
 function savanna(t,n){
   const dark=scene.dataset.sky==='night';
   air(t,260+Math.random()*210,6,.16,1.65);
   air(t+.22,1300,4,.027,1.4);
   if(dark){
     for(let i=0;i<4;i++)for(let j=0;j<4;j++){
       const hz=3700+Math.random()*65;
       pitch(t+i*.48+j*.037,hz,hz+45,.032,.006);
     }
   }else if(Math.random()>.36){
     const f=1150+Math.random()*850;
     for(let i=0;i<(n%3)+2;i++){
       const when=t+.3+i*.245;
       pitch(when,f*.8,f*1.29,.105,.017,'sine',.033);
       pitch(when+.071,f*1.29,f*.87,.135,.012,'sine',.012);
     }
   }
 }
 function schedule(){
   if(ctx.currentTime>next+.3)next=ctx.currentTime+.03;
   while(next<ctx.currentTime+.18){
     if(mode==='doba'){doba(next,step++);next+=60/102/4}
     else{savanna(next,step++);next+=1.85+Math.random()*.4}
   }
 }
 function select(value){
   clearInterval(interval);
   if(master){
     const old=master;
     old.gain.setTargetAtTime(0,ctx.currentTime,.025);
     setTimeout(()=>old.disconnect(),200);master=null;
   }
   mode=value;
   if(mode!=='off'){
     ctx??=new AudioContext();ctx.resume();
     if(!noise){
       noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
       const data=noise.getChannelData(0);
       for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
     }
     master=ctx.createGain();master.connect(ctx.destination);master.gain.value=mode==='doba'?.54:.78;
     step=0;next=ctx.currentTime+.04;schedule();interval=setInterval(schedule,60);
   }else if(ctx)setTimeout(()=>{if(mode==='off')ctx.suspend()},250);
   options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===mode)));
   button.dataset.playing=String(mode!=='off');
   button.title=button.ariaLabel='Sound · '+options.find(b=>b.dataset.track===mode).textContent;
 }
 for(const b of options)b.onclick=()=>{select(b.dataset.track);close();button.focus({preventScroll:true})};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode!=='off')select('off')});
 if(!window.AudioContext)button.hidden=true;
}
