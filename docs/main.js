const $ = (sel,root=document)=>root.querySelector(sel);
const all = (sel,root=document)=>Array.from(root.querySelectorAll(sel));
const en = document.documentElement.lang==="en";
const t=(cn,eng)=>en?eng:cn;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const header=$("header"), menu=$("#menu"), drop=$("#dropdown"), sub=$("#submenu");
function menuState(open=false){
  header.classList.toggle("open",open);
  menu.setAttribute("aria-expanded",String(open));
  drop.setAttribute("aria-expanded","false");sub.hidden=true;
}
menu.onclick=()=>menuState(!header.classList.contains("open"));
drop.onclick=()=>{drop.setAttribute("aria-expanded",String(sub.hidden));sub.hidden=!sub.hidden};
document.addEventListener("click",e=>{
  if(!header.contains(e.target)||e.target.closest("a"))menuState();
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&!$("dialog").open){
    if(!sub.hidden){drop.click();drop.focus()}
    else if(header.classList.contains("open")){menuState();menu.focus()}
  }
});
const solid=()=>header.classList.toggle("solid",scrollY>26);
addEventListener("scroll",solid,{passive:true});solid();
const icon=(btn,playing,hero=false)=>{
 $("use",btn).setAttribute("href",playing?"#ic-pause":"#ic-play");
 btn.setAttribute("aria-label",playing?t("暂停"+(hero?"轮播":"演示"),"Pause slideshow"):t( hero?"继续轮播":"播放演示","Play slideshow"));
};
const covers=all(".cover");
let pos=0,auto=!reduced.matches,heroVisible=true,heroTimer;
function heroClock(){
 clearInterval(heroTimer);
 if(auto&&heroVisible&&!document.hidden)heroTimer=setInterval(()=>showHero(pos+1),8000);
 icon($("#toggle"),auto,true);
}
function showHero(n){
 pos=(n+covers.length)%covers.length;
 covers.forEach((img,i)=>img.setAttribute("aria-hidden",String(i!==pos)));
 $("#count").textContent="0"+(pos+1);
 $("#caption").textContent=covers[pos].alt;
}
$("#toggle").onclick=()=>{auto=!auto;heroClock()};
$("#prev").onclick=()=>{showHero(pos-1);heroClock()};
$("#next").onclick=()=>{showHero(pos+1);heroClock()};
new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;heroClock()}).observe($(".hero"));
heroClock();
const modal=$("dialog");
modal.onclick=e=>{if(e.target===modal)modal.close()};
const tours=all(".tour").map(section=>{
 const btns=all(".tabs button",section),shots=all(".screen",section), tracks=all(".track button",section),play=$(".play",section);
 const description=document.createElement("p");description.className="step-description";$(".tabs",section).append(description);
 let timer,current=0,playing=false,visible=false;
 function show(i){
  current=i;description.textContent=$("small",btns[i]).textContent;
  shots.forEach((img,j)=>{
   img.hidden=j!==i;btns[j].setAttribute("aria-pressed",String(i===j));
   tracks[j].classList.toggle("active",i===j);
  });
  $("output",section).value="0"+(i+1)+" / 03";
 }
 function run(active){
  clearInterval(timer); playing=active;icon(play,playing);
  if(playing&&!document.hidden&&visible)timer=setInterval(()=>show((current+1)%shots.length),6000);
 }
 all("[data-step]",section).forEach(b=>b.onclick=()=>{run(false);show(Number(b.dataset.step))});
 play.onclick=()=>run(!playing);
 $(".zoom",section).onclick=()=>{
   run(false);const img=$("img",modal);img.alt=shots[current].alt;img.src=shots[current].src;modal.showModal();
 };
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;run(playing)},{threshold:.15}).observe(section);
 show(0);
 return {start:()=>{show(0);run(!reduced.matches)},sync:()=>run(playing),stop:()=>run(false)};
});
$(".watch").onclick=()=>tours[0].start();
document.addEventListener("visibilitychange",()=>{heroClock();tours.forEach(x=>x.sync())});
reduced.addEventListener("change",()=>{if(reduced.matches){auto=false;heroClock();tours.forEach(x=>x.stop())}});
function reveal(){
 const target=document.getElementById(location.hash.slice(1));
 if(target?.tagName==="DETAILS"){
  target.open=true;requestAnimationFrame(()=>target.scrollIntoView());
 }
}
addEventListener("hashchange",reveal);reveal();
$(".language").addEventListener("click",e=>{e.currentTarget.hash=location.hash});
$("#subscribe").onclick=()=>{
 const panel=$("#subscription");panel.hidden=!panel.hidden;
 $("#subscribe").setAttribute("aria-expanded",String(!panel.hidden));
};
async function copy(value,status){
 try{await navigator.clipboard.writeText(value);status.textContent=t("已复制","Copied")}
 catch{status.textContent=t("请手动复制　","Copy manually　")+value}
}
$("#copy").onclick=()=>copy($("#address").value,$("#status"));
// Each link also opens the corresponding site if scripts are disabled.
const routes=all(".downloadRoutes a");
const packages=all(".options .pill").map(a=>[a,new URL(a.href).pathname.split("/").pop()]);
routes.forEach(route=>route.addEventListener("click",event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
 event.preventDefault();
 routes.forEach(a=>a.removeAttribute("aria-current"));
 route.setAttribute("aria-current","true");
 for(const [link,file] of packages){
  link.href=route.dataset.base+file;
  link.toggleAttribute("download",link.origin===location.origin);
 }
 $("#inviteStatus").textContent="";
}));
$("#copyLink").onclick=()=>{
 const selected=routes.find(a=>a.hasAttribute("aria-current"));
 const other=routes.find(a=>a!==selected);
 const links=[selected,other].map(a=>a.textContent+"　"+a.href.replace(/\/index\.html#/,"/#")).join("\n");
 const message=t("邀请你免费试用羽选 1.1 Beta（Windows 10/11 64 位）。任选一个地址下载，打不开可以换另一个。\n\n"+links+"\n\n推荐用 EXE 自选安装位置，也可以完整解压 ZIP 后运行「羽选 1.1 Beta.exe」。打开羽选，点「复制机器码」私发给我。我会给这台电脑签发激活码，收到后粘贴并点「激活并进入」。不用发主板序列号或照片。","Try YuXuan 1.1 Beta for Windows x64 (free, Chinese interface). Choose either download site.\n\n"+links+"\n\nInstall the EXE or extract the ZIP. Launch YuXuan and click 复制机器码. Send me the machine code privately. I’ll send a free code for your PC. Paste it and click 激活并进入.");
 copy(message,$("#inviteStatus"));
};
// The passphrase is never bundled into the page or saved in browser storage.
(()=>{
 const box=$("#beta"),text=$("#betaText"),action=$("#betaCopy"),reload=$("#betaReload"),note=$("#betaInfo");
 if(!box)return;
 let visible=false,busy=false,epoch=0;
 const message=(main,detail)=>{text.textContent=main;note.textContent=detail;action.disabled=true};
 const reset=()=>{epoch++;busy=false;reload.disabled=false;message(t("正在获取口令…","Checking…"),"")};
 async function refresh(){
  if(busy||document.hidden)return;
  const seq=++epoch;busy=true;reload.disabled=true;
  const control=new AbortController(),timer=setTimeout(()=>control.abort(),9500);
  try{
   const api=location.hostname==="maxyu233333.github.io"?"https://yuxuan-bird.mixedbeaver256.chatgpt.site/api/beta-code":"/api/beta-code";
   const res=await fetch(api,{cache:"no-store",credentials:"omit",redirect:"error",signal:control.signal});
   if(!res.ok)throw Error();
   const d=await res.json();if(seq!==epoch)return;
   if(d.enabled===false)return message(t("公测已暂停","Beta paused"),t("已开通的电脑仍可使用。","Existing trials are unaffected."));
   if(d.enabled!==true||typeof d.phrase!=="string"||!d.phrase)throw Error();
   text.textContent=d.phrase;action.disabled=false;note.textContent=t("区分大小写，建议直接复制。","Case sensitive. Copy the full passphrase.");
  }catch{if(seq===epoch)message(t("暂时无法获取口令","Could not load passphrase"),t("请检查网络，再点刷新。","Check your connection and refresh."))}
  finally{clearTimeout(timer);if(seq===epoch){busy=false;reload.disabled=false}}
 }
 action.onclick=async()=>{
   if(action.disabled)return;
   const current=text.textContent;
   try{await navigator.clipboard.writeText(current);if(text.textContent===current)note.textContent=t("已复制，回到羽选粘贴即可。","Copied. Paste it in YuXuan.")}
   catch{if(text.textContent===current){const range=document.createRange(),sel=getSelection();range.selectNodeContents(text);sel.removeAllRanges();sel.addRange(range);note.textContent=t("口令已选中，请手动复制。","Selected. Copy it manually.")}}
 };
 reload.onclick=refresh;
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)refresh()}).observe(box);
 addEventListener("pagehide",reset);
 addEventListener("pageshow",e=>{if(e.persisted)refresh()});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)reset();else if(visible||location.hash==="#beta")refresh()});
 setInterval(()=>{if(visible&&!document.hidden)refresh()},30000);
 if(location.hash==="#beta")refresh();
})();
