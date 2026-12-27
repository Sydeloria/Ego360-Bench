(()=>{
const $=s=>document.querySelector(s);
const tasks=[
 ['Perception','cook','Which appliance is directly above the covered wok?',['A range hood','A microwave','A wall fan'],0,'The dark hood sits above the wok on the right side of the panorama.'],
 ['Spatial reasoning','look','Facing the window in the panorama, which way would you turn to see the view on the right?',['Straight ahead','To the left','To the right'],2,'The two views share a camera center. Turning right brings the covered wok into view.'],
 ['Motion','desk0','Which wrist moves down toward the desk in the last frame?',['The left wrist','The right wrist','Both wrists equally'],1,'The right hand moves down onto the book while the left hand stays near the cup.'],
 ['Activity','wash','What can you confirm from these three moments?',['All the fruit has been washed','One fruit is being washed','The basin has been emptied'],1,'The last frame shows one fruit under running water. The other fruit is out of view.']
];
let index=0,answers=[],timer;
const image=(s,alt)=>'<img src="media/'+s+'.webp" alt="'+alt+'">';
const tabs=tasks.map(([label,pic],i)=>{
 const b=document.createElement('button');b.innerHTML=image(pic,'')+'<span>'+label+'</span>';b.onclick=()=>select(i);$('.tabs').append(b);return b;
});
function select(i){
 clearInterval(timer);index=i;
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 const vis=$('#visual');
 if(i===0)vis.innerHTML=image('cook','Full kitchen panorama');
 if(i===1)vis.innerHTML='<div class="pair">'+image('cook','Center of the kitchen panorama')+image('look','Perspective crop to locate')+'</div>';
 if(i>1){
 const list=i===2?['desk0','desk1','desk2','desk3']:['basin','tap','wash'];
 vis.innerHTML=image(list[0],'Selected frame')+'<div class="strip">'+list.map((n,j)=>'<button aria-label="Frame '+(j+1)+'">'+image(n,'')+'</button>').join('')+'</div>';
 let frame=0;
 const buttons=[...vis.querySelectorAll('button')];
 function go(j){frame=j;vis.firstChild.src='media/'+list[j]+'.webp';buttons.forEach((b,k)=>b.setAttribute('aria-pressed',j===k))}
 buttons.forEach((b,j)=>b.onclick=()=>{clearInterval(timer);go(j)});
 go(0);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{go(frame+1);if(frame===list.length-1)clearInterval(timer)},950)
 }
 render();
}
function render(){
 const [label,src,question,opts,key,explanation]=tasks[index],value=answers[index],quiz=$('#quiz');
 let total=answers.filter(x=>x!==undefined).length,score=answers.reduce((s,x,i)=>s+(tasks[i][4]===x),0);
 $('#score').textContent=total?score+' correct · '+total+' of 4 answered':'Four levels · Four questions';
 quiz.innerHTML='<h3>'+question+'</h3>';
 opts.forEach((o,j)=>{
 const b=document.createElement('button');b.className='option';b.textContent=o;
 if(value!==undefined){
 b.disabled=true;
 if(j===key){b.classList.add('good');b.textContent='✓  '+o}
 else if(j===value){b.classList.add('miss');b.textContent='×  '+o}
 }else b.onclick=()=>{answers[index]=j;render()};
 quiz.append(b);
 });
 if(value!==undefined){
 if(index===0)$('#visual').insertAdjacentHTML('beforeend','<span class="target" style="left:81%;top:59%"></span>');
 quiz.insertAdjacentHTML('beforeend','<p>'+explanation+'</p>');
 const next=document.createElement('button');next.className='primary';next.textContent=total===4?'Play again ↻':'Next question →';
 next.onclick=()=>{if(total===4){answers=[];select(0)}else{let j=index;do{j=(j+1)%4}while(answers[j]!==undefined);select(j)}
 if(innerWidth<951)$('#visual').scrollIntoView({block:'center'})};
 quiz.append(next);
 }
}
select(0);
})();
