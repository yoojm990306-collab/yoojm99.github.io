// Preview-only layouts. The regular portfolio keeps its existing before/after pair.
import { guides } from "./face-curves.js?v=108b";
const studies=["motion","focus","matte"];
const path="./assets/face-study/";
const copy={
  preview:["시안","レイアウト案","Preview"],
  motion:["표정 변화","表情の変化","Motion"],
  focus:["부위별 확대","部分拡大","Details"],
  matte:["마스크 분리","マスクの分離","Mattes"],
  gaze:["정면","正面","Gaze"],
  blink:["눈을 감을 때","目を閉じた瞬間","Blink"],
  smile:["미소 지을 때","微笑んだ瞬間","Smile"],
  sequence:["최종 영상에서 표정이 바뀌는 세 순간에 패치 위치를 표시했습니다.","最終映像から表情の異なる3フレームを選び、パッチの位置を重ねました。","Patch outlines over three different expressions in the final shot."],
  areas:["패치 표시","パッチを表示","Patch outlines"],
  source:["원본","オリジナル","Original"],
  final:["최종 합성","最終合成","Final composite"],
  locations:["패치 위치","パッチの位置","Patch position"],
  brow:["미간","眉間","Brow"],
  eye:["눈 밑","目の下","Under the eyes"],
  mouth:["인중과 입가","鼻の下と口元","Upper lip and smile lines"],
  isolated:["패치 마스크","パッチマスク","Patch matte"],
  underlay:["원본 겹쳐 보기","元映像を重ねる","Overlay original"],
  detail:["패치 부위","パッチの範囲","Patch area"],
  sub:["미간 패치가 합쳐지는 과정","眉間のパッチを合成する工程","How the brow patch was composited"],
  alpha:["미간 모양을 따라 마스크를 그렸습니다.","眉間のしわに沿ってマスクを描きました。","Trace the lines between the brows."],
  soften:["마스크 경계를 부드럽게 했습니다.","マスクの境界をぼかしました。","Soften the edge of the mask."],
  extract:["마스크를 알파로 복사해 패치를 분리했습니다.","マスクをアルファにコピーして切り出しました。","Copy the mask into alpha and isolate the patch."],
  merge:["다른 부위의 패치와 합쳤습니다.","他の部位のパッチと重ねました。","Combine it with the other patches."],
  hint:["작업 파일의 곡선을 바탕으로 마스크 형태와 합성 순서를 간략히 표현했습니다.","作業ファイルのカーブをもとに、マスクと合成手順を簡略化しました。","Mask shapes and compositing order simplified from the Nuke script."]
};
const shape=(step,area=-1)=>guides[step].map((d,i)=>area<0||area===i?'<path d="'+d+'"/>':'').join("");
function plate(file,box="0 0 512 560",overlay="") {
  return `<svg viewBox="${box}" aria-hidden="true"><image href="${path}${file}.webp" width="512" height="560"/>${overlay}</svg>`;
}
function figure(media,label){
  return `<figure>${media}<figcaption>${label}</figcaption></figure>`;
}
const focusBoxes=["130 133 190 105","113 169 230 127","130 262 209 116"];
export function setupFaceStudy(root,mode){
  const pair=root.querySelector(".patch-pair");
  const study=document.createElement("div");
  study.className="face-study";
  pair.before(study);
  let index=0, area=1, lines=true, underlay=true;
  const t=key=>copy[key][index];
  const group=(items,selected,attr,label)=>`<div class="fs-switch" role="group" aria-label="${t(label)}">${items.map((item,i)=>
    `<button type="button" ${attr}="${i}" aria-pressed="${selected===i}">${attr==="data-view"?'<b>'+['A','B','C'][i]+'</b>':''}${t(item)}</button>`).join("")}</div>`;
  function motion(){
    const frames=["gaze","blink","smile"].map((file,i)=>{
      const svg=`<svg viewBox="72 120 304 256" aria-hidden="true">
        <image x="72" y="120" width="304" height="256" href="${path}${file}.webp"/>
        <g class="fs-lines">${shape(i)}</g></svg>`;
      return figure(svg,`<span>${t(file)}</span>`);
    }).join("");
    return `<div class="fs-motion" data-lines="${lines}">${frames}</div>
      <div class="fs-note"><span>${t("sequence")}</span><button type="button" class="fs-lines-toggle" aria-pressed="${lines}">${t('areas')} <b>${lines?'ON':'OFF'}</b></button></div>`;
  }
  function focus(){
    const outline='<g class="fs-lines">'+shape(0,area)+'</g>';
    return `<div class="fs-detail">
      ${figure(plate("source","0 0 512 560",outline),t("locations"))}
      <div class="fs-compare">
        ${group(["brow","eye","mouth"],area,"data-area","detail")}
        ${figure(plate("source",focusBoxes[area]),t("source"))}
        ${figure(plate("final",focusBoxes[area]),t("final"))}
      </div></div>`;
  }
  function matte(){
    const box="65 75 346 398";
    const mask=`<svg viewBox="${box}" aria-hidden="true"><defs><filter id="fs-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.25"/></filter></defs>
      <rect x="65" y="75" width="346" height="398" fill="#000"/>
      <image class="fs-underlay" href="${path}source.webp" width="512" height="560" opacity="${underlay ? .42 : 0}"/>
      <g filter="url(#fs-soft)" fill="#fff">${shape(0)}</g></svg>`;
    const stages=[["Roto10","alpha"],["Blur9","soften"],["Copy4 · Premult5","extract"],["Merge17","merge"]];
    const control=`<button type="button" class="fs-show" aria-pressed="${underlay}">${t("underlay")}</button>`;
    return `<div class="fs-matte">${figure(plate("source",box),t("source"))}${figure(mask,t("isolated")+control)}${figure(plate("final",box),t("final"))}</div>
      <div class="fs-stack"><h4>${t("sub")}</h4><ol>${stages.map(([n,k])=>`<li><b>${n}</b>${t(k)}</li>`).join("")}</ol><p class="shot-note-line">${t("hint")}</p></div>`;
  }
  function render(){
    pair.hidden=mode!=="motion";
    study.innerHTML=`<div class="fs-toolbar"><span class="eyebrow">Face Map &nbsp; / &nbsp; ${t("preview")}</span>
      ${group(studies,studies.indexOf(mode),"data-view","preview")}</div>`+({motion,focus,matte})[mode]();
  }
  study.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-view')){
      mode=studies[Number(button.dataset.view)];
      const url=new URL(location.href);url.searchParams.set("face",mode);
      history.replaceState(history.state,"",url);
      render();
      study.querySelector('[data-view][aria-pressed=true]').focus({preventScroll:true});
    }else if(button.hasAttribute("data-area")){
      area=Number(button.dataset.area);
      render();
      study.querySelector('[data-area][aria-pressed=true]').focus({preventScroll:true});
    }else if(button.classList.contains("fs-show")){
      underlay=!underlay;
      button.setAttribute('aria-pressed',String(underlay));
      study.querySelector(".fs-underlay").setAttribute('opacity',underlay ? .42 : 0);
    }else{
      lines=!lines;
      study.querySelector(".fs-motion").dataset.lines=lines;
      button.setAttribute('aria-pressed',String(lines));
      button.querySelector("b").textContent=lines?"ON":"OFF";
    }
  });
  return lang=>{index={ko:0,ja:1,en:2}[lang]??0;render()};
}
