// إضافات «گاعي وأدافع عنها»: ضع <script src="extras.js"></script> قبل </body>
(()=>{
const css=document.createElement('style');
css.textContent=`.x,#who,.chip[style]{color:#111!important;text-shadow:none}.x::after{display:none}.x{font-size:13px}.x b{font-size:15px}.x.d{opacity:.65}
.ag{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ag button{margin:0;min-height:88px;font-size:21px;font-weight:700}
#duel .pass{background:#ff9f1c;color:#111;border:0;font-weight:800;font-size:19px;margin-top:12px}
.ag .right{background:#2f9e44;color:#fff;opacity:1}.row{display:flex;gap:8px}
.fly{position:fixed;bottom:40px;font-size:44px;pointer-events:none;animation:fly 2s forwards;z-index:40}@keyframes fly{to{transform:translateY(-60vh);opacity:0}}`;
document.head.appendChild(css);
PALETTE.splice(0,PALETTE.length,'#ffd43b','#74c0fc','#ff8787','#8ce99a','#da77f2','#ffa94d','#66d9e8','#f783ac','#c0eb75','#b197fc','#ffffff','#adb5bd','#e8c39e','#63e6be','#91a7ff','#ffec99','#ffc9c9','#a5d8ff','#d8f5a2','#eebefa');
const code=document.querySelector('.about-box code');if(code)code.textContent='questions.txt';

let locked=0,hidden=null;
const num=i=>Object.keys(S.p).sort().indexOf(i)+1;
const name=i=>esc((S.p[i]||{}).n||'');
const write=o=>api('PATCH','',o).then(tick).catch(()=>{locked=0;alert('تعذّر الاتصال')});
const ev=k=>({id:Math.random(),k});
const helps=i=>1+((S.bonus||{})[i]||0)-((S.help||{})[i]||0);

// أسئلة 40/40/20
mkQ=cat=>{
  const P=Q[cat]||Object.values(Q)[0],u=S.used||{},r=Math.random(),l=r<.4?1:r<.8?2:3,key=cat.replace(/[.#$\[\]\/]/g,'_');
  let av=P.map((_,i)=>i).filter(i=>!u[key+'_'+i]);if(!av.length)av=P.map((_,i)=>i);
  const f=av.filter(i=>P[i].l==l),a=f.length?f:av,k=a[Math.random()*a.length|0],q=P[k];
  return{q:{q:q.q,a:q.o[0],o:sh([...q.o])},u:{['used/'+key+'_'+k]:1}};
};

// لا تعلق اللعبة بعد الطرد
const chal0=chal;
chal=()=>{const s=chal0();return s.length?s:S.C.map((x,i)=>x.o&&x.o!=S.cur?i:-1).filter(i=>i>=0)};

// المتنازل خارج القرعة حتى نهاية اللعبة
giveUp=()=>write({st:'pick',['quit/'+S.cur]:1,last:S.cur,cur:'',stk:0,msg:(S.p[S.cur]||{}).n+' تنازل.'});
pickGo=()=>{
  const own=[...new Set(S.C.map(x=>x.o).filter(o=>o&&S.p[o]))];
  let al=own.filter(o=>o!=S.last&&!(S.quit||{})[o]);
  if(!al.length)al=own.filter(o=>o!=S.last);
  if(!al.length)return;
  const fresh=al.filter(o=>!(S.played||{})[o]),pool=fresh.length?fresh:al;
  write({st:'spin',spin:{w:pool[Math.random()*pool.length|0],k:Math.random()}});
};

const begin0=begin;
begin=()=>{const n=pl().length;begin0();write({quit:null,bets:null,score:null,help:null,bonus:null,stats:null,gold:Math.random()*n|0})};

go=i=>{
  const x=S.C[i],q=mkQ(x.cat);lastTickSec=null;
  write({st:'duel',bets:null,d:{a:S.cur,b:x.o,i,cat:x.cat,t0:DUEL_SEC+(S.stk?5:0),t1:DUEL_SEC,turn:0,ts:SV,q:q.q},['played/'+S.cur]:1,['played/'+x.o]:1,...q.u});
};

const next=()=>{const d=S.d;if(!d||d.turn!=2)return;const q=mkQ(d.cat);write({'d/turn':d.next,'d/ts':SV,'d/q':q.q,'d/rev':null,...q.u})};
function miss(t,nextTurn,kind){
  const k=S.d.turn;
  if(t<=0){write({ev:ev(kind)});return endD(k)}
  write({['d/t'+k]:t,'d/turn':2,'d/next':nextTurn,'d/rev':1,'d/ts':SV,ev:ev(kind),['stats/'+me+'/run']:0});
  setTimeout(next,1300);
}
function ready(){
  if(S.st!='duel'||S.d.turn==2||tp()!=me||locked===S.d.ts)return false;
  locked=S.d.ts;return true;
}
ans=i=>{
  if(!ready())return;
  const d=S.d,k=d.turn;
  if(d.q.o[i]!=d.q.a)return miss(rem(k)-2,1-k,'bad');
  const s=(S.stats||{})[me]||{},run=(s.run||0)+1,sec=(now()-d.ts)/1000,q=mkQ(d.cat);
  write({['d/t'+k]:rem(k),'d/turn':1-k,'d/ts':SV,'d/q':q.q,ev:ev('ok'),['stats/'+me+'/run']:run,['stats/'+me+'/best']:Math.max(run,s.best||0),['stats/'+me+'/fast']:Math.min(sec,s.fast||99),...q.u});
};
pass=()=>{if(ready())miss(rem(S.d.turn)-3,S.d.turn,'pass')};

const end0=endD;
endD=k=>{
  const d=S.d;if(!d||k>1||sent==d.ts)return;
  const wp=k?d.a:d.b,lp=k?d.b:d.a,side=k?0:1,o={bets:null};
  Object.entries(S.bets||{}).forEach(([u,v])=>{if(v===side)o['score/'+u]=((S.score||{})[u]||0)+1});
  o['stats/'+wp+'/cap']=(((S.stats||{})[wp]||{}).cap||0)+S.C.filter(x=>x.o==lp).length;
  if(d.i===S.gold){o['bonus/'+wp]=((S.bonus||{})[wp]||0)+1;o.gold=null}
  write(o);end0(k);
};

window.bet=v=>write({['bets/'+me]:v});
window.react=e=>write({react:{id:Math.random(),e}});
window.useHelp=type=>{
  if(helps(me)<1||tp()!=me||S.d.turn==2)return;
  const o={['help/'+me]:((S.help||{})[me]||0)+1};
  if(type=='time')o['d/t'+S.d.turn]=S.d['t'+S.d.turn]+5;
  else{hidden={q:S.d.q.q,set:sh(S.d.q.o.filter(x=>x!=S.d.q.a)).slice(0,2)}}
  write(o).then(render);
};
setInterval(()=>{if(S&&S.st=='duel'&&S.d&&S.d.turn==2&&S.host==me&&now()-S.d.ts>3000)next()},1000);

const grid0=gridH;
gridH=hi=>{const own=S.C.filter(x=>x.o).map(x=>x.o);let j=0;return grid0(hi).replace(/<b>/g,()=>`<b>${num(own[j++])}. `)};

const render0=render;
render=()=>{
  render0();
  const d=S.d,el=$('duel');
  if(S.st=='duel'&&d&&el){
    const btns=[...el.querySelectorAll(':scope>button:not(.sec)')],g=document.createElement('div'),p=el.querySelector(':scope>button.sec');
    g.className='ag';if(btns[0])btns[0].before(g);
    btns.forEach((b,i)=>{
      g.appendChild(b);
      if(d.rev){b.disabled=true;if(d.q.o[i]==d.q.a)b.className='right'}
      if(hidden&&hidden.q==d.q.q&&hidden.set.includes(d.q.o[i])&&tp()==me){b.disabled=true;b.style.visibility='hidden'}
    });
    if(p){p.className='pass';p.textContent='⏭ تخطي (−3 ثوانٍ)';p.disabled=!!d.rev}
    let h='';
    if(me!=d.a&&me!=d.b){
      const mine=(S.bets||{})[me],open=d.t0+d.t1-Math.max(0,rem(0))-Math.max(0,rem(1))<15;
      if(mine===undefined&&open)h+=`<p class="note">من سيفوز؟</p><div class="row"><button onclick="bet(0)">${name(d.a)}</button><button onclick="bet(1)">${name(d.b)}</button></div>`;
      else if(mine!==undefined)h+=`<p class="note">توقعك: ${name(mine?d.b:d.a)}</p>`;
    }else if(tp()==me&&d.turn!=2&&helps(me)>0)
      h+=`<div class="row"><button onclick="useHelp('half')">✂️ احذف إجابتين</button><button onclick="useHelp('time')">⏱ +5 ثوانٍ</button></div>`;
    h+=`<div class="row">${['👏','😂','🔥'].map(e=>`<button onclick="react('${e}')">${e}</button>`).join('')}</div>`;
    el.insertAdjacentHTML('beforeend',h);
  }
  if(S.st!='lobby'&&S.score){
    const top=Object.entries(S.score).filter(([i])=>S.p[i]).sort((a,b)=>b[1]-a[1]).slice(0,5);
    A.insertAdjacentHTML('beforeend',`<div class="c">🔮 المتوقعون: ${top.map(([i,n])=>name(i)+' ('+n+')').join('، ')}</div>`);
  }
  if(S.st=='end'){
    const list=Object.entries(S.stats||{}).filter(([i])=>S.p[i]);
    const best=(key,low)=>list.filter(x=>x[1][key]).sort((a,b)=>low?a[1][key]-b[1][key]:b[1][key]-a[1][key])[0];
    const line=(t,x,f)=>x?`<p>${t}: <b>${name(x[0])}</b> (${f(x[1])})</p>`:'';
    A.insertAdjacentHTML('beforeend',`<div class="c">${line('⚡ الأسرع',best('fast',1),s=>s.fast.toFixed(1)+' ث')}${line('🎯 أطول سلسلة صحيحة',best('best'),s=>s.best)}${line('🗺️ أكثر من ضم مربعات',best('cap'),s=>s.cap)}</div>`);
  }
};

// الأصوات والتفاعلات تصل للجميع
const state0=onState;
onState=o=>{
  state0(o);if(!o)return;
  if(S.ev&&(!o.ev||o.ev.id!=S.ev.id))({ok:sfxCorrect,bad:sfxWrong,pass:sfxPass})[S.ev.k]();
  if(S.react&&(!o.react||o.react.id!=S.react.id)){
    const s=document.createElement('span');s.className='fly';s.textContent=S.react.e;s.style.left=10+Math.random()*75+'%';
    document.body.appendChild(s);setTimeout(()=>s.remove(),2000);
  }
};

// لا تمسح غرفة قائمة عند تكرار الرمز
const enter0=enter;
enter=async nw=>{
  if(!nw){
    // منع تكرار الاسم داخل الغرفة
    const norm=s=>String(s||'').trim().replace(/\s+/g,' ').replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').toLowerCase();
    const n=norm(nm.value);room=rc.value.trim();
    if(n&&/^\d{4}$/.test(room)){
      try{
        const r=await api('GET','');
        if(r&&Object.entries(r.p||{}).some(([i,x])=>i!==me&&norm(x.n)===n))return msg('هذا الاسم مستخدم في الغرفة، اختر اسمًا آخر');
      }catch(e){return msg('تعذّر الاتصال')}
    }
    return enter0(0);
  }
  const rnd=Math.random;
  try{
    for(let t=0;t<5;t++){
      const r=rnd();room=String(1000+r*9000|0);
      if(!await api('GET','')){Math.random=()=>{Math.random=rnd;return r};break}
    }
    await enter0(1);
  }catch(e){msg('تعذّر الاتصال')}finally{Math.random=rnd}
};
// تباين الألوان: خلفية الاحتفال تأخذ نصاً فاتحاً ثم تعود لطبيعتها
const fix=document.createElement('style');
fix.textContent=`body.party{--fg:#f5f3ee;--cd:#252826;--ln:#555b57;--ac:#8cc4ae;color:var(--fg)}
.ag .right{background:#1e7e34;color:#fff}
@media(prefers-color-scheme:dark){button.p,button.danger,.chip.sel,.badge.ok,.badge.warn{color:#111}}
body.party button.p{color:#111}`;
document.head.appendChild(fix);
const calm=()=>{document.body.classList.remove('party');document.body.style.background=''};
const home0=home;
home=m=>{calm();home0(m)};
const render1=render;
render=()=>{if(S.st=='end')document.body.classList.add('party');else calm();render1()};
})();