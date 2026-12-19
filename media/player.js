(()=>{
 const $=s=>document.querySelector(s);
 const xp=$('#xp'),pass=$('#passport'),toast=$('#unlock'),toggle=$('#notices');
 const key='nk.player.v1';
 let saved={},persistent=true,timer;
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{persistent=false}
 const done=new Set(saved.done||[]), seen=new Set(saved.seen||[]), visited=new Set(saved.visited||[]);
 let notify=saved.notify!==false;
 const sections=[...document.querySelectorAll('main section[id]')];
 const quests=[...document.querySelectorAll('#picker button')];
 const badges=[
  ['welcome','Karibu Nairobi',10,'Arrive in Nairobi.','#top','✦'],
  ['quests','Curious Explorer',20,'Open all four case studies.','#quests','◆'],
  ['film','Film Buff',15,'Watch a video to the end.','#video','▶'],
  ['art','Art Collector',15,'Open a poster in the gallery.','#graphics','✿'],
  ['ride','Frequent Traveller',10,'Catch the yellow matatu.','#top','➜'],
  ['secret','Midnight Express',10,'Catch the matatu under the crescent moon.','#top','☾'],
  ['tour','Completionist',20,'Visit every section.','#top','★']
 ];
 function save(){
   try{localStorage.setItem(key,JSON.stringify({done:[...done],seen:[...seen],visited:[...visited],notify}))}catch{persistent=false}
 }
 function draw(){
   const total=badges.reduce((n,[id,,points])=>n+(done.has(id)?points:0),0);
   xp.querySelector('b').textContent=total+' XP';
   xp.style.setProperty('--earned',total+'%');
   xp.setAttribute('aria-label','Open achievements, '+total+' of 100 XP');
   $('#scoreline').textContent=total+' / 100 XP   ·   '+(total===100?'Nairobi legend':done.size+' of '+badges.length+' unlocked');
   pass.querySelector('progress').value=total;
   $('#badges').replaceChildren(...badges.map(([id,name,value,hint,href,icon])=>{
     const got=done.has(id),li=document.createElement('li'),link=document.createElement('a');
     if(id==='tour'&&!got){
       const next=sections.find(s=>!visited.has(s.id));
       if(next)href='#'+next.id;
       hint+=' '+visited.size+'/'+sections.length;
     }
     if(id==='quests'&&!got)hint+=' '+seen.size+'/4';
     if(id==='secret'&&!got){name='Secret stop';hint='Look for a late-night ride.'}
     link.href=href;link.className=got?'won':'';
     link.innerHTML='<i aria-hidden="true">'+icon+'</i><span><strong>'+name+'</strong><small>'+hint+'</small></span><b>'+(got?'✓ ':'+')+value+' XP</b>';
     link.setAttribute('aria-label',name+', '+(got?'unlocked':'locked')+', '+value+' XP. '+hint);
     link.onclick=()=>pass.close();
     li.append(link);return li;
   }));
   $('#saveNote').textContent=persistent?'Progress saved in this browser.':'Progress lasts for this visit.';
   toggle.setAttribute('aria-pressed',String(notify));
   toggle.textContent='Notifications '+(notify?'on':'off');
 }
 function award(...ids){
   const fresh=badges.filter(([id])=>ids.includes(id)&&!done.has(id));
   fresh.forEach(([id])=>done.add(id));save();
   if(!fresh.length)return;
   draw();
   if(!notify||ids.includes('welcome'))return;
   toast.textContent='★ '+fresh.map(([,name])=>name).join(' + ')+'  ·  +'+fresh.reduce((n,[,,v])=>n+v,0)+' XP';
   clearTimeout(timer);timer=setTimeout(()=>toast.textContent='',3500);
 }
 xp.onclick=()=>{draw();pass.showModal()};
 toggle.onclick=()=>{notify=!notify;save();draw();toast.textContent=''};
 award('welcome');draw();
 $('.matatu').addEventListener('click',()=>award('ride',$('.scene').dataset.sky==='night'?'secret':''));
 document.querySelectorAll('#reel video').forEach(v=>v.addEventListener('ended',()=>award('film')));
 const gallery=document.querySelector('.gbox');
 if(gallery)new MutationObserver(()=>{if(gallery.open)award('art')}).observe(gallery,{attributes:true,attributeFilter:['open']});
 function recordQuest(){
   const i=quests.findIndex(b=>b.getAttribute('aria-pressed')==='true');
   if(i>=0)seen.add(i);
   if(seen.size===quests.length)award('quests');else save();
 }
 quests.forEach(b=>b.addEventListener('click',recordQuest));
 const watch=new IntersectionObserver(entries=>{
   for(const e of entries){
     if(!e.isIntersecting)continue;
     if(e.target.id==='picker'){recordQuest();continue}
     visited.add(e.target.id);watch.unobserve(e.target);
     if(sections.every(s=>visited.has(s.id)))award('tour');else save();
   }
 },{rootMargin:'-75px 0px -12% 0px'});
 sections.forEach(s=>watch.observe(s));watch.observe($('#picker'));
})();
