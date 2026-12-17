// Native screenshot dimensions. The settings window is a 1:1 crop of precomp6.
const captures = {
  outside: [696,803], inside: [835,922], dialog: [651,696], options: [254,138],
  backdrop: [706,938], unchanged: [676,858], collapsed: [595,666],
  render: [1920,1040], sequence: [682,702]
};
const labels = {
  allInputs:["사용하지 않는 입력까지 생성","未使用の入力も作成","Unused inputs included"],
  chosenInputs:["지정한 입력만 생성","指定した入力だけを作成","Only the selected input"],
  concept:["입력 생성 방식의 차이를 보여주는 개념도","入力の作成方法を示す模式図","Simplified example of input creation"],
  problem: ["불필요한 Input 자동 생성", "不要なInputの自動生成", "Unwanted inputs"],
  why: [
    "연구원 키잉에 사용한 노드를 기본 Precomp로 묶자 Keylight와 Merge의 빈 포트에도 Input이 생겼습니다. 이 장면에서 자동으로 만들어진 Input은 모두 10개였습니다. 실제로 쓸 포트를 찾으려면 내부 노드의 연결을 다시 확인해야 했습니다.",
    "研究員のキーイングに使ったノードを標準のPrecompにまとめると、KeylightやMergeの空きポートにもInputが作られました。この例では10個のInputができ、どこに接続すべきかを確かめるために内部を開き直す必要がありました。",
    "When I grouped the keying nodes for the researcher with Nuke’s default Precomp, it also created inputs for unused Keylight and Merge ports. With ten inputs in this example, I had to reopen the graph to find the one I needed."
  ],
  outside: ["기본 Precomp에 노출된 입력 포트", "標準のPrecompに表示された入力ポート", "Ports on the default Precomp"],
  inside: ["내부에 자동 생성된 Input1부터 Input10까지", "内部に自動生成されたInput1〜Input10", "Input1 through Input10 inside the Precomp"],
  solution: ["필요한 입출력만 직접 지정", "必要な入出力だけを指定", "Choosing the inputs and outputs"],
  how: [
    "먼저 Precomp로 묶을 노드를 선택하고 툴을 실행합니다. 선택 범위를 고정한 상태에서 외부로 연결할 포트와 출력 노드를 하나씩 등록할 수 있도록 만들었습니다.",
    "Precompにまとめるノードを選んでからツールを起動します。最初の選択範囲を固定し、その中から外部に接続するポートと出力ノードを一つずつ登録できるようにしました。",
    "I built the tool to remember the nodes selected when it opens. I can then pick individual ports and output nodes within that selection without changing which nodes go into the Precomp."
  ],
  dialog: ["Selective Precomp 0.4 설정창 · 노드 21개 선택", "Selective Precomp 0.4の設定画面 · 21ノードを選択", "Selective Precomp 0.4 with 21 nodes selected"],
  input: ["대상 노드와 포트 선택", "ノードとポートの選択", "Target node and port"],
  inputCopy: ["Keylight7의 1번 포트만 외부 입력으로 등록했습니다.", "Keylight7の1番ポートだけを外部入力に指定しました。", "I exposed only port 1 on Keylight7 as an external input."],
  output: ["출력 노드와 활성 출력 지정", "出力ノードと使用する出力の指定", "Active output"],
  outputCopy: ["이 장면의 출력은 Premult4입니다. 출력을 여러 개 등록하면 목록에서 사용할 출력을 선택할 수 있습니다.", "この例ではPremult4を出力に指定しました。複数ある場合は、一覧から使用する出力を選べます。", "Premult4 is the output here. When several outputs are listed, I can select which one feeds the main script."],
  renderLabel: ["스크립트와 EXR 경로 설정", "スクリプトとEXRの保存先", "Script and EXR paths"],
  renderCopy: ["Precomp 스크립트(.nk)와 렌더할 EXR 시퀀스의 저장 경로를 따로 지정합니다.", "Precompのスクリプト（.nk）とレンダリングするEXR連番の保存先をそれぞれ指定します。", "The Precomp script (.nk) and the rendered EXR sequence each have their own destination."],
  workflow: ["기존 노드 구조를 유지한 채 정리", "元のノード構成を維持", "Keeping the node layout intact"],
  workflowCopy: [
    "Precomp 안에서는 노드의 배치와 연결을 유지합니다. 메인 그래프에서 원본을 처리할 방식을 선택하세요.",
    "Precomp内ではノードの配置と接続を維持します。メインのグラフで元のノードの扱いを選んでください。",
    "The Precomp keeps the node layout and connections intact. Choose how to handle the original nodes in the main graph."
  ],
  options: ["원본 노드 처리 옵션", "元のノードの処理方法", "Original node options"],
  backdrop: ["원본 노드를 Backdrop으로 묶어 보관", "元のノードをBackdropにまとめて保持", "Keep the originals in a Backdrop"],
  unchanged: ["원본은 그 자리에 두고 Precomp를 별도로 배치", "元のノードを残し、Precompを別に配置", "Leave the originals in place and add the Precomp alongside"],
  collapsed: ["원본을 지우고 Precomp로 교체", "元のノードを削除してPrecompに置き換え", "Replace the originals with the Precomp"],
  result: ["키잉 작업을 하나의 Precomp로 관리", "キーイングを一つのPrecompに集約", "One Precomp for the key"],
  resultCopy: [
    "연구원 키잉 작업을 하나의 Precomp로 묶었습니다. Precomp 노드에서 EXR 시퀀스를 직접 렌더링하고 다시 불러와 메인 프로젝트에서 바로 사용할 수 있습니다.",
    "研究員のキーイング作業を一つのPrecompにまとめました。Precompノードから直接EXR連番をレンダリングし、同じノードで読み込んでメインプロジェクトですぐに使えます。",
    "I grouped the keying nodes for the researcher into a single Precomp. The Precomp node can render an EXR sequence and read it back for immediate use in the main project."
  ],
  render: ["Precomp의 렌더 결과를 읽어 합성한 장면", "Precompのレンダリング結果を使用した合成", "The composite using the rendered Precomp"],
  sequence: ["렌더한 EXR 시퀀스", "レンダリングしたEXR連番", "Rendered EXR sequence"],
  enlarge: ["확대", "拡大", "Enlarge"], close: ["닫기", "閉じる", "Close"],
  fit: ["화면에 맞추기","画面に合わせる","Fit to screen"], full: ["원본 크기","原寸表示","Actual size"]
};

