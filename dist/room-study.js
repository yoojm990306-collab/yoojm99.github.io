import { loadScene, whenApproaching } from "./scene-loader.js?v=portfolio-123";

// The names match the material slots, with one slot per exported laundry UDIM.
const layouts = {
  hangar: [
    ["Ceiling","ceiling_S",34,10], ["Truss","ceiling_structure_S",55,20],
    ["Lights","Hanger_emissive_S",78,16], ["Props","Props_S",16,70],
    ["Left wall","left_wall_S",20,42], ["Left frame","left_structure_S",35,58],
    ["Right wall","right_wall_S",95,23], ["Right frame","right_structure_S",88,66],
    ["Back wall","back_wall_S",64,61], ["Floor","floor_S",61,93]
  ],
  laundry: [
    ["Washer 01","md_set1_S",71,48], ["Glass 01","md_glass_S",80,62],
    ["Washer 02","md_set2_S",48,42], ["Glass 02","md_glass2_S",44,66],
    ["Washer 03","md_set3_S",12,39], ["Glass 03","md_glass3_S",25,73],
    ["Counter","md_desk_S",90,82], ["Wall","bg_wall_S",61,23],
    ["Ceiling","bg_ceiling_S",82,7], ["Floor","bg_floor_S",54,92]
  ]
};
const copy = {
  ko:["번호에 마우스를 올리거나 탭하세요. 맵을 누르면 확대됩니다.","전체 보기","닫기","불러오는 중…","다시 시도"],
  ja:["番号にカーソルを合わせるかタップしてください。マップを選ぶと拡大できます。","一覧に戻る","閉じる","読み込み中…","再試行"],
  en:["Hover or tap a number. Select a map to enlarge it.","Show all","Close","Loading…","Retry"]
};
const style = `
*{box-sizing:border-box}
:host{display:block;background:#0c0d0d;color:#f4efe7;font:15px Arial,sans-serif;--gold:#ecc184;--line:#383937}
header,footer,.title,.tools,.tiles{display:flex;align-items:center;justify-content:space-between;gap:8px}
header,footer{padding:20px 0;border-bottom:1px solid var(--line)}
footer{font-size:14px;color:#c7c6bf;line-height:1.5;border-top:1px solid var(--line);border-bottom:0}
h4{margin:8px 0 0;font-size:clamp(24px,2.5vw,46px);letter-spacing:-.055em;line-height:1}
small,.code,.udims{color:var(--gold);font:12px 'Courier New',monospace;letter-spacing:.07em}
button{background:none;color:inherit;font:inherit;cursor:pointer;padding:0;border:0}
button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
button[aria-pressed=true],button:hover{color:var(--gold)}
.box,.udims button{border:1px solid #575651;padding:10px 14px;white-space:nowrap}
.box[aria-pressed=true],.udims button[aria-pressed=true],.pin[aria-pressed=true]{color:#131313;background:var(--gold)}
.stage{position:relative;display:grid;grid-template-columns:48% 48%;gap:4%;margin:clamp(18px,3vw,48px) 0}
figure{margin:0;position:relative}figure img{display:block;width:100%}
.pin{position:absolute;transform:translate(-50%,-50%);width:30px;aspect-ratio:1;border:1px solid #f6d4a6;background:#101111de;border-radius:50%;box-shadow:0 0 0 5px #fff2;font:bold 12px monospace;z-index:2}
svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
path{stroke:var(--gold);fill:none;stroke-width:1.3}
nav{display:grid;grid-template-columns:1fr 1fr;gap:0 5%;margin-top:16px}
nav button{border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;text-align:left;padding:8px 0;font-size:clamp(14px,1.15vw,20px);font-weight:bold}
nav .count{margin-left:auto;font:12px monospace;color:#b1aca4}
nav button[aria-pressed=true]{border-color:var(--gold)}
aside{min-width:0}
.title{border-bottom:1px solid var(--line);padding:0 0 15px;min-height:68px}
.title>div{display:flex;align-items:baseline;gap:4px clamp(10px,1vw,18px);flex-wrap:wrap;min-width:0}
.title .code{font-size:clamp(13px,1vw,17px);font-weight:400;letter-spacing:.025em;overflow-wrap:anywhere}
h5{font-size:clamp(21px,2vw,34px);letter-spacing:-.04em;margin:0}
aside{container-type:inline-size}
.maps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(10px,2.6cqw,20px) 4%;margin-top:18px;height:calc(80cqw + 190px)}
.maps.expanded{grid-template-columns:1fr;grid-template-rows:repeat(var(--rows),minmax(0,1fr))}
.row{display:flex;flex-direction:column;gap:6px;min-width:0}
.caption{display:flex;align-items:baseline;justify-content:space-between;gap:3px;font-weight:bold;font-size:clamp(13px,3.1cqw,23px);letter-spacing:-.03em}
.caption span{font:clamp(10px,2cqw,14px) monospace;color:#c5c0b6;letter-spacing:0}
.expanded .row{display:grid;grid-template-columns:23% minmax(0,1fr);align-items:center;animation:unfold .36s ease-out backwards;animation-delay:calc(var(--j)*45ms)}
.expanded .caption{font-size:clamp(12px,2.8cqw,20px);color:var(--gold);cursor:default}
@keyframes unfold{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.expanded .row{animation:none}}
.strip{position:relative;container-type:size;overflow:hidden;background:#161716;isolation:isolate;flex:1;min-height:0}
.expanded .strip{height:100%}
.tile{position:absolute;top:50%;width:min(100cqh,100cqw);aspect-ratio:1;transform:translate(calc(-100% * var(--offset)), -50%);left:calc(50% + (var(--offset) - .5) * min(100cqw,var(--length) * 100cqh));box-shadow:-5px 0 10px #0007}
.tile canvas{width:100%;display:block}
.tile:is(:focus-visible,:hover){z-index:2;outline:1px solid var(--gold);outline-offset:-1px}

@container (max-width:380px){.caption{font-size:12px}.caption span{font-size:9px}.maps{height:calc(85cqw + 155px)}.code{letter-spacing:0}}
dialog{background:#151616;color:white;width:min(1120px,96vw);max-height:95dvh;border:1px solid #454640;padding:15px}
dialog::backdrop{background:#000d}.tools{margin-bottom:12px;flex-wrap:wrap}.tools b{margin-right:auto}
.zoom{max-height:72vh;overflow:auto}.zoom canvas{max-width:100%;max-height:70vh;display:block;margin:auto;cursor:zoom-in}
.zoom.full canvas{max-width:none;max-height:none;cursor:zoom-out}
[hidden]{display:none!important}
@media(min-width:801px){
 .stage{grid-template-columns:51% 46%;gap:3%}
 .stage>div{display:flex;flex-direction:column;min-width:0}
 nav{flex:1;grid-template-rows:repeat(5,1fr)}
 nav button{min-height:clamp(43px,3.3vw,60px)}
 aside{display:flex;flex-direction:column;min-height:clamp(470px,46vw,800px)}
 .title{min-height:52px;padding-bottom:10px}
 .maps{height:0;flex:1;min-height:0;gap:clamp(8px,2cqw,18px) 4%;margin-top:14px}
 .maps:not(.expanded){grid-template-rows:repeat(5,minmax(0,1fr))}
 .row{min-height:0}
 .caption span{font-size:clamp(9px,1.85cqw,14px)}
}
@media(max-width:800px){.stage{display:block}svg{display:none}aside{margin-top:20px}.pin{width:23px;font-size:10px;box-shadow:0 0 0 3px #fff2}nav button{gap:6px;padding:5px 0;font-size:13px}nav{margin-top:8px}.box{padding:7px;font-size:12px}.tools b{width:100%}small,.code{font-size:10px}footer{font-size:12px}h4{font-size:clamp(19px,6.25vw,28px)}}
`;

