/* Ajustes de texto (idempotente): valem para a base, para atendimentos salvos e para o banco. */
var RB7_MURO_O="Agora vamos fazer uma dinâmica conhecida como dinâmica do muro.\nÀs vezes a gente quer muito mudar uma coisa, mas uma parte nossa segura. É como se existisse um muro.\nDe um lado está você hoje, com esse problema. Do outro, a vida que você quer. E no meio esse muro, que é a sua queixa, esse comportamento, ele não é frescura nem falta de vontade. Ele pode estar ali para te proteger de algo que parece perigoso do outro lado.\nA gente não vai derrubar o muro à força, primeiro vamos entender o que ele está protegendo.\nPara isso eu vou fazer dois tipos de perguntas : o que ficaria bom se essa questão se resolvesse, e as previsões negativas, o que você teria que aguentar, se esse problema fosse resolvido. Não existe resposta certa. Pode dizer o que vier primeiro a sua mente. Por mais estranho que possa parecer. Vamos começar pelos pontos positivos.";
function rb7Ajusta(lista,resp){
 const A1="O que você poderia fazer ou viver que hoje não consegue?",R="O que mudaria na sua rotina?",F="Alguém poderia ser afetado se esse problema fosse resolvido?";
 for(let k=lista.length-1;k>=0;k--){const s=lista[k];if(!s||typeof s.q!="string")continue;
  if(/^Você pode dizer:\s*/.test(s.q))s.q=s.q.replace(/^Você pode dizer:\s*/,"");
  const mu=/explora[cç][aã]o do muro/i.test(s.t||"");
  if(mu&&"o" in s)s.o=RB7_MURO_O;
  if(mu&&s.q.trim()==R){lista.splice(k,1);if(resp)resp.splice(k,1);continue}
  if(mu&&s.q.trim()==A1)s.q=A1+"\n"+R;
  if(mu&&s.q.trim()==F)s.q=F+"\nE a sua família o que poderia pensar?"}
 return lista}
/* Ajusta a base fixa (idempotente): vale mesmo que o roteiros/base.js do site seja o antigo. */
(function(){
 if(typeof BASE=="undefined")return;
 BASE.ini=BASE.ini.filter(x=>!/Como você chegou até mim/.test(x.q)&&!/Qual é a sua idade/i.test(x.q)&&!/Como é sua rotina no dia a dia/.test(x.q)&&!/^(Com quem você mora|Você tem filhos|Está em um relacionamento|Você tem irmãos|Seus pais são vivos|Como é sua relação com seu pai|Você faz uso de alguma medicação|Já fez ou faz algum acompanhamento)/.test(x.q));
 rb7Ajusta(BASE.ini);rb7Ajusta(BASE.fim);
 const ini=BASE.ini,QT="Identificação da queixa principal";
 const ab=ini.find(x=>x.t=="Abertura e acolhimento"||x.fala),queixa=ini.find(x=>x.t==QT&&x!==ab);
 /* o bloco "Dados básicos e contexto de vida" deixa de existir: a fala de abertura passa para o início de "Identificação da queixa principal" */
 if(ab&&queixa){ini.splice(ini.indexOf(ab),1);ab.t=QT;ab.o=queixa.o;ab.n=queixa.n;ab.fala=true;ab.q="“Quero conhecer um pouco da sua história e entender o que você está buscando. Se alguma pergunta deixar você desconfortável, pode me falar.”";ini.splice(ini.indexOf(queixa),0,ab)}
 const i1=ini.findIndex(x=>x.q=="Seus pais são vivos?"),i2=ini.findIndex(x=>x.q.startsWith("Como é sua relação com seu pai e sua mãe"));
 if(i1>=0&&i2>=0){ini[i1].q+="\n"+ini[i2].q;ini.splice(i2,1)}
 const ip=ini.findIndex(x=>x.q.startsWith("O que fez você procurar ajuda"));
 if(ip>=0&&queixa){const[pa]=ini.splice(ip,1);pa.t=QT;pa.o=queixa.o;pa.n=queixa.n;ini.splice(ini.map(x=>x.t).lastIndexOf(QT)+1,0,pa)}
})();
const K="anamnese_v3",$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let DB={at:[]},A=null,steps=[],i=0,rec=null,on=false,gen=[],items=[];
try{DB=JSON.parse(localStorage.getItem(K))||DB}catch(e){}
DB.at=DB.at||[];DB.bq=DB.bq||[];
DB.bq.forEach(b=>(b.gen||[]).forEach(s=>{s.qs=(s.qs||[]).filter(x=>!/^Está em um relacionamento atualmente\?$/.test(String(x.q).trim()))}));
const persist=()=>{try{localStorage.setItem(K,JSON.stringify(DB))}catch(e){}};
const baixar=(txt,nome,tipo)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:tipo+";charset=utf-8"}));a.download=nome;a.click()};
const show=id=>{["home","banco","sit","insta","fluxo","boasvindas","setup","previa","atend","resumo","pretalk","devolutiva","suspiro","regressao","retorno","indicacao","encerramento"].forEach(x=>$(x).hidden=x!=id);if(id=="setup"||id=="previa")atualizarDemandas();if(id=="boasvindas"&&$("bv_prox"))$("bv_prox").textContent=A?"Dados básicos e contexto de vida →":"Anamnese – Entrevista de mapeamento →";if(id=="pretalk"||id=="devolutiva"||id=="suspiro"||id=="regressao")carregarSessao(id);if(window.rb7Cron)window.rb7Cron(id);window.scrollTo(0,0)};

/* ---------- Início ---------- */
function home(){stop();A=null;$("sc_cola").value="";$("sc_ok").value="";$("sc_resp").value="";$("sc_man").value="";document.querySelectorAll("[data-rg]").forEach(x=>x.value="");document.querySelectorAll("input[data-rgr]").forEach(x=>x.checked=false);dinamicos();show("home");
 $("lista").innerHTML=DB.at.length?DB.at.slice().reverse().map(a=>`<div class="item"><div><b>${esc(a.nome||"Sem nome")}</b><br><span class="cnt">${esc(a.dem||"")} · ${new Date(a.d).toLocaleString("pt-BR")}</span></div><button data-o="${esc(a.id)}">Abrir</button><button data-x="${esc(a.id)}">Excluir</button></div>`).join(""):'<div class="cnt">Nenhum atendimento salvo neste aparelho.</div>'}
$("lista").onclick=e=>{const o=e.target.dataset.o,x=e.target.dataset.x;
 if(o)abrir(o);
 if(x&&confirm("Excluir este atendimento? Isso não pode ser desfeito.")){DB.at=DB.at.filter(a=>a.id!=x);persist();home()}};
const lerX=k=>{try{const v=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(v)?v:[]}catch(e){return[]}};
$("exp").onclick=()=>baixar(JSON.stringify(Object.assign({},DB,{sit:lerX("rb7_situacoes_adversas"),ig:lerX("rb7_contato_instagram")})),"backup_anamneses_"+new Date().toISOString().slice(0,10)+".json","application/json");
$("imp").onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();
 fr.onload=()=>{try{const d=JSON.parse(fr.result);let n=0;(d.at||[]).forEach(a=>{if(!DB.at.some(b=>b.id==a.id)){DB.at.push(a);n++}});let m=0;(d.bq||[]).forEach(b=>{if(!DB.bq.some(x=>x.id==b.id)){DB.bq.push(b);m++}});const mescla=(k,novos)=>{const at=lerX(k);let c=0;(novos||[]).forEach(x=>{if(x&&x.t&&!at.some(y=>y.t==x.t&&y.c==x.c)){at.push(x);c++}});try{localStorage.setItem(k,JSON.stringify(at))}catch(e){}return c};
  const s1=mescla("rb7_situacoes_adversas",d.sit),s2=mescla("rb7_contato_instagram",d.ig);
  persist();home();if(window.rb7Recarrega)window.rb7Recarrega();alert(n+" atendimento(s), "+m+" conjunto(s) de perguntas, "+s1+" resposta(s) de situações adversas e "+s2+" contato(s) do Instagram importado(s).")}catch(x){alert("Não foi possível ler este arquivo.")}};
 fr.readAsText(f);e.target.value=""};

