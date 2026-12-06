"use strict";
const $=id=>document.getElementById(id);
const n1=()=>Number($("pop-size").value);
const option=id=>$(id).value;
const rng=seed=>{let x=seed>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}};
const shuffle=(list,r)=>{let a=list.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
const choose=(a,r)=>a[Math.floor(r()*a.length)];
const count=(a,type)=>a.filter(v=>v===type).length;
const percent=(n,d)=>d?(100*n/d).toFixed(1)+"%":"—";
const proportion=(n,d)=>d?n/d:null;
const series=(a,b)=>Array(a).fill(0).concat(Array(b).fill(1));
function table(headers,rows){return '<table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+v+'</th>':'<td>'+v+'</td>').join("")+'</tr>').join("")+'</tbody></table>'}
function download(name,headers,rows){const blob=new Blob([headers.join(",")+"\n"+rows.map(r=>r.join(",")).join("\n")],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const plant=t=>t===0?'<svg viewBox="0 0 50 60" aria-hidden="true"><path d="M25 53V12M25 36L12 23M25 40L39 27" stroke="#245b43" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M25 20Q8 4 12 23Q19 30 25 26M25 25Q26 6 42 10Q42 27 25 31M24 39Q9 25 5 36Q10 48 24 44M26 41Q39 24 46 35Q44 48 26 47" fill="#2e8053" stroke="#215f46" stroke-width="1.4"/><path d="M29 53H20" stroke="#6c5436" stroke-width="4"/></svg>':'<svg viewBox="0 0 50 60" aria-hidden="true"><path d="M25 52V13M25 34L13 23M25 40L36 26" stroke="#65783d" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M25 25Q5 5 7 21Q12 32 25 30M25 30Q33 8 46 15Q42 31 25 36M25 44Q8 32 6 41Q11 52 25 47" fill="#b3a04d" stroke="#876b2f" stroke-width="1.4"/><path d="M29 53H20" stroke="#6c5436" stroke-width="4"/></svg>';
const beetle=t=>'<svg viewBox="0 0 48 58" aria-hidden="true"><g stroke="#382f26" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M19 16L8 10M29 16L40 10M17 25L4 19M17 32L3 34M18 40L7 49M31 25L44 19M31 32L45 34M30 40L41 49"/></g><ellipse cx="24" cy="33" rx="13" ry="18" fill="'+(t===0?'#32674b':'#c18a45')+'" stroke="#382f26" stroke-width="2"/><circle cx="24" cy="12" r="7" fill="#493d2d"/>'+(t===0?'<path d="M20 19V47M27 19V47" stroke="#d9e4b1" stroke-width="3"/>':'<g fill="#352820"><circle cx="19" cy="26" r="2.6"/><circle cx="28" cy="31" r="2.6"/><circle cx="18" cy="39" r="2.6"/><circle cx="29" cy="43" r="2.6"/></g>')+'</svg>';
function organisms(el,a,{kind="plant",dead=[],migrants=[]}={}){
 const isPlant=kind==="plant",labels=isPlant?["T","S"]:["≡","●"];
 el.innerHTML=a.length?a.map((t,i)=>'<div class="organism '+(isPlant?["tolerant","sensitive"][t]:["stripe","spot"][t])+(dead.includes(i)?" dead":"")+(migrants.includes(i)?" migrant":"")+'" aria-hidden="true">'+(isPlant?plant(t):beetle(t))+'<span class="tag">'+labels[t]+'</span></div>').join(""):'<p style="grid-column:1/-1;background:white;padding:6px;border-radius:6px;">No living individuals</p>';
 el.setAttribute("aria-label",isPlant?('Plants: '+count(a,0)+' tolerant, '+count(a,1)+' less tolerant; '+dead.length+' marked as lost; '+migrants.length+' migrants.'):('Beetles: '+count(a,0)+' striped, '+count(a,1)+' spotted; '+dead.length+' marked as lost.'));
}
let s1Seed=137,s1,s1timer=null;
function pause1(){clearInterval(s1timer);s1timer=null;$("s1-play").disabled=false;$("s1-pause").disabled=true}
const mechanismNotes={selection:"Drought favors tolerant plants; survival probabilities differ by phenotype.",drift:"Storm survival is random and independent of phenotype. Strong storms leave fewer survivors.",flow:"Incoming seeds carry the tolerant phenotype. They replace a fraction of locally produced offspring.",control:"Both classes survive with equal probability. Chance still produces genetic drift."};
function init1(){
 pause1();let r=rng(s1Seed),n=n1();
 s1={r,gen:0,phase:0,pop:shuffle(series(n/2,n/2),r),survivors:[],dead:[],migrants:[],rows:[],n};
 s1.rows.push([0,n/2,n/2,n,50.0]);$("mechanism-help").textContent=mechanismNotes[option("mechanism")];render1();
}
function render1(){
 const {gen,phase,pop,survivors,dead,migrants,rows}=s1;
 const m=option("mechanism");
 $("s1-landscape").classList.toggle("mild",m==="control"||m==="flow");
 let living=phase===1?survivors:pop;
 organisms($("plant-grid"),pop,{dead:phase===1?dead:[],migrants:phase===0?migrants:[]});
 $("s1-trial").textContent="Trial "+s1Seed;
 $("s1-phase").textContent="Generation "+gen+(phase===1?" · survival":" · population");
 $("s1-title").textContent=phase===1?"Who survived?":gen===0?"Meet the population":"Meet the offspring";
 $("s1-narrative").textContent=phase===1?(survivors.length?dead.length+" plants did not survive. "+survivors.length+" remain. Next, surviving plants contribute offspring.":"No plants survived. Without reproduction or incoming seeds, this modeled population is extinct."):(gen===0?"Both phenotype classes start at 50%. Use Step to apply the selected mechanism.":pop.length?(m==="flow"?migrants.length+" outlined incoming seeds joined the new generation.":"The new generation inherited phenotype classes from surviving parents.")+" Compare the proportions with the starting population.":"The population is extinct. Reset or change an experimental condition.");
 $("s1-metrics").innerHTML=[["Living plants",living.length],["Tolerant",count(living,0)],["Less tolerant",count(living,1)],["Tolerant %",percent(count(living,0),living.length)]].map(([k,v])=>'<div class="metric"><b>'+v+'</b><span>'+k+'</span></div>').join("");
 $("s1-data").innerHTML=table(["Generation","Tolerant","Less tolerant","Total","Tolerant %"],rows.map(r=>[...r.slice(0,4),r[4]===null?"—":r[4].toFixed(1)+"%"]));
 const ended=gen>=12||(phase===0&&pop.length===0);$("s1-step").disabled=ended;$("s1-play").disabled=ended||!!s1timer;if(ended)pause1();$("s1-play").disabled=ended||!!s1timer;
}
function step1(){
 if(s1.gen>=12||(s1.phase===0&&!s1.pop.length))return;
 const {r,pop,n}=s1,m=option("mechanism"),strong=option("intensity")==="high";
 if(s1.phase===0){
  let rates=m==="selection"?(strong?[.86,.20]:[.82,.52]):m==="drift"?(strong?[.17,.17]:[.48,.48]):m==="control"?[.85,.85]:[.95,.95];
  s1.dead=[];s1.survivors=[];pop.forEach((t,i)=>{if(r()<rates[t])s1.survivors.push(t);else s1.dead.push(i)});
  s1.phase=1;
 }else{
  const incoming=m==="flow"?Math.round(n*(strong?.35:.15)):0;
  let next=s1.survivors.length?Array.from({length:n-incoming},()=>choose(s1.survivors,r)):[];s1.migrants=[];
  for(let i=0;i<incoming;i++){s1.migrants.push(next.length);next.push(0)}
  s1.pop=next;s1.phase=0;s1.gen++;s1.rows.push([s1.gen,count(next,0),count(next,1),next.length,next.length?100*count(next,0)/next.length:null]);
 }
 render1();
}
$("s1-step").onclick=()=>{pause1();step1()};$("s1-play").onclick=()=>{if(!s1timer){s1timer=setInterval(step1,1000);$("s1-play").disabled=true;$("s1-pause").disabled=false;step1()}};$("s1-pause").onclick=()=>{pause1();render1()};$("s1-reset").onclick=init1;$("s1-new").onclick=()=>{s1Seed=(s1Seed+7919)>>>0;init1()};
["mechanism","pop-size","intensity"].forEach(id=>$(id).onchange=init1);
$("s1-export").onclick=()=>download("changing-populations.csv",["generation","tolerant","less_tolerant","total","tolerant_percent"],s1.rows);
let s2Seed=251,s2,s2timer=null;
function pause2(){clearInterval(s2timer);s2timer=null;$("s2-play").disabled=false;$("s2-pause").disabled=true}
const habitatRates=i=>option("habitat")==="same"?[.84,.55]:i===0?[.86,.48]:[.48,.86];
function init2(){
 pause2();let r=rng(s2Seed);s2={r,gen:0,a:shuffle(series(10,10),r),b:shuffle(series(10,10),r),rows:[],last:"Both islands start with the same proportion of traits."};
 record2();$("mating-result").textContent="Test mating after several generations. A difference in appearance is not the same as reproductive isolation.";render2();
}
function record2(){const {gen,a,b}=s2;s2.rows.push([gen,a.length,count(a,0),a.length?100*count(a,0)/a.length:null,b.length,count(b,0),b.length?100*count(b,0)/b.length:null])}
function breed(list,r){
 if(list.length<2)return [];
 const specific=option("mating")==="specific";
 let pairs=[];for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)if(!specific||list[i]===list[j])pairs.push([list[i],list[j]]);
 return pairs.length?Array.from({length:20},()=>choose(choose(pairs,r),r)):[];
}
function step2(){
 if(s2.gen>=12||(!s2.a.length&&!s2.b.length))return;
 const {r}=s2,gen=s2.gen+1,connected=option("barrier")==="connected",shock=option("shock")==="severe"&&gen===5;
 let a=s2.a.filter(t=>r()<habitatRates(0)[t]),b=s2.b.filter(t=>r()<(shock?.07:habitatRates(1)[t]));
 let sa=a.length,sb=b.length,moveA=0,moveB=0;
 if(connected){
  a=shuffle(a,r);b=shuffle(b,r);moveA=Math.min(5,a.length);moveB=Math.min(5,b.length);
  const fromA=a.splice(0,moveA),fromB=b.splice(0,moveB);a=a.concat(fromB);b=b.concat(fromA);
 }
 s2.a=breed(a,r);s2.b=breed(b,r);s2.gen=gen;
 s2.last=(shock?"Severe storm on B. ":"")+"Survivors before migration: A "+sa+", B "+sb+". "+(connected?moveA+" moved A→B; "+moveB+" moved B→A. ":"No migration. ")+(s2.a.length&&s2.b.length?"Both produced offspring.":"At least one island did not produce offspring; an empty population may be recolonized only if migration is enabled.");
 record2();$("mating-result").textContent="Population changed. Test cross-island mating again.";render2();
}
function render2(){
 let {a,b,gen,rows,last}=s2;
 $("s2-phase").textContent="Generation "+gen;$("s2-trial").textContent="Trial "+s2Seed;
 $("s2-title").textContent=gen===0?"One ancestral population, two islands":"Compare the two populations";
 $("water-label").textContent=option("barrier")==="connected"?"↔ Migration":"Ocean barrier";
 document.querySelector(".island-scene").classList.toggle("same",option("habitat")==="same");
 organisms($("beetles-a"),a,{kind:"beetle"});organisms($("beetles-b"),b,{kind:"beetle"});
 $("a-count").textContent=a.length+" beetles · "+percent(count(a,0),a.length)+" striped";
 $("b-count").textContent=b.length+" beetles · "+percent(count(b,0),b.length)+" striped";
 $("s2-narrative").textContent=last;
 $("s2-data").innerHTML=table(["Gen.","A total","A striped","A striped %","B total","B striped","B striped %"],rows.map(row=>row.map((x,i)=>i===3||i===6?(x===null?"—":x.toFixed(1)+"%"):x)));
 let end=gen>=12||(!a.length&&!b.length);if(end)pause2();$("s2-step").disabled=end;$("s2-play").disabled=end||!!s2timer;
}
function matingTest(){
 pause2();const {a,b}=s2;if(!a.length||!b.length){$("mating-result").textContent="No cross-island mating test is possible: one or both populations are absent. Extirpation is not evidence of reproductive isolation.";render2();return}
 let compatible=option("mating")==="open"?a.length*b.length:count(a,0)*count(b,0)+count(a,1)*count(b,1);
 const total=a.length*b.length;
 $("mating-result").textContent=compatible+" of "+total+" possible pairs are compatible ("+percent(compatible,total)+") under the chosen rule. "+(compatible===0?"No compatible pairs in this model; this represents a mating barrier.":"Some pairings remain possible.")+" This is a model of mate recognition, not a real fertility test or a demonstration that two species exist.";
 render2();
}
$("s2-step").onclick=()=>{pause2();step2()};$("s2-play").onclick=()=>{if(!s2timer){s2timer=setInterval(step2,1000);$("s2-play").disabled=true;$("s2-pause").disabled=false;step2()}};$("s2-pause").onclick=()=>{pause2();render2()};$("s2-test").onclick=matingTest;$("s2-reset").onclick=init2;$("s2-new").onclick=()=>{s2Seed=(s2Seed+7919)>>>0;init2()};
["barrier","habitat","mating","shock"].forEach(id=>$(id).onchange=init2);
$("s2-export").onclick=()=>download("islands-apart.csv",["generation","A_total","A_striped","A_striped_percent","B_total","B_striped","B_striped_percent"],s2.rows);
function art(inner,label){return '<svg viewBox="0 0 320 200" role="img" aria-label="'+label+'">'+inner+'</svg>'}
const specimen=[
 {name:"Cyanobacterium",habitat:"Microscopic · coastal microbial mat",domain:"Bacteria",group:"",traits:["Cell organization: no membrane-bound nucleus.","Cell wall chemistry: peptidoglycan is present.","Metabolism: uses light energy to make sugars and releases oxygen."],reason:"The cell lacks a nucleus, and peptidoglycan supports classification as Bacteria. Photosynthesis alone does not make it a plant.",image:art('<g transform="translate(26 72) rotate(7)">'+Array.from({length:9},(_,i)=>'<rect x="'+(i*28)+'" y="'+(Math.sin(i*.7)*12)+'" width="27" height="42" rx="12" fill="#459b79" stroke="#166b66" stroke-width="2"/><circle cx="'+(i*28+13)+'" cy="'+(Math.sin(i*.7)*12+18)+'" r="4" fill="#8ed3a3"/>').join("")+'</g><text x="160" y="158" text-anchor="middle" fill="#173b68" font-size="15">Chain of photosynthetic cells</text>','Illustration of a chain of cyanobacterial cells')},
 {name:"Marine ammonia-oxidizing archaeon",habitat:"Microscopic · seawater",domain:"Archaea",group:"",traits:["Cell organization: no membrane-bound nucleus.","Membrane chemistry: characteristic archaeal ether-linked lipids.","Metabolism: obtains energy by oxidizing ammonia."],reason:"The lipid chemistry identifies an archaeal lineage. Both Bacteria and Archaea are prokaryotic; shape and habitat alone do not distinguish them.",image:art('<g transform="translate(82 46)"><ellipse cx="80" cy="55" rx="73" ry="40" fill="#f1c9a5" stroke="#ac6a45" stroke-width="5"/><ellipse cx="80" cy="55" rx="64" ry="31" fill="#f7e3c8" stroke="#c68a61" stroke-width="2"/><path d="M48 52q20-26 39 1t-25 17q-22-13 0-22t32 6" fill="none" stroke="#7b5f92" stroke-width="3"/><g fill="#9e6c51"><circle cx="36" cy="47" r="3"/><circle cx="59" cy="72" r="3"/><circle cx="113" cy="50" r="3"/><circle cx="100" cy="70" r="3"/></g></g><text x="160" y="157" text-anchor="middle" fill="#173b68" font-size="15">No nucleus</text>','Schematic of a single archaeal cell and internal DNA')},
 {name:"Diatom",habitat:"Microscopic · plankton or rock surfaces",domain:"Eukarya",group:"Protist / alga",traits:["Cell organization: nucleus and chloroplasts.","Structure: intricate silica shell.","Metabolism: photosynthesis."],reason:"The nucleus establishes Eukarya. A diatom is a photosynthetic alga in a eukaryotic lineage distinct from land plants.",image:art('<ellipse cx="160" cy="95" rx="115" ry="42" fill="#e5d89b" stroke="#a68840" stroke-width="4"/><ellipse cx="160" cy="95" rx="104" ry="33" fill="#f5f0ca" stroke="#a68840" stroke-width="2"/>'+Array.from({length:15},(_,i)=>'<path d="M'+(64+i*13)+' 72V118" stroke="#b49c59" stroke-width="1.4"/>').join("")+'<ellipse cx="116" cy="96" rx="24" ry="20" fill="#9caa50"/><ellipse cx="203" cy="96" rx="24" ry="20" fill="#9caa50"/><circle cx="160" cy="96" r="13" fill="#967fac"/><text x="160" y="158" text-anchor="middle" fill="#173b68" font-size="15">Silica shell · chloroplasts</text>','Schematic diatom with silica shell and chloroplasts')},
 {name:"Giant kelp",habitat:"Marine · rocky reef",domain:"Eukarya",group:"Protist / alga",traits:["Cell organization: nucleus and plastids.","Structure: holdfast, stipe and blades; no true roots, stems or leaves of land plants.","Molecular evidence: brown algal lineage."],reason:"Giant kelp is a multicellular brown alga. Its plant-like structures serve similar functions but do not place kelp within land plants.",image:art('<rect width="320" height="200" fill="#b4dce6"/><path d="M0 172Q50 164 110 176T220 167T320 176V200H0Z" fill="#8c8770"/><g fill="none" stroke="#796d30" stroke-width="6"><path d="M157 181Q120 126 142 90T160 12"/><path d="M170 179Q207 129 194 83T206 6"/><path d="M151 180Q89 133 99 64"/></g><g fill="#a69739" stroke="#726d2e" stroke-width="2"><path d="M142 95Q65 60 53 81Q70 112 142 95"/><path d="M153 52Q213 17 236 33Q213 65 153 52"/><path d="M192 82Q254 47 283 65Q267 91 192 82"/><path d="M187 116Q236 108 274 126Q237 148 187 116"/><path d="M100 99Q42 111 35 88Q64 71 100 99"/><path d="M142 135Q75 115 84 149Q113 164 142 135"/></g><path d="M148 177l-16 10m20-8l-2 14m15-14l14 10m-8-12l20 1" stroke="#6c5d30" stroke-width="5"/><text x="16" y="190" fill="#fff" font-size="12">Holdfast on rock</text>','Illustration of giant kelp attached to rock by a holdfast')},
 {name:"Soil decomposer fungus",habitat:"Terrestrial · leaf litter",domain:"Eukarya",group:"Fungi",traits:["Cell organization: nucleus; no chloroplasts.","Cell walls contain chitin.","Nutrition: releases enzymes outside cells and absorbs nutrients."],reason:"A nucleus places this organism in Eukarya. Chitin walls and absorptive nutrition support classification as a fungus.",image:art('<rect width="320" height="200" fill="#e0ead8"/><path d="M0 143Q100 123 190 143T320 137V200H0Z" fill="#967a50"/><g stroke="#f2e0bf" stroke-width="3" fill="none"><path d="M146 143l-20 25-48 16m48-16-10 22m35-45 24 24 45 8m-45-8-10 21m-14-45-5 45m-6-29-17 15"/><path d="M215 145l20 23 34 12m-34-12 6 23"/></g><path d="M134 137Q138 99 132 77H159Q153 109 159 137Z" fill="#ece0c9" stroke="#92775d" stroke-width="2"/><path d="M80 78Q93 27 146 30Q192 35 209 78Q145 92 80 78Z" fill="#a86f44" stroke="#805237" stroke-width="3"/><path d="M207 140Q210 115 207 100H221L225 140Z" fill="#f1e4d2"/><path d="M183 101Q216 66 245 102Z" fill="#b27b49"/><text x="17" y="194" font-size="12" fill="#fff">Hyphae in litter</text>','Fruiting bodies and branching fungal hyphae below litter')},
 {name:"Island flowering shrub",habitat:"Terrestrial · coastal scrub",domain:"Eukarya",group:"Plants",traits:["Cell organization: nucleus and chloroplasts.","Cell walls contain cellulose.","Reproduction: flowers, seeds enclosed in fruits."],reason:"The shrub is a flowering land plant (angiosperm). Flowers and enclosed seeds distinguish this plant group.",image:art('<rect width="320" height="200" fill="#e2ead4"/><path d="M0 174Q120 158 320 176V200H0Z" fill="#ae9872"/><g stroke="#466b3a" stroke-width="5" fill="none"><path d="M155 177V43M155 141L86 80M155 134L224 66M155 95L124 48M155 113L197 43"/></g><g fill="#5d9353" stroke="#3c6a42" stroke-width="1.8"><ellipse cx="120" cy="94" rx="30" ry="12" transform="rotate(35 120 94)"/><ellipse cx="195" cy="100" rx="29" ry="12" transform="rotate(-35 195 100)"/><ellipse cx="139" cy="64" rx="23" ry="10" transform="rotate(46 139 64)"/><ellipse cx="172" cy="137" rx="25" ry="11" transform="rotate(-26 172 137)"/><ellipse cx="111" cy="131" rx="30" ry="12" transform="rotate(28 111 131)"/></g>'+[[86,80],[124,48],[197,43],[224,66],[155,43]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><g fill="#f2c26b"><circle cx="-8" cy="0" r="7"/><circle cx="8" cy="0" r="7"/><circle cx="0" cy="-8" r="7"/><circle cx="0" cy="8" r="7"/></g><circle r="5" fill="#936528"/></g>').join("")+'<text x="15" y="189" font-size="12" fill="#173b68">Flowers and leaves</text>','Illustrated flowering shrub with branching stems, leaves and flowers')},
 {name:"Ochre sea star",habitat:"Marine · rocky intertidal",domain:"Eukarya",group:"Animals",traits:["Cell organization: nucleus; cells lack rigid cell walls.","Nutrition: consumes other organisms.","Body plan: multicellular, five-part radial adult body with tube feet."],reason:"The sea star is a multicellular heterotrophic animal, specifically an echinoderm, not a fish.",image:art('<rect width="320" height="200" fill="#b9dce2"/><g fill="#7a8c8a"><ellipse cx="82" cy="151" rx="80" ry="36"/><ellipse cx="247" cy="156" rx="89" ry="40"/></g><path d="M160 21Q177 22 180 78L247 65Q270 67 251 88L199 120L221 171Q225 190 204 177L160 143L114 178Q96 189 102 167L122 118L66 88Q48 70 69 66L140 78Z" fill="#bd763d" stroke="#8a512d" stroke-width="4"/><g fill="#f3c287">'+[[160,48],[158,76],[159,100],[185,96],[215,81],[188,126],[199,151],[130,128],[116,154],[130,96],[100,80]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>').join("")+'</g><text x="160" y="194" text-anchor="middle" fill="#102f41" font-size="12">Five-part adult body</text>','Illustration of an orange five-armed sea star in a tidepool')},
 {name:"Island fox",habitat:"Terrestrial · island scrub",domain:"Eukarya",group:"Animals",traits:["Cell organization: nucleus; no cell walls.","Nutrition: consumes plants and other animals.","Body plan: vertebrate with hair and mammary glands."],reason:"The island fox is a eukaryotic animal, specifically a mammal. Shared mammalian traits reflect common ancestry with other mammals.",image:art('<rect width="320" height="200" fill="#d4e5d0"/><path d="M0 161Q90 147 180 162T320 156V200H0Z" fill="#b4a57a"/><path d="M213 118Q270 97 282 122Q295 147 243 149L205 145" fill="#967c65" stroke="#5e554d" stroke-width="3"/><ellipse cx="155" cy="114" rx="75" ry="33" fill="#a18c79" stroke="#5e554d" stroke-width="3"/><path d="M108 134l-6 39h15l8-37m55 1l10 36h15l-7-40" fill="#8b725d" stroke="#5e554d" stroke-width="3"/><path d="M72 73L77 28l28 31 31-26 4 49Q144 110 108 121L66 100Z" fill="#b68c68" stroke="#5e554d" stroke-width="3"/><path d="M74 91L40 92Q56 115 91 113L108 106Z" fill="#eee0cb" stroke="#5e554d" stroke-width="2"/><circle cx="94" cy="81" r="5" fill="#273331"/><circle cx="43" cy="94" r="5" fill="#273331"/><text x="160" y="194" text-anchor="middle" fill="#173b68" font-size="12">Mammal · fur and four limbs</text>','Original illustrated island fox with fur, pointed ears and bushy tail')}
];
let specimenIndex=0,done=new Set();
function renderTree(){
 let d=done.has(specimenIndex)?specimen[specimenIndex]:null;
 const label=(t,small=false)=>'<div class="tree-label '+(small?"small ":"")+(d&&(d.domain===t||d.group===t)?"active":"")+'">'+t+'</div>';
 $("tree").innerHTML='<div class="tree-root">Shared cellular ancestor</div><div class="tree-row"><div class="branch">'+label("Bacteria")+'</div><div class="branch"><div class="tree-root">Archaeal-related lineage</div><div class="arch-euk"><div class="branch">'+label("Archaea")+'</div><div class="branch">'+label("Eukarya")+'<div class="subtree">'+["Protist / alga","Fungi","Plants","Animals"].map(t=>label(t,true)).join("")+'</div></div></div></div></div>';
 $("survey-summary").textContent=done.size+" of "+specimen.length+" specimens correctly classified.";
}
function renderSpecimen(){
 const s=specimen[specimenIndex];
 $("specimen-list").innerHTML="";
 specimen.forEach((v,i)=>{let b=document.createElement("button");b.textContent=(i+1)+". "+v.name;b.className=(i===specimenIndex?"current ":"")+(done.has(i)?"done":"");b.setAttribute("aria-pressed",String(i===specimenIndex));if(done.has(i))b.setAttribute("aria-label",b.textContent+", correctly classified");b.onclick=()=>{specimenIndex=i;renderSpecimen()};$("specimen-list").append(b)});
 $("specimen-num").textContent="Specimen "+(specimenIndex+1)+" of "+specimen.length;
 $("specimen-title").textContent=s.name;$("specimen-art").innerHTML=s.image;$("specimen-habitat").textContent=s.habitat+" · original schematic, not to scale";
 $("specimen-evidence").innerHTML=s.traits.map(t=>'<p>'+t+'</p>').join("");
 $("domain").value=done.has(specimenIndex)?s.domain:"";$("group").value=done.has(specimenIndex)?s.group:"";$("group-field").hidden=$("domain").value!=="Eukarya";
 $("survey-progress").textContent=done.size+" / "+specimen.length+" classified";
 $("survey-feedback").textContent=done.has(specimenIndex)?"Correct. "+s.reason:"Choose a classification using the evidence.";
 $("next-specimen").textContent=specimenIndex===specimen.length-1?"Return to specimen 1":"Next specimen →";
 renderTree();
}
$("domain").onchange=()=>{$("group-field").hidden=option("domain")!=="Eukarya";if(option("domain")!=="Eukarya")$("group").value=""};
$("classify").onclick=()=>{
 const s=specimen[specimenIndex],d=option("domain"),g=option("group");
 if(!d||d==="Eukarya"&&!g){$("survey-feedback").textContent="Select the domain and, when needed, the survey group before checking.";return}
 if(d!==s.domain){$("survey-feedback").textContent="Not yet. First distinguish nucleus present versus absent. If absent, compare cell-wall and membrane chemistry. Try again.";return}
 if(d==="Eukarya"&&g!==s.group){$("survey-feedback").textContent="The domain is correct. Reconsider the organism's nutrition, structures and molecular evidence to choose a survey group.";return}
 done.add(specimenIndex);renderSpecimen();
};
$("next-specimen").onclick=()=>{specimenIndex=(specimenIndex+1)%specimen.length;renderSpecimen()};
$("survey-reset").onclick=()=>{done.clear();specimenIndex=0;renderSpecimen()};
function tab(i){
 pause1();pause2();
 [1,2,3].forEach(n=>{$("station"+n).hidden=n!==i;let b=document.querySelector('[data-tab="'+n+'"]');if(n===i)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 if(i===1)render1();if(i===2)render2();if(i===3)renderSpecimen();
}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{let i=Number(b.dataset.tab);if(location.hash!=="#station"+i)location.hash="station"+i;else tab(i)});
function fromHash(){const m=location.hash.match(/^#station([123])$/);if(m)tab(Number(m[1]))}
addEventListener("hashchange",fromHash);
document.addEventListener("visibilitychange",()=>{if(document.hidden){pause1();pause2();render1();render2()}});
init1();init2();renderSpecimen();fromHash();