// Trace the exposed UV edges, dropping the internal triangulation.
function islands(geometries) {
  const path = new Path2D();
  for (const g of geometries) {
    const uv=g.attributes.uv, ix=g.index;
    if (!uv || !ix) continue;
    const edges=new Set(), size=uv.count;
    for(let i=0;i<ix.count;i+=3) {
      for(let j=0;j<3;j++) {
        const a=ix.getX(i+j), b=ix.getX(i+(j+1)%3);
        const key=Math.min(a,b)*size+Math.max(a,b);
        if(!edges.delete(key)) edges.add(key);
      }
    }
    for(const key of edges) {
      const a=Math.floor(key/size), b=key%size;
      path.moveTo(uv.getX(a),uv.getY(a));
      path.lineTo(uv.getX(b),uv.getY(b));
    }
  }
  return path;
}

// Exported atlas columns, rows and occupied UV tiles. Omit unused padding.
const atlas = {
  ceiling_S:[3,2,5],ceiling_structure_S:[2,2,3],Hanger_emissive_S:[1,1,1],
  Props_S:[2,1,2],left_wall_S:[3,2,6],left_structure_S:[3,2,5],
  right_wall_S:[3,2,6],right_structure_S:[3,2,5],back_wall_S:[2,1,2],floor_S:[3,2,6]
};
const channels=["Base Color","Roughness","Metallic","Normal","Emissive"];
function draw(canvas, tile, channel, limit, uv) {
  const {mat,nx,ny,x,y}=tile;
  const src=[mat.map,mat.roughnessMap,mat.metalnessMap,mat.normalMap,mat.emissiveMap][channel].image;
  const ratio=Math.min(1,limit/Math.max(src.width/nx,src.height/ny));
  const w=canvas.width=Math.round(src.width*ratio/nx), h=canvas.height=Math.round(src.height*ratio/ny);
  const ctx=canvas.getContext("2d");
  ctx.drawImage(src,x*src.width/nx,y*src.height/ny,src.width/nx,src.height/ny,0,0,w,h);
  if(channel===1 || channel===2) {
    const frame=ctx.getImageData(0,0,w,h), data=frame.data;
    for(let i=0;i<data.length;i+=4) data[i]=data[i+1]=data[i+2]=data[i+channel];
    ctx.putImageData(frame,0,0);
  }
  if(uv) {
    tile.sheet.path ??= islands(tile.sheet.meshes);
    ctx.scale(w*nx,h*ny);
    ctx.translate(-x/nx,-y/ny);
    ctx.lineWidth=1/Math.min(w*nx,h*ny);
    ctx.strokeStyle="#ffd485";
    ctx.stroke(tile.sheet.path);
  }
}