/* ---------- Novo paciente ---------- */
const cmd=()=>"MODO PERGUNTAS — "+$("dem").value.trim()+($("sexo").value?", "+$("sexo").value:"")+($("idade").value?", "+$("idade").value+" anos":"")+($("ctx").value.trim()?", "+$("ctx").value.trim():"");
const upd=()=>{$("cmd").value=cmd();listarBanco()};
["dem","sexo","idade","ctx"].forEach(x=>$(x).oninput=upd);
$("novo").onclick=()=>{["nome","dem","idade","ctx","cola"].forEach(x=>$(x).value="");$("sexo").value="";upd();show("setup")};
$("voltar1").onclick=()=>show("fluxo");$("voltar2").onclick=()=>show("setup");
$("copiar").onclick=()=>{upd();$("cmd").select();
 (navigator.clipboard?navigator.clipboard.writeText($("cmd").value):Promise.reject()).catch(()=>document.execCommand("copy")).finally(()=>{$("copiar").textContent="Copiado ✓";setTimeout(()=>$("copiar").textContent="Copiar comando",1500)})};
function validar(){
 if(typeof BASE=="undefined"){alert("Faltam arquivos do site (roteiros/base.js). Envie todos os arquivos do pacote.");return false}
 if(!$("nome").value.trim()||!$("dem").value.trim()){alert("Preencha o nome e a demanda.");return false}
 return true}
function previa(g,bd){
 g=injeta(g);gen=g;
 const off=t=>/fecho|muro/i.test(t);
 const vistos=new Set(),bi=[];
 bd.forEach(b=>b.gen.forEach(s=>s.qs.forEach(x=>{const k=norm(x.q);if(vistos.has(k))return;vistos.add(k);bi.push({src:"bd",st:s.t,t:"MODO PERGUNTAS · "+s.t,o:"",n:x.n,q:x.q,opt:x.opt,off:off(s.t)})})));
 const ia=g.flatMap(s=>s.qs.filter(x=>!vistos.has(norm(x.q))).map(x=>({src:"ia",st:s.t,t:"MODO PERGUNTAS · "+s.t,o:"",n:x.n,q:x.q,opt:x.opt,off:off(s.t)})));
 const jatinha=g.reduce((n,s)=>n+s.qs.length,0)-ia.length;
 const secs=[];[...ia,...bi].forEach(x=>{const k=norm(x.st);if(!secs.some(z=>z.k==k))secs.push({k,t:"MODO PERGUNTAS · "+x.st})});
 const meio=secs.flatMap(z=>[...bi.filter(x=>norm(x.st)==z.k),...ia.filter(x=>norm(x.st)==z.k)].map(x=>({...x,t:z.t})));
 items=[...BASE.ini.map(x=>({...x,src:"base"})),...meio,...BASE.fim.map(x=>({...x,src:"base"}))];
 let last="";
 $("pv").innerHTML=items.map((x,k)=>(x.t!=last?(last=x.t,`<h3>${esc(x.t)}</h3>`):"")+`<label class="chk ${x.src=="bd"?"bco":x.src}"><input type="checkbox" data-k="${k}" ${x.off?"":"checked"}><span><b class="num"></b>${x.src=="bd"?'<em class="tag">Banco</em>':""}${esc(x.q)}${x.n?`<br><small>${esc(x.n)}</small>`:""}</span></label>`).join("");
 qinfo=(bd.length?"Entradas do banco usadas: "+bd.map(rotulo).join("; "):"Nenhuma entrada do banco combina com a demanda, o sexo e a idade preenchidos")+". Listadas: "+(bi.length+ia.length)+" perguntas ("+bi.length+" do banco + "+ia.length+" novas)"+(jatinha?"; "+jatinha+" da IA já estavam no banco":"")+". "
 $("salvarbanco").hidden=!g.length;
 if(g.length){$("bq_dem").value=$("dem").value.trim();$("bq_sexo").value=$("sexo").value;$("bq_min").value="";$("bq_max").value="";$("bq_msg").textContent=""}
 numerar();show("previa")}
$("ler").onclick=()=>{
 if(typeof parseRoteiro=="undefined")return alert("Faltam arquivos do site (parser.js). Envie todos os arquivos do pacote.");
 if(!validar())return;
 const g=juntaRotulos(parseRoteiro($("cola").value),$("cola").value);
 if(!g.length)return alert("Não encontrei perguntas no texto colado. Cole a resposta completa do MODO PERGUNTAS.");
 previa(g,achar())};

/* ---------- Banco de perguntas ---------- */
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
/* Perguntas que saíram de "Dados básicos" (o bloco deixou de existir): as de contexto de vida vão para o INÍCIO e medicação/acompanhamento para o FIM do bloco que vem antes de "Triagem médica" (a IA o chama de "Abertura") */
const MOVIDAS=["Com quem você mora atualmente? Está em um relacionamento?","Você tem filhos? Quantos e quais as idades?","Você tem irmãos? Qual é sua posição entre eles?","Seus pais são vivos?\nComo é sua relação com seu pai e sua mãe atualmente?"];
const NOTA_DB="Anote especialmente as palavras usadas pela pessoa para explicar por que decidiu buscar ajuda.";
const FINAIS=["Você faz uso de alguma medicação? Se sim, qual foi prescrita e por qual profissional?","Já fez ou faz algum acompanhamento psicológico, psiquiátrico ou outro tratamento? Como foi sua experiência?"];
function injeta(g){g=Array.isArray(g)?g:[];
 g.forEach(s=>{s.qs=(s.qs||[]).filter(x=>!/^esta em um relacionamento atualmente\?$/.test(norm(x.q))&&norm(x.q)!="com quem voce mora atualmente?")});
 let s=g.find(x=>/^abertura/.test(norm(x.t)));
 if(!s){const it=g.findIndex(x=>/triagem medica/.test(norm(x.t)));if(it>0)s=g[it-1]}
 if(!s){s={t:"Abertura",qs:[]};const it=g.findIndex(x=>/triagem medica/.test(norm(x.t)));if(it>=0)g.splice(it,0,s);else g=[s].concat(g)}
 const tem=q=>s.qs.some(x=>norm(x.q)==norm(q));
 s.qs=[...MOVIDAS.filter(q=>!tem(q)).map(q=>({q:q,n:"",opt:false})),...s.qs,...FINAIS.filter(q=>!tem(q)).map(q=>({q:q,n:NOTA_DB,opt:false}))];
 return g}
