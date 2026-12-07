"use strict";
const $=id=>document.getElementById(id);
let en=false,page=0,matched=[],sortCol=-1,sortSign=1;
const labels={
 byline:["作者：刘鑫、刘坤、刘伟、陈强。","Authors: Xin Liu, Kun Liu, Wei Liu and Qiang Chen."],
 maintainer:["R 包维护者：陈强，ndyfy09658@ncu.edu.cn。","R package maintainer: Qiang Chen, ndyfy09658@ncu.edu.cn."],
 studyCredits:["研究署名与基金","Study credits and funding"],
 firstAuthors:["共同第一作者：刘鑫、刘坤。","Xin Liu and Kun Liu contributed equally and share first authorship."],
 correspondence:["共同通讯作者：刘伟、陈强。主要通讯联系人：陈强（ndyfy09658@ncu.edu.cn）。","Co-corresponding authors: Wei Liu and Qiang Chen. Primary editorial contact: Qiang Chen (ndyfy09658@ncu.edu.cn)."],
 studyFunding:["江西省泌尿系统疾病重点实验室基金（2024SSY06111）。","Foundation of Jiangxi Provincial Key Laboratory of Urinary System Diseases [2024SSY06111]."],
 arm:["治疗臂 / 对比","Arm / contrast"],algorithm:["算法","Scoring method"],
 profile:["签名在五个随机对比中的表现","Signature across five randomized contrasts"],signature:["选择转录组签名","Select signature"],showModel:["查看该签名的模型结果","Show models for this signature"],
 results:["补表数据","Result tables"],figures:["主文图件","Manuscript figures"],resources:["下载与复现","Downloads and reproducibility"],
 title:["泌尿肿瘤治疗交互基准","Treatment interactions in urological cancer trials"],
 intro:["选择试验、终点和治疗对比，查看转录组签名的效应量、置信区间与多重检验结果。","Explore transcriptomic signatures by trial, endpoint and treatment contrast, with uncertainty intervals and multiplicity adjustments."],
 sheet:["补表","Table"],trial:["队列","Cohort"],endpoint:["终点","Endpoint"],find:["检索行内文字","Search rows"],export:["下载筛选结果 CSV","Download filtered CSV"],figure:["选择图件","Select figure"],svg:["下载矢量图","Download SVG"],
 method:["数据对应 Codex 大修版主文和补表。R 包包括完整汇总表，以及独立的交互检验、单臂随机对照和 PFS 合并函数。","Results correspond to the Codex manuscript and supplement. The R package provides the aggregate tables and separate functions for interactions, single-arm random controls and PFS pooling."],pkg:["R 源码包 0.2.3","R source package 0.2.3"],xlsx:["完整 Excel 补表","Supplement workbook"]
};
const sheets={
 S1:["队列清单（含排除项）","Cohort manifest including exclusions"],S1B:["事件映射与分母","Event coding and denominators"],S2:["签名与基因成员","Signature membership"],
 S3:["单臂随机基因集对照","Single-arm random controls"],S3B:["肾癌 PFS 分臂合并","Renal PFS pooling by arm"],S4A:["随机试验治疗交互","Randomized treatment interactions"],S4B:["协变量调整模型","Covariate-adjusted models"],
 S5:["全部描述性场景","All descriptive contexts"],S5B:["各试验分臂 HR","Within-arm hazard ratios"],S5C:["四算法判别能力","Four scoring algorithms"],S5D:["算法排名相关性","Rank concordance"],S6A:["KM 分层检验","Stratified KM tests"],S6B:["在险人数","Numbers at risk"],S6C:["生存曲线坐标","Survival curve coordinates"]
};
const details={
 S1B:["IMmotion150 按状态前缀解析。JAVELIN 的 PFS_P_CNSR＝0 为事件，CM-025 的 OS_CNSR＝1 为事件。","IMmotion150 uses the status prefix. JAVELIN PFS_P_CNSR = 0 and CM-025 OS_CNSR = 1 indicate events."],
 S3:["每个治疗臂内，真实集与随机集均用平均基因 z-score；每个有效长度抽取 1,000 次。q_global 对应 153 次单臂比较。","Within each arm, observed and random sets use mean gene z-scores and 1,000 draws per exact size. Global BH covers 153 comparisons."],
 S3B:["只合并 IMmotion150 与 JAVELIN 的分臂 PFS。Targeted 指舒尼替尼；联合臂为两种不同的完整方案。","PFS slopes from IMmotion150 and JAVELIN only. Targeted denotes sunitinib. Combination arms use different regimens."],
 S4A:["HR 是每增加 1 SD 评分时两臂风险比的比值。全局 BH 涵盖 255 次交互。Targeted 在肾癌 PFS 试验中指舒尼替尼，在 CM-025 OS 中指依维莫司。","HR is the ratio of per-SD score hazard ratios. Global BH covers 255 interactions. Targeted denotes sunitinib in PFS trials and everolimus for CM-025 OS."],
 S5:["CheckMate 的描述性数据含 311 例；CM-025 随机比较只使用 250 例。空格表示无可用估计。","Descriptive CheckMate results cover 311 samples. The randomized CM-025 contrast uses 250. Blank cells denote unavailable estimates."],
 S6A:["HR 与 pair_logrank_p 均比较联合方案与舒尼替尼；global_logrank_p 包含该层的所有治疗臂。","HR and pair_logrank_p compare combination versus sunitinib. The global test includes all arms in the stratum."]
};
const figs=[["队列与样本量","Cohort assembly"],["精确长度随机对照","Exact-size random controls"],["按试验和终点的治疗交互","Trial-specific interactions"],["基线预后与算法敏感性","Prognosis and method sensitivity"],["跨队列单臂关联","Cross-cohort single-arm associations"],["连续交互与分层 PFS","Continuous interactions and stratified PFS"],["三签名跨试验复核与错配分解","Three-signature cross-trial replication & mismatch audit"]];
const figFiles=["Figure_1_Codex_v1.svg","Figure_2_Codex_v1.svg","Figure_3_Codex_v1.svg","Figure_4_Codex_v1.svg","Figure_5_Codex_v1.svg","Figure_6_Codex_v1.svg","Figure_7_Codex_v2_7.svg"];
const t=pair=>pair[en?1:0];
const obj=id=>TABLES[id].rows.map(r=>Object.fromEntries(TABLES[id].cols.map((v,j)=>[v,r[j]])));
function options(el,entries,value){el.replaceChildren(...entries.map(([key,name])=>new Option(name,key)));if(entries.some(v=>v[0]===value))el.value=value;}
function metrics(){
 const c=obj("S1B"),i=obj("S4A"),n=obj("S3"),im=c.filter(r=>r.trial==="IMmotion150");
 const sum=(rs,k)=>rs.reduce((a,r)=>a+r[k],0);
 const cohorts=obj("S1").filter(r=>r.status==="HARMONIZED");
 document.querySelector(".intro>p").textContent=t([
   "共 "+cohorts.length+" 个队列、"+sum(cohorts,"n_samples_harmonized").toLocaleString("en-US")+" 份样本、"+TABLES.S2.rows.length+" 个签名。"+labels.intro[0],
   cohorts.length+" cohorts, "+sum(cohorts,"n_samples_harmonized").toLocaleString("en-US")+" samples and "+TABLES.S2.rows.length+" signatures. "+labels.intro[1]]);
 const vals=[[sum(c.filter(r=>r.trial!=="IMvigor210"),"n"),["随机试验参与者","Randomized participants"]],
 [sum(im,"events")+" / "+sum(im,"censored"),["IMmotion150 事件 / 删失","IMmotion150 events / censored"]],
 [i.filter(r=>r.q_global<.05).length+" / "+i.length,["交互检验，全局 q < 0.05","Interactions, global q < 0.05"]],
 [n.filter(r=>r.q_global<.05).length+" / "+n.length,["单臂随机对照，全局 q < 0.05","Random controls, global q < 0.05"]]];
 $("metrics").replaceChildren(...vals.map(([v,s])=>{const d=document.createElement("div"),b=document.createElement("strong");b.textContent=v;d.append(b,t(s));return d;}));
}
function profile(){
 const sig=$("gene").value,rows=obj("S4A").filter(r=>r.signature===sig);
 const upper=Math.max(2,...rows.map(r=>r.hi),...rows.map(r=>1/r.lo));
 const x=v=>Math.max(0,Math.min(100,50+50*Math.log(v)/Math.log(upper)));
 const models=rows.map(r=>{
   const line=document.createElement("div");line.className="estimate";
   const name=document.createElement("span"),bar=document.createElement("span"),ci=document.createElement("i"),dot=document.createElement("b"),num=document.createElement("span");
   const treatments=r.trial==="CheckMate025"?{Targeted:"everolimus",ICI_Mono:"nivolumab"}:
     {Targeted:"sunitinib",ICI_Mono:"atezolizumab",ICI_Combo:r.trial==="IMmotion150"?"atezo + bev":"avelumab + axitinib"};
   name.textContent=r.trial+" · "+r.endpoint+" · "+treatments[r.numerator]+" vs "+treatments[r.reference];
   bar.className="interval";ci.style.left=x(r.lo)+"%";ci.style.width=(x(r.hi)-x(r.lo))+"%";dot.style.left=x(r.HR)+"%";bar.append(ci,dot);
   num.textContent=r.HR.toFixed(2)+" ("+r.lo.toFixed(2)+"–"+r.hi.toFixed(2)+")  ·  q "+r.q_global.toPrecision(3);
   line.append(name,bar,num);return line;
 });
 $("forest").replaceChildren(...models);
 $("profileNote").textContent=t(["点为交互 HR，横线为 95% CI，中央虚线为 HR＝1；q 为全局 BH 校正值。","Points show interaction HRs with 95% CIs on a log scale. The central line marks HR = 1. q uses the global BH family."]);
}
function refreshFilters(){
 const d=TABLES[$("sheet").value], cols=d.cols;
 const ids=[["trial",["trial","cohort","cohort_id"]],["ep",["endpoint"]]];
 for(const [id,keys] of ids){const j=cols.findIndex(x=>keys.includes(x)),el=$(id);const vals=j<0?[]:[...new Set(d.rows.map(r=>r[j]).filter(Boolean))];
 options(el,[["",t(["全部","All"])],...vals.map(v=>[v,v])],el.value);el.disabled=!vals.length;}
 const contexts=[...new Set(d.rows.map(r=>rowContext(cols,r)).filter(Boolean))];
 options($("context"),[["",t(["全部","All"])],...contexts.map(v=>[v,v])],$("context").value);
 $("contextLabel").hidden=!contexts.length;
 const method=cols.indexOf("method"),algos=method<0?[]:[...new Set(d.rows.map(r=>r[method]))];
 options($("algo"),[["",t(["全部","All"])],...algos.map(v=>[v,v])],$("algo").value);
 $("methodLabel").hidden=!algos.length;$("fdrLabel").hidden=!cols.includes("q_global");
 page=0;draw();
}
function rowContext(cols,r){
 if(cols.includes("numerator"))return r[cols.indexOf("numerator")]+" vs "+r[cols.indexOf("reference")];
 const i=cols.findIndex(c=>c==="arm"||c==="arm_group");return i<0?"":r[i];
}
function draw(){
 const key=$("sheet").value,d=TABLES[key],word=$("search").value.trim().toLowerCase();
 const j=d.cols.findIndex(x=>["trial","cohort","cohort_id"].includes(x)),k=d.cols.indexOf("endpoint");
 matched=d.rows.filter(r=>(!$("trial").value||r[j]===$("trial").value)&&(!$("ep").value||r[k]===$("ep").value)&&(!$("context").value||rowContext(d.cols,r)===$("context").value)&&(!$("algo").value||r[d.cols.indexOf("method")]===$("algo").value)&&(!$("q").checked||r[d.cols.indexOf("q_global")]<.05)&&(!word||r.some(v=>String(v??"").toLowerCase().includes(word))));
 if(sortCol>=0)matched.sort((a,b)=>{const x=a[sortCol],y=b[sortCol];if(x==null||y==null)return (x==null)-(y==null);return sortSign*(typeof x==="number"?x-y:String(x).localeCompare(String(y)));});
 const row=(a,tag)=>{const tr=document.createElement("tr");for(const v of a){const cell=document.createElement(tag);cell.textContent=v==null?"":typeof v==="number"&&!Number.isInteger(v)?Number(v.toPrecision(7)).toString():String(v);cell.title=String(v??"");tr.append(cell);}return tr;};
 document.querySelector("thead").replaceChildren(row(d.cols,"th"));
 document.querySelectorAll("th").forEach((th,idx)=>{const b=document.createElement("button");b.className="sort";b.textContent=d.cols[idx]+(sortCol===idx?(sortSign===1?" ↑":" ↓"):"");b.onclick=()=>{sortSign=sortCol===idx?-sortSign:1;sortCol=idx;page=0;draw();};th.replaceChildren(b);});
 document.querySelector("tbody").replaceChildren(...matched.slice(page*25,page*25+25).map(r=>row(r,"td")));
 $("status").textContent=(matched.length?page*25+1:0)+"–"+Math.min(page*25+25,matched.length)+" / "+matched.length;
 $("prev").disabled=!page;$("next").disabled=(page+1)*25>=matched.length;
 $("definition").textContent=t(details[key]||sheets[key]);
}
function figure(){const j=Number($("fig").value),source=figFiles[j-1];$("plot").src=source;$("plot").alt=t(figs[j-1]);$("svg").href=source;$("caption").textContent=t(figs[j-1]);}
function language(){
 document.documentElement.lang=en?"en":"zh-CN";document.querySelectorAll("[data-t]").forEach(el=>el.textContent=t(labels[el.dataset.t]));
 $("lang").textContent=en?"中文":"English";
 options($("sheet"),Object.keys(sheets).map(s=>[s,s+" · "+t(sheets[s])]),$("sheet").value||"S4A");
 options($("fig"),figs.map((p,j)=>[String(j+1),(j+1)+" · "+t(p)]),$("fig").value||"3");
 options($("gene"),obj("S2").map(s=>[s.id,s.id]),$("gene").value||"IMmotion_Teff");
 metrics();refreshFilters();figure();profile();
}
$("gene").onchange=profile;
$("openSig").onclick=()=>{$("sheet").value="S4A";$("sheet").onchange();$("search").value=$("gene").value;draw();$("results").scrollIntoView();};
$("sheet").onchange=()=>{for(const id of ["trial","ep","context","algo","search"])$(id).value="";$("q").checked=false;sortCol=-1;refreshFilters();};
for(const id of ["trial","ep","context","algo","search","q"])$(id).oninput=()=>{page=0;draw();};
$("prev").onclick=()=>{page--;draw();};$("next").onclick=()=>{page++;draw();};
$("fig").onchange=figure;$("lang").onclick=()=>{en=!en;language();};
$("csv").onclick=()=>{const key=$("sheet").value;const q=v=>'"'+String(v??"").replaceAll('"','""')+'"';
 const blob=new Blob(["\uFEFF"+[TABLES[key].cols,...matched].map(r=>r.map(q).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
 const a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=key+"_Codex_v2_3.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
language();

document.addEventListener("click",event=>{
  const link=event.target.closest("a[download]");
  if(!link || location.protocol!=="file:")return;
  const name=link.getAttribute("href"),encoded=OFFLINE_FILES[name];
  if(!encoded)return;
  event.preventDefault();
  const bytes=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0));
  const url=URL.createObjectURL(new Blob([bytes]));
  const a=document.createElement("a");a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