export function roomStudy(host,id) {
  const parts=layouts[id], hangar=id==="hangar";
  const name=hangar?"Hangar":"Laundromat";
  host.id="hg-"+id+"-textures";
  host.className="hg-feature";
  host.setAttribute("role","region");
  host.setAttribute("aria-label",name+" Texture Breakdown");
  const root=host.attachShadow({mode:"open"});
  root.innerHTML=`<style>${style}</style>
    <header><div><small>${name.toUpperCase()} &nbsp; / &nbsp; MATERIAL STUDY</small><h4>Texture Breakdown</h4></div>
      <button class="box uv" aria-pressed="false">⊞　UV Off</button></header>
    <div class="stage"><div><figure><img loading="lazy" alt="${name}" width="${hangar?1190:1920}" height="${hangar?699:1026}" style="height:auto" src="./assets/${hangar?'hangar/hangar.webp':'compositing-process/wash-render.avif'}"></figure><nav></nav></div>
    <svg aria-hidden="true"><path/></svg>
    <aside><div class="title"><div aria-live="polite"><h5></h5><div class="code"></div></div><button class="unlock box" hidden></button></div>
    <p role="status"></p><button class="retry box" hidden></button><div class="maps"></div></aside></div>
    <footer><small>10 SHADERS</small><span></span></footer>
    <dialog aria-labelledby="map-title"><div class="tools"><b id="map-title"></b><div class="step"><button class="box back" aria-label="Previous tile">‹</button> <span></span> <button class="box forward" aria-label="Next tile">›</button></div><button class="box prev" aria-label="Previous channel">←</button><button class="box next" aria-label="Next channel">→</button><button class="box uv">⊞　UV Off</button><button class="close box"></button></div><div class="zoom"><canvas></canvas></div></dialog>`;
  const $=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
  const dialog=$("dialog"), groups=parts.map(()=>new Map());
  let active=-1, index=0, locked=false, uv=false, channel=0, words=copy.ko, ready=false, failed=false, url;
  const tiles=(i=active)=>[...groups[i].values()].sort((a,b)=>a.number-b.number).flatMap(sheet=>{
    const [nx,ny,count]=atlas[parts[i][1]]||[1,1,1];
    return Array.from({length:count},(_,k)=>({sheet,mat:sheet.mat,nx,ny,x:k%nx,y:Math.floor(k/nx),number:sheet.number+k}));
  });
  const tile=()=>tiles()[index];
  function connect() {
    if(active<0){$("path").removeAttribute("d");return}
    const bounds=$(".stage").getBoundingClientRect(), pin=all(".pin")[active].getBoundingClientRect();
    const t=$(".title").getBoundingClientRect(), x=pin.left+pin.width/2-bounds.left, y=pin.top+pin.height/2-bounds.top;
    const end=t.left-bounds.left-6, top=t.top-bounds.top+t.height/2;
    $("path").setAttribute("d","M"+x+" "+y+" L"+(end-24)+" "+top+" H"+end);
  }
  function button(parent,label,click) {
    const b=document.createElement("button");
    b.textContent=label;b.onclick=click;$(parent).append(b);return b;
  }
  function enlarge(next) {
    const total=tile().mat.emissiveMap?5:4;
    channel=(next+total)%total;
    $("#map-title").textContent=parts[active][1]+" / "+channels[channel]+" · "+(index+1)+" / "+tiles().length;
    $(".step").hidden=tiles().length===1;
    $(".step span").textContent=hangar?(index+1)+" / "+tiles().length:tile().number;
    $(".zoom").classList.remove("full");
    draw($(".zoom canvas"),tile(),channel,Infinity,uv);
    if(!dialog.open)dialog.showModal();
  }
  const previews=new Map();
  function stack(i,ch,overview) {
    const list=tiles(i);
    const row=document.createElement("div");
    row.className="row";row.style.setProperty("--j",ch);
    const label=document.createElement(overview?"button":"div");
    label.className="caption";
    label.textContent=overview?parts[i][0]:channels[ch];
    if(overview){
      const count=document.createElement("span");
      count.textContent="Base Color ×"+list.length;
      label.append(count);
      label.onclick=()=>select(i,true);
    }
    const strip=document.createElement("div");strip.className="strip";
    strip.style.setProperty("--length",list.length);
    list.forEach((t,k)=>{
      const b=document.createElement("button");b.className="tile";
      b.style.setProperty("--offset",list.length===1 ? 0.5 : k/(list.length-1));
      b.title=parts[i][1]+" · "+channels[ch]+" · "+(hangar?(k+1)+"/"+list.length:t.number);
      b.setAttribute("aria-label",b.title);
      const key=i+"-"+k;
      let canvas=overview&&previews.get(key);
      if(!canvas){
        canvas=document.createElement("canvas");
        draw(canvas,t,ch,overview?300:440,uv);
        if(overview)previews.set(key,canvas);
      }
      b.append(canvas);
      b.onclick=()=>{
        if(overview){select(i,true);return}
        locked=true;index=k;enlarge(ch);
      };
      strip.append(b);
    });
    row.append(label,strip);$(".maps").append(row);
  }
  function render() {
    const overview=active<0;
    $(".maps").replaceChildren();
    $(".maps").classList.toggle("expanded",!overview);
    $("h5").textContent=overview?"Base Color":parts[active][0];
    $(".code").textContent=overview?"10 SHADERS"+(ready?"  /  "+parts.reduce((sum,_,i)=>sum+tiles(i).length,0)+" MAPS":""):
      parts[active][1]+(ready?"  × "+tiles().length:"");
    $(".unlock").hidden=overview;
    $("p").hidden=ready||failed;$(".retry").hidden=!failed;
    for(const sel of [".pin","nav button"])all(sel).forEach((b,i)=>b.setAttribute("aria-pressed",i===active));
    connect();
    if(!ready)return;
    if(overview)parts.forEach((_,i)=>stack(i,0,true));
    else {
      const count=tile().mat.emissiveMap?5:4;
      $(".maps").style.setProperty("--rows",count);
      for(let ch=0;ch<count;ch++)stack(active,ch,false);
    }
  }
  let leaveTimer;
  function select(i,lock) {
    clearTimeout(leaveTimer);
    if(active!==i)index=0;
    active=i;locked=lock;render();
  }
  $(".stage").onpointerleave=e=>{
    if(!locked&&active>=0&&e.pointerType==="mouse")leaveTimer=setTimeout(()=>select(-1,false),190);
  };
  $(".stage").onpointerenter=()=>clearTimeout(leaveTimer);
  parts.forEach(([title,shader,x,y],i)=>{
    const num=String(i+1).padStart(2,"0");
    const click=()=>active===i&&locked?select(-1,false):select(i,true);
    const pin=button("figure",num,click), tab=button("nav",title,click);
    pin.className="pin";pin.style.left=x+"%";pin.style.top=y+"%";
    const code=document.createElement("small");code.textContent=num;
    tab.prepend(code);
    const count=document.createElement("span");count.className="count";tab.append(count);
    for(const b of [pin,tab]){
      b.setAttribute("aria-label",title+" · "+shader);
      b.onpointerenter=e=>{if(!locked&&e.pointerType==="mouse"&&active!==i)select(i,false)};
    }
  });
  $(".unlock").onclick=()=>select(-1,false);
  function step(delta){
    index=(index+delta+tiles().length)%tiles().length;
    enlarge(channel);
  }
  $(".back").onclick=()=>step(-1);$(".forward").onclick=()=>step(1);
  $(".prev").onclick=()=>enlarge(channel-1);$(".next").onclick=()=>enlarge(channel+1);
  $(".close").onclick=()=>dialog.close();
  $(".zoom").onclick=()=>$(".zoom").classList.toggle("full");
  root.addEventListener("keydown",e=>{
    if(dialog.open){
      e.stopPropagation();
      if(e.key==="ArrowLeft")enlarge(channel-1);
      if(e.key==="ArrowRight")enlarge(channel+1);
    } else if(e.key==="Escape") select(-1,false);
  });
  for(const b of all(".uv"))b.onclick=()=>{
    uv=!uv;previews.clear();
    for(const a of all(".uv")){a.textContent="⊞　UV "+(uv?"On":"Off");a.setAttribute("aria-pressed",uv)}
    render();if(dialog.open)enlarge(channel);
  };
  const resize=new ResizeObserver(connect);
  resize.observe($(".stage"));resize.observe($("figure"));resize.observe($(".title"));
  function capture(scene) {
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const mat=mesh.material,[key,num]=mat.name.split("_BaseColor.");
      const i=parts.findIndex(p=>p[1]===key);
      if(i<0||!mat.map)return;
      const group=groups[i];
      if(!group.has(key+num))group.set(key+num,{mat,number:Number(num)||1001,meshes:new Set()});
      group.get(key+num).meshes.add(mesh.geometry);
    });
    ready=groups.every(g=>g.size>0);failed=!ready;
    if(ready)all("nav .count").forEach((c,i)=>c.textContent="×"+tiles(i).length);
    render();
  }
  async function recover() {
    if(ready||!url)return;
    failed=false;render();
    try{
      const {GLTFLoader,MeshoptDecoder}=await import("./assets/modeling/three-viewer.min.js?v=studio-v3");
      const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      capture((await loadScene(loader,url)).scene);
    }catch(error){failed=true;render();console.warn("Material study",error)}
  }
  $(".retry").onclick=recover;
  return {
    capture(scene){try{capture(scene)}catch(error){console.warn("Material study",error);failed=true;render()}},
    fallback(file){url=new URL("./assets/modeling/"+file,import.meta.url);whenApproaching(host,recover,300)},
    language(lang){
      words=copy[lang]||copy.en;
      $("footer span").textContent=words[0];$(".unlock").textContent=words[1];$(".close").textContent=words[2]+" ×";
      $("p").textContent=words[3];$(".retry").textContent=words[4];render();
    }
  };
}
