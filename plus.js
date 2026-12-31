// HEAVARIA — outils en plus pour le carnet et le simulateur (lecture seule des données de gestion)
(async()=>{
const load=()=>new Promise((ok,ko)=>{if(window.supabase)return ok();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=ok;s.onerror=ko;document.head.append(s)});
try{await load()}catch{return}
const sb=window.supabase.createClient('https://anhaqhpncvqzrvqcuxrf.supabase.co','sb_publishable_vUOwbzACYGpBx9AJn66d2w_mz4UeLAQ');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e};
const euro=n=>(Number(n)||0).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const box=el('aside','plus'),body=el('div'),tab=el('button','plus-tab');box.append(tab,body);document.body.append(box);body.hidden=true;
const btn=(label,fn)=>{const b=el('button','plus-btn',label);b.onclick=fn;return b};
const user=async()=>(await sb.auth.getSession()).data.session?.user;
const carnet=location.pathname.includes('commandes');
tab.textContent=carnet?'📌 À suivre':'✦ Mes estimations';
tab.onclick=()=>{body.hidden=!body.hidden;if(!body.hidden)(carnet?follow:estimates)()};

async function follow(){
 body.textContent='Chargement…';const u=await user();if(!u){body.textContent='Connecte-toi au carnet pour voir le suivi.';return}
 const {data,error}=await sb.from('heavaria_workspace').select('payload').eq('owner_id',u.id).maybeSingle();if(error){body.textContent='Suivi indisponible pour le moment.';return}
 const list=(data?.payload?.orders||[]).filter(o=>!/termin|annul/i.test(o.status||'')).sort((a,b)=>String(a.deadline||'9').localeCompare(b.deadline||'9'));
 body.textContent='';body.append(el('strong','','Reste à encaisser : '+euro(list.reduce((s,o)=>s+Math.max(0,(+o.price||0)-(+o.paidAmount||0)),0))));
 list.forEach(o=>{const rest=Math.max(0,(+o.price||0)-(+o.paidAmount||0)),d=o.deadline?Math.round((new Date(o.deadline+'T00:00')-new Date().setHours(0,0,0,0))/864e5):null;
  const p=el('p',d!==null&&d<0?'late':'');p.append(el('b','',(o.artName||'Commande')+' · '+(o.firstName||'')),el('small','',[d===null?'Sans échéance':d<0?'En retard de '+-d+' j':d===0?'Pour aujourd’hui':'Dans '+d+' j',rest?'reste '+euro(rest):'payée'].join(' · ')));
  const c=btn('Copier un message',async()=>{try{await navigator.clipboard.writeText('Coucou '+(o.firstName||'')+' ! Des nouvelles de ta toile « '+(o.artName||'ta commande')+' ».'+(rest?' Il reste '+euro(rest)+' à régler.':'')+' Dis-moi quand tu es disponible 😊');c.textContent='Copié ✓'}catch{c.textContent='Copie impossible'}});p.append(c);body.append(p)});
 if(!list.length)body.append(el('p','','Aucune commande en cours.'));
 body.append(btn('⤓ Exporter en tableur (CSV)',()=>{const cell=v=>{let t=String(v??'');if(/^[=+\-@]/.test(t))t="'"+t;return'"'+t.replace(/"/g,'""')+'"'};
  const rows=[['Prénom','Nom','Création','Statut','Échéance','Prix','Payé'],...(data?.payload?.orders||[]).map(o=>[o.firstName,o.lastName,o.artName,o.status,o.deadline,o.price,o.paidAmount])];
  const a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\n')],{type:'text/csv'}));a.download='heavaria-commandes.csv';a.click()}));
}

const KEY='heavaria_estimations';
const local=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
async function persist(list){try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}if(await user()){const {error}=await sb.auth.updateUser({data:{estimations:list}});return !error}return false}
async function estimates(){
 const u=await user();let list=local();if(u){const {data}=await sb.auth.getUser();list=data.user?.user_metadata?.estimations||list;try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}}
 body.textContent='';body.append(el('small','',u?'Synchronisées avec ton compte.':'Gardées sur cet appareil. Connecte-toi au carnet pour les synchroniser.'));
 body.append(btn('＋ Garder ce prix',async()=>{const price=document.getElementById('finalPrice')?.textContent.trim(),name=document.getElementById('art')?.value.trim()||'Sans titre';if(!price)return;await persist([{name,price,size:document.getElementById('dimensions')?.value||'',date:new Date().toLocaleDateString('fr-FR')},...local()].slice(0,30));estimates()}));
 if(u){const {data}=await sb.from('heavaria_admin_workspace').select('payload').eq('owner_id',u.id).maybeSingle();const per={};(data?.payload?.extras?.sessions||[]).forEach(s=>per[s.name]=(per[s.name]||0)+(+s.min||0));
  Object.entries(per).filter(x=>x[1]>0).slice(-4).forEach(([name,min])=>body.append(btn('⏱ '+name+' : reprendre '+(min/60).toFixed(1)+' h',()=>{const h=document.getElementById('hours');if(!h)return;h.value=(min/60).toFixed(2);h.dispatchEvent(new Event('input',{bubbles:true}));h.dispatchEvent(new Event('change',{bubbles:true}))})))}
 list.forEach((x,i)=>{const p=el('p');p.append(el('b','',x.name+' — '+x.price),el('small','',[x.size,x.date].filter(Boolean).join(' · ')),btn('Retirer',async()=>{await persist(list.filter((_,j)=>j!==i));estimates()}));body.append(p)});
}
})();