/* Rótulo + pergunta no mesmo item: N. "Rótulo": "Pergunta" */
function juntaRotulos(g,raw){
 const rot=new Set();const re=/^\s*(?:\d+\s*[.)]\s*)?[“"']([^”"'\n]{2,100})[”"']\s*:\s*[“"']?.{5,}$/gm;let m;
 const lim=s=>norm(String(s).replace(/^\s*\d+\s*[.)]\s*/,"").replace(/[“”"']/g,"").replace(/[:.\s]+$/,""));
 while((m=re.exec(raw||"")))rot.add(lim(m[1]));
 if(!rot.size)return g;
 g.forEach(s=>{const novo=[];
  for(let i=0;i<s.qs.length;i++){const x=s.qs[i],y=s.qs[i+1];
   const linhas=String(x.q||"").split("\n"),cab=linhas[0];
   if(y&&rot.has(lim(cab))&&!/\?/.test(cab)){
    const resto=linhas.slice(1).join("\n").trim();
    const pergunta=String(y.q||"").replace(/^\s*[“"']+/,"").replace(/[”"']+\s*$/,"").trim();
    const rotulo=cab.replace(/^\s*\d+\s*[.)]\s*/,"").replace(/[“”"']/g,"").replace(/[:\s]+$/,"").trim();
    novo.push({q:rotulo+": "+pergunta,n:[x.n,resto,y.n].filter(Boolean).join("\n"),opt:!!(x.opt||y.opt)});i++}
   else novo.push(x)}
  s.qs=novo});
 return g}
const faixa=b=>b.min!=null&&b.max!=null?b.min+" a "+b.max+" anos":b.max!=null?"até "+b.max+" anos":b.min!=null?"a partir de "+b.min+" anos":"qualquer idade";
const rotulo=b=>b.dem+" · "+(b.sexo||"homem ou mulher")+" · "+faixa(b);
const nq=g=>g.reduce((n,s)=>n+s.qs.length,0);
const baseOf=b=>(b.base||[...BASE.ini.map(x=>({t:x.t,q:x.q,p:"i"})),...BASE.fim.map(x=>({t:x.t,q:x.q,p:"f"}))]).filter(x=>!/Como você chegou até mim|Qual é a sua idade|Como é sua rotina no dia a dia|^(Com quem você mora|Você tem filhos|Está em um relacionamento|Você tem irmãos|Seus pais são vivos|Como é sua relação com seu pai|Você faz uso de alguma medicação|Já fez ou faz algum acompanhamento)/.test(x.q));
const cont=b=>(baseOf(b).length+nq(b.gen))+" perguntas no total"+(b.novas!=null?" · novas: "+b.novas:"");
const ordem=(x,y)=>norm(x.dem).localeCompare(norm(y.dem),"pt-BR")||String(x.sexo).localeCompare(String(y.sexo))||((x.min??-1)-(y.min??-1))||((x.max??999)-(y.max??999));
function atualizarDemandas(){const m=new Map();DB.bq.forEach(b=>{const k=norm(b.dem);if(k&&!m.has(k))m.set(k,b.dem.trim())});
 $("dl_dem").innerHTML=[...m.values()].sort((x,y)=>x.localeCompare(y,"pt-BR")).map(d=>`<option value="${esc(d)}">`).join("")}
function achar(){
 const d=norm($("dem").value),sx=$("sexo").value,id=$("idade").value===""?null:+$("idade").value;
 if(!d)return[];
 return DB.bq.filter(b=>{const bd=norm(b.dem);return bd&&(d.includes(bd)||bd.includes(d))&&(!b.sexo||!sx||b.sexo==sx)&&(id==null||((b.min==null||id>=b.min)&&(b.max==null||id<=b.max)))}).sort(ordem)}
function listarBanco(){const r=achar();
 $("bancolista").innerHTML=!$("dem").value.trim()?'<div class="cnt">Preencha a demanda para procurar no banco.</div>':r.length?r.map(b=>`<div class="item"><div>${esc(rotulo(b))}<br><span class="cnt">${cont(b)}</span></div><button class="p" data-b="${esc(b.id)}">Usar</button></div>`).join(""):'<div class="cnt">Nenhuma entrada no banco para esta combinação.</div>'}
$("bancolista").onclick=e=>{const b=e.target.dataset.b;if(!b||!validar())return;const x=DB.bq.find(y=>y.id==b);if(x)previa([],[x])};
$("bq_salvar").onclick=()=>{
 const dem=$("bq_dem").value.trim(),sexo=$("bq_sexo").value,min=$("bq_min").value===""?null:+$("bq_min").value,max=$("bq_max").value===""?null:+$("bq_max").value;
 if(!dem)return alert("Informe a demanda.");
 const sel=[...$("pv").querySelectorAll("input:checked")].map(c=>items[c.dataset.k]).filter(x=>x.src!="base");
 if(!sel.length)return alert("Nenhuma pergunta do banco ou da IA está marcada.");
 const mp=new Map();sel.forEach(x=>{if(!mp.has(x.st))mp.set(x.st,{t:x.st,qs:[],opt:false});mp.get(x.st).qs.push({q:x.q,n:x.n||"",opt:!!x.opt})});
 const g2=[...mp.values()],novas=sel.filter(x=>x.src=="ia").length;
 const base=[...$("pv").querySelectorAll("input:checked")].map(c=>({k:+c.dataset.k,x:items[c.dataset.k]})).filter(o=>o.x.src=="base").map(o=>({t:o.x.t,q:o.x.q,p:o.k<BASE.ini.length?"i":"f"}));
 if(min!==null&&max!==null&&min>max)return alert("A idade inicial é maior que a final.");
 const ig=DB.bq.find(b=>norm(b.dem)==norm(dem)&&b.sexo==sexo&&b.min===min&&b.max===max);
 if(ig){if(!confirm("Já existe uma entrada igual no banco. Substituir?"))return;ig.gen=g2;ig.base=base;ig.novas=novas;ig.d=Date.now()}
 else DB.bq.push({id:Date.now().toString(36),dem,sexo,min,max,gen:g2,base,novas,d:Date.now()});
 persist();atualizarDemandas();$("bq_msg").textContent="Salvo no banco ✓";setTimeout(()=>$("bq_msg").textContent="",2500)};
function verPerg(b){
 const L=q=>'<div class="cnt" style="white-space:pre-line">• '+esc(q)+"</div>",B=p=>{let o="",last="";baseOf(b).filter(x=>x.p==p).forEach(x=>{if(x.t!=last){last=x.t;o+="<h3>"+esc(x.t)+' <em class="tag">Base</em></h3>'}o+=L(x.q)});return o};
 return B("i")+b.gen.map(s=>"<h3>"+esc(s.t)+"</h3>"+s.qs.map(q=>L(q.q)).join("")).join("")+B("f")}
function renderBanco(){
 const q=norm($("bq_busca").value),L=DB.bq.filter(b=>!q||norm(rotulo(b)).includes(q)).sort(ordem);
 $("bq_lista").innerHTML=L.length?L.map(b=>`<div class="item"><div><b>${esc(rotulo(b))}</b><br><span class="cnt">${cont(b)}</span><details><summary class="cnt">Ver perguntas</summary>${verPerg(b)}</details></div><button data-r="${esc(b.id)}">Renomear</button><button data-x="${esc(b.id)}">Excluir</button></div>`).join(""):'<div class="cnt">'+(DB.bq.length?"Nada encontrado para esta busca.":"O banco está vazio. Salve um conjunto na tela de prévia, depois de ler as perguntas do MODO PERGUNTAS.")+"</div>"}
function paginaBanco(){$("bq_busca").value="";renderBanco();show("banco")}
$("bq_busca").oninput=renderBanco;
$("bq_lista").onclick=e=>{const r=e.target.dataset.r,x=e.target.dataset.x;
 if(r){const b=DB.bq.find(y=>y.id==r),n=prompt("Nome da demanda:",b.dem);if(n&&n.trim()){b.dem=n.trim();persist();renderBanco()}}
 if(x&&confirm("Excluir este conjunto de perguntas?")){DB.bq=DB.bq.filter(b=>b.id!=x);persist();renderBanco()}};
$("irbanco").onclick=paginaBanco;
$("voltarbanco").onclick=home;
let qinfo="";
function numerar(){let n=0;$("pv").querySelectorAll("input").forEach(c=>{c.nextElementSibling.firstChild.textContent=c.checked&&!items[c.dataset.k].fala?(++n)+". ":"";c.parentNode.style.opacity=c.checked?1:.45});$("tot").textContent=n+" perguntas no roteiro";
 let nb=0,ni=0;$("pv").querySelectorAll("input:checked").forEach(c=>{const s=items[c.dataset.k].src;if(s=="bd")nb++;if(s=="ia")ni++});
 $("qtd").textContent=qinfo+"Marcadas agora: "+(nb+ni)+" perguntas ("+nb+" do banco + "+ni+" novas).";
 $("bq_info").textContent="Será salvo: "+(nb+ni)+" perguntas no total ("+nb+" do banco + "+ni+" novas). Só entram as que estão marcadas."}
$("pv").onchange=numerar;
$("montar").onclick=()=>{
 const s=[...$("pv").querySelectorAll("input:checked")].map(c=>{const{t,o,n,q,opt,fala}=items[c.dataset.k];return fala?{t,o,n,q,opt,fala}:{t,o,n,q,opt}}),id=Date.now().toString(36);
 DB.at.push({id,nome:$("nome").value.trim(),dem:cmd().replace("MODO PERGUNTAS — ",""),d:Date.now(),i:0,s,a:s.map(()=>"")});persist();abrir(id);show("boasvindas")};

/* ---------- Atendimento (uma tela por seção) ---------- */
let grupos=[],gi=0,recIdx=-1;
const chaveT=t=>norm(String(t).replace(/^MODO PERGUNTAS\s*·\s*/i,""));
const ehRisco=t=>/so se surg/.test(chaveT(t));
let ocultos=new Set(),temRisco=false;
function agrupar(){const todos=[];steps.forEach((s,k)=>{const u=todos[todos.length-1];if(u&&chaveT(steps[u[0]].t)==chaveT(s.t))u.push(k);else todos.push([k])});
 temRisco=todos.some(g=>ehRisco(steps[g[0]].t));
 const esconde=temRisco&&A&&A.rv!==false;
 ocultos=new Set();grupos=todos.filter(g=>{if(esconde&&ehRisco(steps[g[0]].t)){g.forEach(k=>ocultos.add(k));return false}return true})}
function abrir(id){A=DB.at.find(x=>x.id==id);rb7Ajusta(A.s,A.a);steps=A.s;agrupar();
 const k=Math.min(A.i||0,steps.length-1);
 gi=A.g!=null?Math.min(A.g,grupos.length-1):Math.max(0,grupos.findIndex(g=>g.includes(k)));
 show("atend");render()}
function save(){if(!A)return;document.querySelectorAll("#blocos textarea").forEach(t=>{A.a[+t.dataset.i]=t.value.trim()});A.g=gi;A.i=grupos[gi][0];persist()}
const corMuro=s=>{if(!/muro/.test(norm(s.t)))return"";const q=norm(s.q);
 if(/^(se esse problema estivesse resolvido amanha|o que voce poderia fazer|como voce se sentiria|o que mudaria)/.test(q))return" azul";
 if(/^(imagine que tudo isso|haveria alguma coisa|o que voce teria que enfrentar|alguem poderia ser afetado|se isso estivesse resolvido amanha de manha)/.test(q))return" verm";
 if(/^(qual e o motivo mais importante|como voce colocaria esse motivo)/.test(q))return" dour";
 return""};
function render(){const g=grupos[gi],s0=steps[g[0]];$("obj").style.whiteSpace="pre-line";
 $("sec").textContent=s0.t;$("obj").textContent=s0.o||"";
 let ult=null,num=steps.slice(0,g[0]).filter((x,j)=>!x.fala&&!ocultos.has(j)).length;
 $("blocos").innerHTML=g.map(k=>{const s=steps[k];
  if(s.fala)return'<div class="fala-ab">'+esc(s.q)+"</div>";
  num++;
  const nt=s.n&&s.n!==ult?(ult=s.n,'<div class="note">'+esc(s.n)+"</div>"):"";
  return'<div class="qb"><div class="qtxt"><b>'+num+".</b> "+esc(s.q)+"</div>"+nt+'<button class="mic p'+corMuro(s)+'" data-i="'+k+'">🎙️ Gravar resposta do paciente</button><textarea class="campo" data-i="'+k+'" placeholder="A resposta aparece aqui enquanto o paciente fala. Você pode editar."></textarea></div>'}).join("");
 $("blocos").querySelectorAll("textarea").forEach(t=>t.value=A.a[+t.dataset.i]||"");
 const pg=grupos.find(x=>chaveT(steps[x[0]].t)==norm("Identificação da queixa principal"))||grupos.find(x=>/^modo perguntas/.test(norm(steps[x[0]].t))&&!ehRisco(steps[x[0]].t));
 if(temRisco&&pg&&pg===g){const l=document.createElement("label");l.className="chk";l.innerHTML='<input type="checkbox" id="rv"'+(A.rv!==false?" checked":"")+'><span><b>Risco de vida verificado</b></span>';$("blocos").append(l);
  $("rv").onchange=e=>{stop();save();A.rv=e.target.checked;persist();const k0=g[0];agrupar();gi=Math.max(0,grupos.findIndex(x=>x.includes(k0)));render()}}
 $("cnt").textContent="Tela "+(gi+1)+" de "+grupos.length+" · respondidas: "+A.a.filter(Boolean).length;
 $("pb").style.width=((gi+1)/grupos.length*100)+"%";$("prev").disabled=gi==0;$("next").disabled=gi==grupos.length-1;$("msg").textContent=""}
function stop(){on=false;recIdx=-1;if(rec){try{rec.stop()}catch(e){}}
 document.querySelectorAll(".mic.on").forEach(b=>{b.classList.remove("on");b.textContent="🎙️ Gravar resposta do paciente"})}
function start(idx){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$("msg").textContent="Este navegador não suporta reconhecimento de voz. Use o Google Chrome ou o Microsoft Edge.";return}
 save();const at=A,me=new SR();rec=me;recIdx=idx;
 me.lang="pt-BR";me.continuous=true;me.interimResults=true;
 let base=at.a[idx]?at.a[idx]+" ":"";
 const campo=()=>document.querySelector('#blocos textarea[data-i="'+idx+'"]');
 me.onresult=e=>{const t=(base+Array.from(e.results).map(r=>r[0].transcript).join(" ")).trim();at.a[idx]=t;const x=campo();if(A===at&&x)x.value=t;persist()};
 me.onerror=e=>{if(e.error=="not-allowed"||e.error=="service-not-allowed"){stop();$("msg").textContent="Permissão do microfone negada. Libere o microfone nas configurações do navegador."}};
 me.onend=()=>{if(on&&rec===me&&A===at&&recIdx===idx){base=at.a[idx]?at.a[idx]+" ":"";try{me.start()}catch(e){}}};
 on=true;me.start();
 const b=document.querySelector('#blocos .mic[data-i="'+idx+'"]');if(b){b.classList.add("on");b.textContent="⏹️ Gravando… clique para parar"}}
function go(n){stop();save();gi=n;render();window.scrollTo(0,0)}
$("blocos").onclick=e=>{const b=e.target.closest(".mic");if(!b)return;const k=+b.dataset.i;
 if(on&&recIdx===k){stop();save()}else{stop();start(k)}};
$("blocos").oninput=e=>{if(e.target.tagName=="TEXTAREA"&&A){A.a[+e.target.dataset.i]=e.target.value.trim();A.g=gi;A.i=grupos[gi][0];persist()}};
$("next").onclick=()=>go(gi+1);$("prev").onclick=()=>go(gi-1);
$("inicio").onclick=()=>{stop();save();home()};
const arquivo=()=>{const d=new Date(A.d);return"anamnese_"+A.nome.trim()[0].toUpperCase()+"_"+d.toISOString().slice(0,10)+"_"+d.toTimeString().slice(0,5).replace(":","")+".txt"};
function relatorio(){
 const d=new Date(A.d),ini=A.nome.trim()[0].toUpperCase()+".";
 let o="ANAMNESE\nPaciente: "+ini+"\nDemanda: "+A.dem+"\nData: "+d.toLocaleString("pt-BR")+"\n",last="";
 steps.forEach((s,n)=>{const a=A.a[n];if((s.opt||ocultos.has(n))&&!a)return;
  if(s.t!=last){o+="\n=== "+s.t.toUpperCase()+" ===\n";last=s.t}
  o+="\n"+(s.q.includes("\n")?"Perguntas:\n- "+s.q.split("\n").join("\n- "):"Pergunta: "+s.q)+"\nResposta: "+(a||"(sem resposta)")+"\n"});
 return o}
const copiarTxt=(t,b)=>{const l=b.textContent,f=()=>{const x=document.createElement("textarea");x.value=t;document.body.append(x);x.select();document.execCommand("copy");x.remove()};
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(f).then(()=>{b.textContent="Copiado ✓";setTimeout(()=>b.textContent=l,1500)})};
$("rep").onclick=()=>{stop();save();$("txt").value=relatorio();show("resumo")};
$("baixar").onclick=()=>baixar($("txt").value,arquivo(),"text/plain");
$("copiarsessao").onclick=()=>copiarTxt("MODO SESSÃO\n\n"+$("txt").value,$("copiarsessao"));
$("voltarperg").onclick=()=>show("atend");
$("irpretalk").onclick=()=>show("pretalk");
$("voltarresumo").onclick=()=>show("resumo");

/* ---------- Resposta do MODO SESSÃO, devolutiva e script de confiança ---------- */
const md=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>");
/*PURO*/
function partesSessao(t){
 t=String(t||"");
 const i=t.search(/LISTA DO MURO/i);
 const dev=(i>=0?t.slice(0,t.lastIndexOf("\n",i)+1):t).trim();
 let script="";
 const reS=/SCRIPT DE CONFIAN[ÇC]\u0327?A/gi;let mm;
 while(script===""&&(mm=reS.exec(t))){const r=t.slice(mm.index),q=r.search(/[“"]/);
  if(q<0||q>200)continue;
  const resto=r.slice(q+1),f=resto.search(/[”"][ \t]*(\r?\n|$)/);script=(f>=0?resto.slice(0,f):resto).trim()}
 let muro="";const itens=[];
 if(i>=0){
  const corpo=[];let coletando=true;
  for(const l0 of t.slice(i).split(/\r\n|\n|\r/).slice(1)){
   const l=l0.trim().replace(/\*\*/g,"");
   if(/DECIS[ÃA]O CL[ÍI]NICA/i.test(l))break;
   corpo.push(l0);
   if(/^(Frase[- ]alavanca|Oferta)\b/i.test(l))coletando=false;
   if(coletando&&/^(\d+\s*[.):\-–]\s*\S|[-•*◦]\s+[“"]|[“"])/.test(l))itens.push((itens.length+1)+". "+l.replace(/^(\d+\s*[.):\-–]\s*|[-•*◦]\s+)/,""))}
  muro=corpo.join("\n").trim()}
 let ficha="";const fi=t.search(/SUGEST[ÃA]O DE FICHA DE PARTIDA/i);
 if(fi>=0)ficha=t.slice(fi).split(/\r\n|\n|\r/).slice(1).join("\n").trim();
 return{dev,achouMuro:i>=0,script,muro,itens,ficha}}
function idadeTxt(t){
 const NUM={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90};
 const x=String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const val=w=>{w=w.trim();if(/^\d{1,3}$/.test(w))return+w;const p=w.split(/\s+e\s+/);return p.length&&p.every(q=>NUM[q]!=null)?p.reduce((s,q)=>s+NUM[q],0):null};
 const fmt=(n,m)=>m?n+(n==1?" mês":" meses"):n+(n==1?" ano":" anos");
 for(const m of x.matchAll(/((?:vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa)\s+e\s+[a-z]+|\d{1,3}|[a-z]+)\s*(anos?|mes(?:es)?)\b/g)){const n=val(m[1]);if(n!=null)return fmt(n,m[2][0]=="m")}
 const d=x.match(/\b(\d{1,3})\b/);if(d)return fmt(+d[1],false);
 for(const w of x.split(/[^a-z]+/)){if(NUM[w]!=null&&w!="um"&&w!="uma")return fmt(NUM[w],false)}
 return""}
function htmlSessao(t){
 return String(t).split(/\r\n|\n|\r/).map(l=>l.trim()).filter(l=>l&&!/^[-–—_*]{3,}$/.test(l)).map(l=>{
  if(/^\p{Extended_Pictographic}/u.test(l)||/^\d+\.\s+[A-ZÀ-Ý][A-ZÀ-Ý\s:,.\-]+$/.test(l))return"<h3>"+md(l)+"</h3>";
  return"<p>"+md(l.replace(/^[•◦*-]\s+/,"• "))+"</p>"}).join("")}
/*FIMPURO*/
const resp=txt=>{if(!A)return"";const k=A.s.findIndex(s=>norm(s.q).includes(norm(txt)));return k>=0?(A.a[k]||""):""};
const PREF={sit:()=>resp("Em quais situações isso costuma aparecer"),sent:()=>resp("Qual sentimento aparece com mais intensidade")};
document.querySelectorAll("input[data-rgr]").forEach(x=>x.onchange=()=>{
 const k=x.dataset.rgr;
 if(x.checked)document.querySelectorAll('input[data-rgr="'+k+'"]').forEach(y=>{if(y!==x)y.checked=false});
 if(A){A.rg=A.rg||{};A.rg[k]=x.checked?x.value:"";persist()}});
const EMOS=[["medo","medo"],["tristeza","tristeza"],["raiva","raiva"],["angústia","angustia"],["frustração","frustracao"],["abandono","abandono"],["desespero","desespero"],["vergonha","vergonha"],["solidão","solidao"],["impotência","impotencia"],["rejeição","rejeicao"],["insegurança","inseguranca"],["desamparo","desamparo"]];
function emocoesDe(t){const x=String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),ach=[];
 EMOS.forEach(([lb,src])=>{const m=x.match(new RegExp("\\b(?:"+src+")\\b"));if(m)ach.push([m.index,lb])});
 /* culpa: só conta quando NÃO vem acompanhada do artigo "a" (ex.: "a culpa" não conta) */
 for(const m of x.matchAll(/\b(a\s+)?culpa\b/g)){if(!m[1]){ach.push([m.index,"culpa"]);break}}
 return ach.sort((p,q)=>p[0]-q[0]).map(p=>p[1])}
const juntaE=l=>l.length>1?l.slice(0,-1).join(", ")+" e "+l[l.length-1]:(l[0]||"");
/* Só as frases do relato que têm emoção registrada ou as palavras quero / queria / sinto */
function frasesChave(t){
 const fr=String(t||"").replace(/([.!?…]+)\s+/g,"$1\n").split(/\r?\n+/).map(x=>x.trim()).filter(Boolean);
 const ok=f=>emocoesDe(f).length>0||/\b(quero|queria|sinto)\b/.test(f.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase());
 return fr.filter(ok).join(" ")}

/* ---------- Perguntas direcionadas (Realidade radical) ---------- */
const PERG={
 geral:{t:"Base geral (serve para qualquer emoção)",q:["Uma criança dessa idade consegue controlar tudo o que acontece ao redor dela?","Ela consegue impedir que os adultos façam o que fazem?","Ela pode fazer algo em relação a [situação]? Sim ou não?","E, apesar de não conseguir controlar aquilo, você chegou até aqui?"],f:"Então ela não precisava controlar. Ela só precisava estar ali, e ela sobreviveu."},
 culpa:{t:"Culpa",q:["Uma criança dessa idade tem poder sobre [situação]? Sim ou não?","Ela conseguia impedir o que aconteceu? Sim ou não?","E mesmo sem poder impedir, ela sobreviveu?"],f:"Então não era responsabilidade dela. Ela só estava ali."},
 medo:{t:"Medo",q:["Mesmo com [situação] acontecendo, ela sobreviveu? Sim ou não?","Em algum momento o medo passou?","E hoje você está aqui?"],f:"Então, mesmo com o medo, ela atravessou."},
 imp:{t:"Impotência e paralisia",q:["Uma criança dessa idade pode fazer algo em relação a [situação]? Sim ou não?","Então ficar parada era possível?","E ela sobreviveu?"],f:"Então não fazer nada era exatamente o que cabia a ela."},
 aband:{t:"Abandono e solidão",q:["Uma criança dessa idade sobrevive sozinha? Sim ou não?","Então ela não ficou sozinha, porque ela sobreviveu.","Alguém fez o necessário, senão ela não estaria aqui. Não é?"],f:"Então ela não ficou sozinha para sempre."},
 rej:{t:"Rejeição e não ser vista",q:["Uma criança consegue controlar o que o adulto sente ou faz? Sim ou não?","Aquilo dependia dela?","E, mesmo assim, ela sobreviveu?"],f:"Então ela só precisava existir, e ela existiu."},
 verg:{t:"Vergonha e julgamento",q:["Uma criança dessa idade sabe o que está fazendo? Sim ou não?","Você acredita que hoje essa pessoa ainda é julgada por aquele dia? Sim ou não?","Você pode garantir que essa criança não vai ser julgada? (Se for “não”: “Então, mesmo que seja, ela sobrevive.”)"],f:"Ela sobreviveu ao dia, e sobrevive ao julgamento."},
 raiva:{t:"Raiva e injustiça",q:["Uma criança dessa idade consegue impedir que os adultos façam o que fazem? Sim ou não?","Aquilo estava nas mãos dela?","E, mesmo assim, ela sobreviveu?"],f:"Então não era dela. Ela só atravessou."},
 trist:{t:"Tristeza e perda",q:["Uma criança consegue impedir uma perda? Sim ou não?","Mesmo com essa dor, ela sobreviveu?"],f:"Então, mesmo com a dor, ela continuou."},
 resp:{t:"Responsabilidade precoce",q:["Aquilo era responsabilidade de uma criança dessa idade? Sim ou não?","Uma criança dessa idade consegue cuidar de tudo sozinha? Sim ou não?","Então, para ela estar viva, alguém fez o necessário. Não é?"],f:"Então ela não precisava dar conta. Ela só precisava estar ali."},
 insiste:{t:"Quando o paciente insiste em “eu poderia ter feito diferente”",q:["Uma criança dessa idade consegue controlar isso? Sim ou não?","Então ela fez o que era possível: estar ali. Não é?","E ela sobreviveu?"],f:""},
 fecha:{t:"Fechamento (antes de pedir que converse com a criança)",q:["Ela controlava aquilo? Sim ou não?","Ela podia mudar o que estava acontecendo? Sim ou não?","E, apesar disso, você chegou até aqui?"],f:"Então ela fez o que era possível. Ela sobreviveu."}
};
/* emoção detectada -> bloco da lista (ajuste aqui se quiser outra correspondência) */
const EMO2PERG={"medo":"medo","insegurança":"medo","culpa":"culpa","impotência":"imp","desespero":"imp","abandono":"aband","solidão":"aband","desamparo":"aband","rejeição":"rej","vergonha":"verg","raiva":"raiva","frustração":"raiva","tristeza":"trist"};
function blocoPerg(b,extra){
 const q=x=>x.replace(/\[situação\]/g,'<span class="falta">[situação]</span>'),n=b.q.length;
 return "<h4>"+b.t+(extra?" · "+extra:"")+"</h4><ul>"+b.q.map((x,i)=>"<li>“"+q(x)+"”"+(i==n-1&&b.f?" “"+b.f+"”":"")+"</li>").join("")+"</ul>"}
function htmlPerguntas(emos){
 const ordem=[],por={};
 emos.forEach(e=>{const k=EMO2PERG[e];if(!k)return;if(!por[k]){por[k]=[];ordem.push(k)}por[k].push(e)});
 let h='';
 h+=emos.length?'<div class="cnt">Emoções identificadas: '+emos.join(", ")+'.</div>':'<div class="cnt">Nenhuma emoção da lista identificada neste relato: mostrando só a base geral e o fechamento.</div>';
 h+=blocoPerg(PERG.geral);
 ordem.forEach(k=>{h+=blocoPerg(PERG[k],por[k].join(", "))});
 h+='<details><summary>Se necessário: responsabilidade precoce e “eu poderia ter feito diferente”</summary><div class="aplic">'+blocoPerg(PERG.resp)+blocoPerg(PERG.insiste)+'</div></details>';
 h+=blocoPerg(PERG.fecha);
 return h}
function emosSusp(){const t=A?(A.rs||""):($("sc_resp")?$("sc_resp").value:"");return emocoesDe(t)}
function negritoEmo(raw){
 raw=String(raw||"");const nm=[],ix=[];
 for(let k=0;k<raw.length;k++){const c=raw[k].normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();for(const ch of c){nm.push(ch);ix.push(k)}}
 const x=nm.join(""),mk=new Array(raw.length).fill(false);
 EMOS.forEach(([lb,src])=>{for(const m of x.matchAll(new RegExp("\\b(?:"+src+")\\b","g")))for(let k=m.index;k<m.index+m[0].length;k++)mk[ix[k]]=true});
 for(const m of x.matchAll(/\b(a\s+)?culpa\b/g)){if(m[1])continue;for(let k=m.index;k<m.index+m[0].length;k++)mk[ix[k]]=true}
 let o="",ab=false;
 for(let k=0;k<raw.length;k++){if(mk[k]&&!ab){o+="<b>";ab=true}if(!mk[k]&&ab){o+="</b>";ab=false}o+=esc(raw[k])}
 return o+(ab?"</b>":"")}
function dinamicos(){
 const l0=emosSusp();
 if($("sc_emos"))$("sc_emos").textContent=l0.length?"Emoções: "+l0.join(", "):"";
 if($("rg_emos"))$("rg_emos").value=l0.join(", ");
 document.querySelectorAll("[data-ecofull]").forEach(s=>{const k=s.dataset.ecofull,x=document.querySelector('[data-rg="'+k+'"]'),raw=x?x.value:"",M={pp1:"B",pp2:"C",pp3:"D"}[k];
  s.innerHTML=raw.trim()?negritoEmo(raw.trim()):'<span class="falta">[preencha a Memória '+M+']</span>'});
 const v=k=>{const x=document.querySelector('[data-rg="'+k+'"]');return x?x.value:""};
 document.querySelectorAll("[data-idade]").forEach(s=>{const i=idadeTxt(v(s.dataset.idade+"_idade"))||idadeTxt(v(s.dataset.idade));s.textContent=i||"[idade]";s.classList.toggle("falta",!i)});
 document.querySelectorAll("[data-emoshow]").forEach(s=>{const l=emocoesDe(v(s.dataset.emoshow));s.textContent=l.length?"Emoções: "+l.join(", "):""});
 document.querySelectorAll("[data-emo]").forEach(s=>{const l=emocoesDe(v(s.dataset.emo));s.textContent=l.length?juntaE(l.slice(0,4)):"[desprotegido, rejeitado]";s.classList.toggle("falta",!l.length)});
 document.querySelectorAll("[data-perg]").forEach(s=>{const l=emocoesDe(v(s.dataset.perg)),sig=l.join("|");if(s.dataset.sig===sig&&s.innerHTML)return;s.dataset.sig=sig;s.innerHTML=htmlPerguntas(l)});
 document.querySelectorAll("[data-emoref]").forEach(s=>{const l=emocoesDe([v("ref1"),v("ref2"),v("recente")].join(". "));s.textContent=l.length?juntaE(l.slice(0,4)):"[sentimento]";s.classList.toggle("falta",!l.length)});
 document.querySelectorAll("[data-emoq]").forEach(s=>{const l=emocoesDe(v(s.dataset.emoq));s.textContent=l.length?" em relação a "+juntaE(l):""});
 document.querySelectorAll("[data-emolist]").forEach(s=>{const l=emocoesDe(v(s.dataset.emolist));s.textContent=l.length?juntaE(l)+".":""});
 document.querySelectorAll("[data-eco]").forEach(s=>{const raw=v(s.dataset.eco).trim(),M={pp1:"B",pp2:"C",pp3:"D"}[s.dataset.eco];let t=frasesChave(raw);
  s.textContent=t||(raw?"[nenhuma frase com emoção, \"quero\", \"queria\" ou \"sinto\" no relato da Memória "+M+"]":"[preencha a Memória "+M+"]");s.classList.toggle("falta",!t)})}
document.querySelectorAll("[data-rg]").forEach(x=>x.oninput=()=>{if(A){A.rg=A.rg||{};A.rg[x.dataset.rg]=x.value;persist()}dinamicos()});
const sessaoTxt=()=>A?(A.sc||""):$("sc_cola").value;
const atualizaStatusScript=()=>{const el=$("sc_status");if(!el)return;const t=sessaoTxt();let ok=false;try{ok=!!(t.trim()&&partesSessao(t).script)}catch(e){}
 el.hidden=false;el.className="cnt";el.style.cssText="margin:12px 0;padding:12px 16px;border-radius:10px;color:#fff;font-weight:600;background:"+(ok?"#1e7e34":"#c0392b");
 el.textContent=ok?"✔ Script de Confiança gerado":"✖ Script de Confiança não encontrado. A Parte 3 da página Suspiro fisiológico terá um campo para você preencher manualmente."};
const vazio=m=>'<p class="cnt">'+m+"</p>";
function carregarSessao(id){
 if(id=="pretalk"){$("sc_cola").value=A?A.sc||"":$("sc_cola").value;$("sc_aviso").hidden=!!A;atualizaStatusScript()}
 if(id=="devolutiva"){
  const t=sessaoTxt(),p=partesSessao(t);
  $("dv_texto").innerHTML=!t.trim()?vazio("Nenhuma resposta do MODO SESSÃO foi colada. Volte à página Explicação da Técnica antes de iniciar e cole a resposta no campo do final."):(p.achouMuro?"":vazio("Não encontrei “LISTA DO MURO” no texto colado. Mostrando o texto inteiro."))+htmlSessao(p.dev);
  $("sc_ok").value=A?A.fs||"":$("sc_ok").value}
 if(id=="regressao"){
  const t=sessaoTxt(),p=partesSessao(t);
  $("rg_ficha").innerHTML=!t.trim()?vazio("Nenhuma resposta do MODO SESSÃO foi colada. Cole-a na página Explicação da Técnica antes de iniciar."):p.ficha?htmlSessao(p.ficha):vazio("Não encontrei “SUGESTÃO DE FICHA DE PARTIDA” no texto colado.");
  document.querySelectorAll("[data-rg]").forEach(x=>{if(A){const k=x.dataset.rg;x.value=A.rg&&A.rg[k]!=null?A.rg[k]:(PREF[k]?PREF[k]():"")}});
  if(A)document.querySelectorAll("input[data-rgr]").forEach(x=>{x.checked=!!(A.rg&&A.rg[x.dataset.rgr]==x.value)});
  dinamicos();
  $("rg_muro").innerHTML=!t.trim()?vazio("Nenhuma resposta do MODO SESSÃO foi colada. Cole-a na página Explicação da Técnica antes de iniciar."):p.muro?htmlSessao(p.muro):vazio("Não encontrei a Lista do Muro no texto colado.")}
 if(id=="suspiro"){
  $("sc_resp").value=A?A.rs||"":$("sc_resp").value;dinamicos();
  const t=sessaoTxt(),p=partesSessao(t);
  $("sc_muro").innerHTML=!t.trim()?vazio("Nenhuma resposta do MODO SESSÃO foi colada. Cole-a na página Explicação da Técnica antes de iniciar."):p.itens.length?p.itens.map(l=>"<p>"+md(l)+"</p>").join(""):vazio(p.achouMuro?"Encontrei “LISTA DO MURO”, mas não achei itens (linhas numeradas ou entre aspas) logo abaixo.":"Não encontrei “LISTA DO MURO” no texto colado.");
  $("sc_script").innerHTML=!t.trim()?vazio("Nenhuma resposta do MODO SESSÃO foi colada. Volte à página Explicação da Técnica antes de iniciar e cole a resposta no campo do final."):p.script?p.script.split(/\r?\n/).filter(l=>l.trim()).map(l=>"<p>“"+md(l.trim())+"”</p>").join(""):vazio("Não encontrei o Script de Confiança (item 3, Briefing pré-regressão) no texto colado. Preencha manualmente no campo abaixo.");const semScript=!(t.trim()&&p.script);$("sc_manual").hidden=!semScript;$("sc_man").value=A?A.scm||"":$("sc_man").value}}
$("sc_cola").oninput=()=>{if(A){A.sc=$("sc_cola").value;persist()}atualizaStatusScript()};
$("sc_man").oninput=()=>{if(A){A.scm=$("sc_man").value;persist()}};
$("sc_ok").oninput=()=>{if(A){A.fs=$("sc_ok").value;persist()}};
$("sc_resp").oninput=()=>{if(A){A.rs=$("sc_resp").value;persist()}dinamicos()};
$("voltarsuspiro").onclick=()=>show("suspiro");

$("bv_prox").onclick=()=>{stop();show(A?"atend":"setup")};
/* ---------- Navegação do fluxo: qualquer botão com data-go ---------- */
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{
 const p=b.dataset.go;stop();
 if(p=="home")home();else show(p)});
home();

/* ---------- Banco de respostas, Contato Instagram e áudio das Boas Vindas ---------- */
/* extras.js - Banco de respostas, Contato Instagram, Boas Vindas por áudio */
(function () {
  'use strict';

  function load(key) {
    try { var v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function save(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); return true; }
    catch (e) { return false; }
  }
  function norm(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* Lista com título visível e conteúdo oculto (reutilizada nas duas páginas) */
  function criaBanco(cfg) {
    var editando = null;

    function render() {
      var itens = load(cfg.key), q = norm($(cfg.busca).value), out = '', n = 0;
      itens.forEach(function (it, idx) {
        if (q && norm(it.t).indexOf(q) < 0 && norm(it.c).indexOf(q) < 0) return;
        n++;
        out += '<details><summary><b>' + esc(it.t) + '</b></summary><div class="aplic">' +
          '<p style="white-space:pre-wrap">' + esc(it.c) + '</p>' +
          '<div class="row"><button data-copy="' + idx + '">Copiar</button>' +
          '<button data-edit="' + idx + '">Editar</button>' +
          '<button data-del="' + idx + '">Excluir</button></div></div></details>';
      });
      if (!n) out = '<div class="cnt">' + (itens.length ? 'Nada encontrado para essa busca.' : cfg.vazio) + '</div>';
      $(cfg.lista).innerHTML = out;
    }

    function limpaForm() {
      editando = null;
      $(cfg.t).value = ''; $(cfg.c).value = '';
      $(cfg.ftit).textContent = cfg.novoTitulo;
      $(cfg.cancel).hidden = true;
    }

    $(cfg.busca).addEventListener('input', render);

    $(cfg.salvar).addEventListener('click', function () {
      var t = $(cfg.t).value.trim(), c = $(cfg.c).value.trim(), msg = $(cfg.msg);
      if (!t || !c) { msg.textContent = 'Preencha os dois campos antes de salvar.'; return; }
      var itens = load(cfg.key);
      if (editando !== null && itens[editando]) { itens[editando] = { t: t, c: c }; }
      else { itens.unshift({ t: t, c: c }); }
      if (save(cfg.key, itens)) { msg.textContent = 'Salvo neste aparelho.'; limpaForm(); render(); }
      else { msg.textContent = 'Não foi possível salvar (armazenamento do navegador cheio ou bloqueado).'; }
    });

    $(cfg.cancel).addEventListener('click', function () { limpaForm(); $(cfg.msg).textContent = ''; });

    $(cfg.lista).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var itens = load(cfg.key), idx;
      if (b.hasAttribute('data-del')) {
        idx = +b.getAttribute('data-del');
        if (confirm('Excluir "' + itens[idx].t + '"?')) { itens.splice(idx, 1); save(cfg.key, itens); render(); }
      } else if (b.hasAttribute('data-edit')) {
        idx = +b.getAttribute('data-edit');
        editando = idx;
        $(cfg.t).value = itens[idx].t; $(cfg.c).value = itens[idx].c;
        $(cfg.ftit).textContent = 'Editando';
        $(cfg.cancel).hidden = false;
        $(cfg.t).scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (b.hasAttribute('data-copy')) {
        idx = +b.getAttribute('data-copy');
        var txt = itens[idx].c;
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject())
          .then(function () { b.textContent = 'Copiado'; })
          .catch(function () { b.textContent = 'Selecione e copie manualmente'; });
      }
    });

    $(cfg.abrir).addEventListener('click', function () { render(); show(cfg.sec); });
    render();
    renders.push(render);
  }
  var renders = [];
  window.rb7Recarrega = function () { renders.forEach(function (r) { r(); }); };

  criaBanco({
    key: 'rb7_situacoes_adversas', sec: 'sit', abrir: 'irsit', voltar: 'sit_voltar',
    busca: 'sit_busca', lista: 'sit_lista', t: 'sit_t', c: 'sit_c', ftit: 'sit_ftit',
    salvar: 'sit_salvar', cancel: 'sit_cancel', msg: 'sit_msg',
    novoTitulo: 'Nova resposta', vazio: 'Nenhuma resposta salva ainda.'
  });
  criaBanco({
    key: 'rb7_contato_instagram', sec: 'insta', abrir: 'irinsta', voltar: 'ig_voltar',
    busca: 'ig_busca', lista: 'ig_lista', t: 'ig_t', c: 'ig_c', ftit: 'ig_ftit',
    salvar: 'ig_salvar', cancel: 'ig_cancel', msg: 'ig_msg',
    novoTitulo: 'Novo contato', vazio: 'Nenhum contato salvo ainda.'
  });

  /* Novo paciente: o app.js já abre as Boas Vindas; aqui só limpa a resposta do paciente anterior */
  $('novo').addEventListener('click', function () {
    var t = $('bv_conheceu'); if (t) t.value = '';
    try { localStorage.removeItem('rb7_bv_conheceu'); } catch (x) {}
  });

  /* Boas Vindas: resposta por áudio */
  var KEY_BV = 'rb7_bv_conheceu';
  var ta = $('bv_conheceu'), mic = $('bv_mic'), msg = $('bv_msg');
  try { ta.value = localStorage.getItem(KEY_BV) || ''; } catch (e) {}
  ta.addEventListener('input', function () { try { localStorage.setItem(KEY_BV, ta.value); } catch (e) {} });
  $('bv_limpar').addEventListener('click', function () {
    ta.value = ''; try { localStorage.removeItem(KEY_BV); } catch (e) {}
  });

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, ativo = false, base = '';
  if (!SR) {
    mic.disabled = true;
    msg.textContent = 'Este navegador não tem reconhecimento de voz. Use o Chrome (Android/computador) ou o Safari recente.';
  } else {
    mic.addEventListener('click', function () {
      if (ativo) { ativo = false; if (rec) rec.stop(); return; }
      rec = new SR();
      rec.lang = 'pt-BR'; rec.continuous = true; rec.interimResults = true;
      base = ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '';
      rec.onresult = function (ev) {
        var fin = '', par = '';
        for (var i = 0; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) fin += ev.results[i][0].transcript;
          else par += ev.results[i][0].transcript;
        }
        ta.value = base + fin + par;
        try { localStorage.setItem(KEY_BV, ta.value); } catch (e) {}
      };
      rec.onend = function () {
        if (ativo) { base = ta.value ? ta.value.replace(/\s+$/, '') + ' ' : ''; try { rec.start(); } catch (e) {} return; }
        mic.textContent = '🎤 Gravar resposta'; msg.textContent = '';
      };
      rec.onerror = function (ev) {
        if (ev.error === 'no-speech' || ev.error === 'aborted') return;
        ativo = false;
        msg.textContent = ev.error === 'not-allowed' ? 'Permita o uso do microfone no navegador.' : 'Erro no reconhecimento de voz: ' + ev.error;
        mic.textContent = '🎤 Gravar resposta';
      };
      ativo = true; mic.textContent = '⏹ Parar'; msg.textContent = 'Ouvindo…';
      try { rec.start(); } catch (e) { ativo = false; }
    });
  }
})();

/* ---------- Microfone nos campos marcados com data-voz ---------- */
(function(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let atual=null;
  const pararAtual=()=>{if(atual){atual.ativo=false;try{atual.rec.stop()}catch(e){}atual=null}};
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-go],#voltarresumo"))pararAtual()},true);
  document.querySelectorAll("textarea[data-voz]").forEach(ta=>{
    const box=document.createElement("div");
    box.className="row";
    const btn=document.createElement("button");
    btn.type="button";btn.textContent="🎤 Gravar";btn.style.cssText="padding:4px 10px;font-size:13px;min-height:0;height:auto;width:auto;flex:0 0 auto";
    const msg=document.createElement("div");
    msg.className="cnt";
    box.appendChild(btn);
    ta.insertAdjacentElement("afterend",box);
    box.insertAdjacentElement("afterend",msg);
    if(!SR){btn.disabled=true;msg.textContent="Este navegador não tem reconhecimento de voz. Use o Chrome (Android/computador) ou o Safari recente.";return}
    const reset=()=>{btn.textContent="🎤 Gravar";msg.textContent=""};
    btn.onclick=()=>{
      if(atual&&atual.ta===ta){pararAtual();reset();return}
      pararAtual();
      const rec=new SR();rec.lang="pt-BR";rec.continuous=true;rec.interimResults=true;
      const est={rec,ta,ativo:true,base:""};
      const fixaBase=()=>{est.base=ta.value?ta.value.replace(/\s+$/,"")+" ":""};
      fixaBase();
      rec.onresult=ev=>{
        let fin="",par="";
        for(let i=0;i<ev.results.length;i++){const r=ev.results[i];if(r.isFinal)fin+=r[0].transcript;else par+=r[0].transcript}
        ta.value=est.base+fin+par;
        ta.dispatchEvent(new Event("input",{bubbles:true}));
      };
      rec.onend=()=>{
        if(est.ativo){fixaBase();try{rec.start()}catch(e){}return}
        reset();
      };
      rec.onerror=ev=>{
        if(ev.error==="no-speech"||ev.error==="aborted")return;
        est.ativo=false;
        msg.textContent=ev.error==="not-allowed"?"Permita o uso do microfone no navegador.":"Erro no reconhecimento de voz: "+ev.error;
        btn.textContent="🎤 Gravar";
      };
      atual=est;btn.textContent="⏹ Parar";msg.textContent="Ouvindo…";
      try{rec.start()}catch(e){est.ativo=false;atual=null;reset()}
    };
  });
})();

/* ---------- Cronômetro da sessão: visível das Boas Vindas ao Encerramento ---------- */
(function(){
  const KC="rb7_cronometro",PAGS=["fluxo","boasvindas","setup","previa","atend","resumo","pretalk","devolutiva","suspiro","regressao","retorno","indicacao","encerramento"];
  let est={acum:0,ini:null};
  try{const v=JSON.parse(localStorage.getItem(KC));if(v&&typeof v.acum=="number")est={acum:v.acum,ini:typeof v.ini=="number"?v.ini:null}}catch(e){}
  const el=$("cron"),tm=$("cron_t"),bt=$("cron_b"),rs=$("cron_r");
  const ms=()=>est.acum+(est.ini?Date.now()-est.ini:0);
  const p2=n=>String(n).padStart(2,"0");
  const fmt=t=>{const s=Math.floor(t/1000);return p2(Math.floor(s/3600))+":"+p2(Math.floor(s%3600/60))+":"+p2(s%60)};
  const grava=()=>{try{localStorage.setItem(KC,JSON.stringify(est))}catch(e){}};
  function desenha(){tm.textContent=fmt(ms());bt.textContent=est.ini?"⏸ Parar":"▶ "+(est.acum?"Continuar":"Iniciar");bt.classList.toggle("on",!!est.ini)}
  bt.onclick=()=>{if(est.ini){est.acum+=Date.now()-est.ini;est.ini=null}else est.ini=Date.now();grava();desenha()};
  rs.onclick=()=>{if(ms()>0&&!confirm("Zerar o cronômetro?"))return;est={acum:0,ini:null};grava();desenha()};
  window.rb7Cron=id=>{const v=PAGS.indexOf(id)>=0;el.hidden=!v;document.body.classList.toggle("com-cron",v)};
  /* novo paciente começa com o cronômetro zerado */
  $("novo").addEventListener("click",()=>{est={acum:0,ini:null};grava();desenha()});
  setInterval(desenha,250);desenha();
})();
