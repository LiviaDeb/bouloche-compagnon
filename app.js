const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let tasks=load('bouloche_tasks',[]),notes=load('bouloche_notes',[]),settings=load('bouloche_settings',{name:'Bouloche',fur:'#b99be9',eye:'#49365f'});
function apply(){document.documentElement.style.setProperty('--fur',settings.fur);document.documentElement.style.setProperty('--eye',settings.eye);$('#brandName').textContent=settings.name;$('#petName').value=settings.name;$('#fur').value=settings.fur;$('#eye').value=settings.eye}
function render(list,el,key){el.innerHTML='';list.forEach((v,i)=>{const li=document.createElement('li');const span=document.createElement('span');span.textContent=v;const b=document.createElement('button');b.textContent='Supprimer';b.onclick=()=>{list.splice(i,1);save(key,list);render(list,el,key)};li.append(span,b);el.append(li)})}
function renderAll(){render(tasks,$('#taskList'),'bouloche_tasks');render(notes,$('#noteList'),'bouloche_notes')}
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.toggle('active',x===b));$$('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab))});
$('#settingsBtn').onclick=()=>document.querySelector('[data-tab="look"]').click();
$('#taskForm').onsubmit=e=>{e.preventDefault();let v=$('#taskInput').value.trim();if(v){tasks.push(v);save('bouloche_tasks',tasks);renderAll();e.target.reset()}};
$('#noteForm').onsubmit=e=>{e.preventDefault();let v=$('#noteInput').value.trim();if(v){notes.push(v);save('bouloche_notes',notes);renderAll();e.target.reset()}};
$('#saveLook').onclick=()=>{settings={name:$('#petName').value.trim()||'Bouloche',fur:$('#fur').value,eye:$('#eye').value};save('bouloche_settings',settings);apply();$('#moodLine').textContent='J’adore mon nouveau look !'};
function answer(msg){let m=msg.toLowerCase();if(/bonjour|salut|coucou|hello/.test(m))return `Coucou ! Ça me fait plaisir de discuter avec toi. Qu'est-ce qu'on prépare aujourd'hui ?`;
if(/journée|organis|planning|tâche/.test(m))return tasks.length?`Voici ce que tu as noté : ${tasks.join(', ')}. On peut choisir par quoi commencer !`:'On peut commencer par noter tes activités dans l’onglet « Mes tâches ».';
if(/idée|ennui|amus/.test(m))return 'Et si tu choisissais une mini activité créative, un jeu de culture générale ou une petite balade avec quelqu’un de ta famille ?';
if(/école|devoir|révis/.test(m))return 'Je peux t’aider à organiser tes révisions. Écris la matière et ce que tu dois étudier !';
if(/triathlon|vélo|course|natation|nage/.test(m))return 'Tu peux noter tes entraînements et ton matériel dans tes tâches. Pense aussi à garder du temps pour récupérer !';
if(/merci/.test(m))return 'Avec plaisir ! Je suis content de pouvoir t’aider.';
if(/qui es-tu|ton nom/.test(m))return `Je suis ${settings.name}, ton petit compagnon numérique !`;
return 'J’ai bien reçu ton message ! Pour le moment, je fonctionne avec des réponses programmées. Je ne suis pas encore relié à une vraie IA, mais je peux déjà t’aider avec tes notes, tes tâches et ton organisation.'}
function addBubble(t,who){const d=document.createElement('div');d.className='bubble '+who;d.textContent=t;$('#chatlog').append(d);$('#chatlog').scrollTop=$('#chatlog').scrollHeight}
function send(t){t=t.trim();if(!t)return;addBubble(t,'user');$('#chatInput').value='';setTimeout(()=>addBubble(answer(t),'bot'),250)}
$('#chatForm').onsubmit=e=>{e.preventDefault();send($('#chatInput').value)};
$$('.quick button').forEach(b=>b.onclick=()=>send(b.dataset.prompt));
apply();renderAll();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