function inputGraph(selective) {
  const node=(x,y,label,fill="#dfbe87")=>`<g transform="translate(${x} ${y})">
    <rect x="-56" width="112" height="36" rx="3" fill="${fill}"/>
    <text y="24" text-anchor="middle" fill="#141514">${label}</text></g>`;
  const unused=x=>`${node(x,10,"Input "+(x===70?1:3))}
    <rect x="${x-62}" y="4" width="124" height="48" rx="5" fill="none" stroke="#ef937f" stroke-width="2" stroke-dasharray="6 4"/>`;
  return `<figure>
    <h2 lang="en">${selective?"Selective":"Default"} Precomp</h2>
    <svg viewBox="0 0 440 254" aria-hidden="true">
      <g stroke="#aeaead" stroke-width="1.6" fill="none">
        <path d="M220 46V211"/>${selective?"":'<path d="M70 52V161H370V52"/>'}
      </g>
      ${selective?"":unused(70)+unused(370)}
      ${node(220,10,"Input 2")}${node(220,76,"Grade","#92aec8")}
      ${node(220,143,"Merge","#aab6bf")}${node(220,210,"Output")}
    </svg>
    <figcaption data-pc="${selective?'chosenInputs':'allInputs'}"></figcaption>
  </figure>`;
}

export function createPrecomp(root) {
  root.classList.add("hg","shots","pc");
  const film=document.querySelector(".process-film");
  const graphs=document.createElement("section");
  graphs.className="input-graphs";
  graphs.innerHTML=inputGraph(false)+inputGraph(true)+'<p data-pc="concept"></p>';
  film.before(graphs);
  const demo=document.createElement("div");
  demo.className="demo-heading";
  const download=document.querySelector("#process-tool-download").cloneNode(true);
  download.removeAttribute("id");
  download.removeAttribute("data-i18n");
  download.hidden=false;
  download.textContent="Download .py";
  demo.innerHTML='<h2 lang="en">Tool Demo</h2>';
  demo.append(download);
  film.before(demo);
  const magnify = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6.5 10h7M10 6.5v7"/></svg>';
  const text = key => '<span data-pc="'+key+'"></span>';
  function shot(name, title="") {
    const [width,height] = captures[name];
    return `<figure class="pc-${name}"><button type="button" class="pc-open" aria-haspopup="dialog" aria-describedby="pc-caption-${name}" data-image="${name}">
      <img loading="lazy" decoding="async" width="${width}" height="${height}" src="./assets/precomp/${name}.webp" alt="">
      <span class="pc-zoom">${magnify}</span></button>
      <figcaption id="pc-caption-${name}">${title ? '<strong lang="en">'+title+'</strong> ' : ''}${text(name)}</figcaption></figure>`;
  }
  function chapter(label,body,contents) {
    const id=label.toLowerCase();
    return `<section aria-labelledby="hg-${id}">
      <header class="hg-intro">
        <div><p class="eyebrow" lang="en">${label}</p><h3 data-pc="${id}" id="hg-${id}"></h3></div>
        <div><p data-pc="${body}"></p></div>
      </header>${contents}</section>`;
  }
  const feature=(title,key,copy)=>`<div class="pc-feature"><p class="eyebrow" lang="en">${title}</p><h4 data-pc="${key}"></h4><p data-pc="${copy}"></p></div>`;
  const finding=(key,body)=>`<div class="finding"><b lang="en">${key}</b><h4 data-pc="${key.toLowerCase()}"></h4><p data-pc="${body}"></p></div>`;
  root.innerHTML = `<section aria-labelledby="pc-inputs">
    <h3 id="pc-inputs" lang="en">Input Selection</h3>
    <div class="solve">${finding("Problem","why")}${finding("Solution","how")}</div>
    <div class="shot-strip pc-problem">${shot("outside")}${shot("inside")}</div>
    <div class="shot-strip pc-solution">${shot("dialog")}<div class="pc-features">
      ${feature("Input","input","inputCopy")}${feature("Output","output","outputCopy")}${feature("Render","renderLabel","renderCopy")}
    </div></div></section>` +
    `<section class="pc-workflow" aria-labelledby="hg-workflow">
      <header>
        <p class="eyebrow" lang="en">WORKFLOW</p>
        <h3 data-pc="workflow" id="hg-workflow"></h3>
        <p data-pc="workflowCopy"></p>
        ${shot("options")}
      </header>
      ${[["backdrop","Add backdrop"],["unchanged","No change"],["collapsed","Delete"]].map(([name,title],i)=>
        `<button type="button" class="pc-mode" aria-pressed="${i===0}" aria-controls="pc-preview-${name}">
           <strong lang="en">${title}</strong>${text(name)}<span aria-hidden="true">›</span>
         </button>
         <div class="pc-preview" id="pc-preview-${name}" ${i?"hidden":""}>${shot(name,title)}</div>`
      ).join("")}
    </section>` +
    chapter("Result","resultCopy",`<div class="shot-strip pc-result">${shot("render")}${shot("sequence")}</div>`);
  const modes=root.querySelectorAll(".pc-mode");
  for (const mode of modes) mode.addEventListener("click",()=>{
    for (const button of modes) {
      button.setAttribute("aria-pressed",String(button===mode));
      button.nextElementSibling.hidden=button!==mode;
    }
    if (window.matchMedia("(max-width: 800px)").matches) mode.scrollIntoView({block:"nearest"});
  });
  const dialog=document.createElement("dialog");
  dialog.className="pc-viewer";
  dialog.setAttribute("aria-labelledby","pc-legend");
  dialog.innerHTML=`<div class="pc-actions"><span id="pc-legend"></span>
    <button type="button" class="pc-scale"></button><button type="button" class="pc-close" autofocus></button></div>
    <div class="pc-window" tabindex="0"><img alt=""></div>`;
  document.body.append(dialog);
  const viewer=dialog.querySelector(".pc-window"), picture=viewer.querySelector("img");
  const scale=dialog.querySelector(".pc-scale"), close=dialog.querySelector(".pc-close");
  let t;
  function resize(zoom) {
    viewer.classList.toggle("at-size",zoom);
    scale.textContent=t(zoom?"fit":"full");
    scale.setAttribute("aria-pressed",String(zoom));
    viewer.scrollTo(0,0);
  }
  scale.onclick=()=>resize(!viewer.classList.contains("at-size"));
  picture.onclick=()=>{if(!scale.hidden) scale.click()};
  close.onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
  root.addEventListener("click",e=>{
    const trigger=e.target.closest(".pc-open");
    if(!trigger)return;
    const name=trigger.dataset.image;
    const [w,h]=captures[name];
    picture.src=trigger.querySelector("img").src;
    picture.width=w;picture.height=h;
    dialog.querySelector("#pc-legend").textContent=trigger.nextElementSibling.textContent.trim();
    resize(false);
    dialog.showModal();
    scale.hidden=w<=viewer.clientWidth && h<=viewer.clientHeight;
    viewer.classList.toggle("zoomable",!scale.hidden);
  });
  return lang=>{
    const index={ko:0,ja:1,en:2}[lang]??0;
    t=key=>labels[key][index];
    for(const item of graphs.querySelectorAll("[data-pc]")) item.textContent=t(item.dataset.pc);
    for(const item of root.querySelectorAll("[data-pc]")) item.textContent=t(item.dataset.pc);
    for(const button of root.querySelectorAll(".pc-open")) button.setAttribute("aria-label", t("enlarge")+" · "+t(button.dataset.image));
    close.textContent=t("close");
  };
}
