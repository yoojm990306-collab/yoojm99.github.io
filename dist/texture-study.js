import { whenApproaching } from "./scene-loader.js?v=portfolio-123";
export function textureStudy(host){
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}:host{display:block;background:#0c0d0d;color:#f4efe7;margin:0;font:15px Arial,sans-serif;--gold:#ecc184;--line:#383937}button{font:inherit;color:inherit;background:none;border:none;cursor:pointer;padding:0}button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}.study{width:min(100%,1540px);margin:auto;padding:0 0 2vh}header,footer,nav,.bar,.tools{display:flex;align-items:center;justify-content:space-between}header{padding-bottom:2.7vh;border-bottom:1px solid var(--line)}small,.mono,footer{font:12px 'Courier New',monospace;letter-spacing:.08em}small,.on,.lit b{color:var(--gold)}h4{margin:8px 0 0;font-size:clamp(28px,2.5vw,46px);letter-spacing:-.055em;line-height:1}header button,.tools button{border:1px solid #575651;padding:10px 15px;white-space:nowrap}.uv:before{content:'⊞';margin-right:9px;font-size:18px;vertical-align:-1px}.uv.on{background:var(--gold);color:#171717}
.stage{display:grid;grid-template-columns:50% 46%;gap:4%;position:relative;margin:3.4vh 0;align-items:center}
figure{margin:0;background:#151714;aspect-ratio:1;position:relative;overflow:hidden}figure>img{position:absolute;width:200%;left:-51.5%;top:-8.5%;pointer-events:none}figure:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 55px #0b0c0c85;pointer-events:none}figcaption{position:absolute;bottom:4%;left:5%;color:#b6b5ac}
.pin{position:absolute;width:13%;height:12%;transform:translate(-50%,-50%);z-index:2}
.pin span{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);display:grid;place-items:center;font:bold 12px monospace;border:1px solid #f6d4a6;width:30px;height:30px;border-radius:50%;background:#121210d9;box-shadow:0 0 0 6px #fff2;transition:.3s}
.pin.lit span,.pin:hover span{color:#141414;background:var(--gold);box-shadow:0 0 0 8px #e9b97640}
svg{overflow:visible;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}path{fill:none;stroke:var(--gold);stroke-width:1.3;stroke-dasharray:1;transition:stroke-dashoffset .36s;stroke-dashoffset:1}path.show{stroke-dashoffset:0}
aside{align-self:stretch;display:flex;flex-direction:column;justify-content:center;min-width:0}
nav{padding-top:14px;border-bottom:1px solid var(--line);display:grid;grid-template-columns:repeat(3,1fr)}nav button{text-align:left;padding:8px 0;font-weight:700;font-size:clamp(14px,1.25vw,21px);border-bottom:2px solid transparent}nav button.lit{border-color:var(--gold);color:var(--gold)}nav small{margin-right:8px}
#display{position:relative;aspect-ratio:1.18;margin-top:4%}.group{position:absolute;inset:0;pointer-events:none;transition:opacity .22s,transform .32s;transform:translate(calc(var(--col)*52%),calc(var(--lineIndex)*34%))}
.row{width:100%;height:23.5%;position:absolute;top:0;display:flex;align-items:center;justify-content:space-between;opacity:0;transition:transform .42s cubic-bezier(.2,.77,.25,1),opacity .24s;transition-delay:calc((4 - var(--j))*28ms)}
.row:first-child{opacity:1;pointer-events:auto;z-index:4}
.group:not(.active) .row:first-child{height:30%;width:48%;flex-direction:column;align-items:start;gap:6px}
.group:not(.active) .info{display:flex;width:100%;align-items:baseline;justify-content:space-between;font-size:clamp(9px,.8vw,13px)}
.group:not(.active) strong{margin:0}
.group:not(.active) .tiles{width:100%;height:0;flex:1}
.glow .tiles{display:flex;justify-content:center;background:#090909}
.glow.active{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:65% 32%;gap:3% 2%}
.glow.active .row{position:relative;flex-direction:column;height:100%;transform:none;gap:5px;min-width:0}
.glow.active .row:first-child{grid-column:1/-1}
.glow.active .info{width:100%;text-align:center}
.glow.active .tiles{width:100%;flex:1;height:0}

.glow.active .tiles{container-type:size}
.glow.active .tile{width:min(100cqw,100cqh);height:min(100cqw,100cqh)}
#display{overflow:clip;overflow-clip-margin:6px}
.open .group:not(.active){opacity:0;}
.open .group:not(.active) .row{pointer-events:none}
.active{transform:none;z-index:3}.active .row{transform:translateY(calc(var(--j)*108%));opacity:1;pointer-events:auto;transition-delay:calc(var(--j)*54ms)}
.info{text-align:left;width:21%;color:#c5c4bf;font-size:clamp(11px,1vw,16px)}.info strong{display:block;color:#f7f2e8;font-size:clamp(15px,1.45vw,24px);margin-bottom:5px}.active .info strong{color:var(--gold)}
.tiles{display:flex;width:78%;height:100%;isolation:isolate;justify-content:space-between;align-items:center;overflow:hidden;background:#161716}
.tile{flex:none;height:100%;aspect-ratio:1;position:relative;overflow:hidden;box-shadow:-5px 0 10px #0006}
.tile:hover{z-index:3}.tile img{position:absolute;width:calc(100% * var(--nx));height:calc(100% * var(--ny));left:calc(-100% * var(--x));top:calc(-100% * var(--y));object-fit:fill}
.uvimg{opacity:0;transition:.2s}:host(.grid) .uvimg{opacity:.85}.row:hover .tiles{outline:1px solid var(--gold)}.bar{margin-top:2%;min-height:30px;color:#b7b5ad;font-size:13px}.bar button{color:var(--gold);padding:6px 2px}footer{border-top:1px solid var(--line);padding:20px 0;color:#a2a39e}footer span:last-child{font:14px Arial,sans-serif;letter-spacing:0}
dialog{background:#151616;color:white;width:min(1100px,96vw);max-height:92dvh;border:1px solid #454640;padding:18px}dialog::backdrop{background:#000d}.tools{gap:8px;margin-bottom:12px}.tools b{margin-right:auto}.zoom{overflow:auto;max-height:72vh;text-align:center}.zoom div{position:relative;display:inline-block;vertical-align:top;max-width:100%}.zoom img{max-width:100%;max-height:70vh;display:block;cursor:zoom-in}.zoom img+img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.zoom.full div,.zoom.full img{max-width:none;max-height:none;cursor:zoom-out}.zoom.full div{min-width:100%}.zoom.full img:first-child{min-width:100%}
@media(max-width:800px){.study{width:100%;padding-top:22px}header button,.tools button{padding:7px 9px;font-size:12px}h4{font-size:29px}small{font-size:10px}.stage{display:block;margin:16px 0}figure{width:min(100%,46vh);margin:auto}.pin span{width:23px;height:23px;font-size:10px}aside{max-width:580px;margin:0 auto}svg,figcaption,footer span:first-child{display:none}nav button{font-size:clamp(13px,3.6vw,17px)}nav small{margin-right:4px}footer span:last-child,.bar{font-size:12px}.tools{flex-wrap:wrap}.tools b{width:100%}footer{line-height:1.6}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
.tiles{display:grid;grid-template-columns:repeat(calc(var(--count) - 1),minmax(0,1fr)) auto}.tile{min-width:0;justify-self:start;width:auto;max-width:none}.tile:last-child{justify-self:end}
.tiles{background:#242422}.row img{pointer-events:none}.zoom div{line-height:0}.zoom .uvimg{width:100%;height:100%;max-height:none}button{touch-action:manipulation}.pin span{font-family:monospace}.on{color:var(--gold)}
@media(max-width:460px){header small{font-size:9px}h4{font-size:clamp(19px,6.25vw,28px)}.info{font-size:10px}header .uv{padding:6px}.stage{margin-bottom:12px}}
</style>
<div class="study"><header><div><small>GURREN LAGANN &nbsp; / &nbsp; MATERIAL STUDY</small><h4>Texture Breakdown</h4></div><button class="uv" aria-pressed="false">UV Off</button></header>
<div class="stage"><figure><img src="./assets/hangar/robot.webp" alt="그렌라간 정면 렌더"><figcaption class="mono">GURREN LAGANN</figcaption></figure><svg><path pathLength="1"/></svg>
<aside><nav></nav><div id="display"></div><div class="bar"><span id="state" aria-live="polite"></span><button id="reset">전체 보기 ↺</button></div></aside></div>
<footer><span>05 PARTS &nbsp; + &nbsp; EMISSIVE</span><span>부위에 마우스를 올리거나 탭하세요. 펼쳐진 맵을 누르면 확대됩니다.</span></footer></div>
<dialog aria-labelledby="texture-title"><div class="tools"><b id="texture-title"></b><button id="prev">←</button><button id="next">→</button><button class="uv" aria-pressed="false">UV Off</button><button id="close">닫기 ×</button></div><div class="zoom"><div><img><img class="uvimg"></div></div></dialog>
 `
const names=['Head','Chest','Shield','Arms','Legs','Emissive'],channels=['Base Color','Roughness','Metallic','Normal','Emissive'], $=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)],el=(tag,cls,parent)=>{let e=document.createElement(tag);e.className=cls;parent.append(e);return e}
const data=names.map(()=>[])
 function attach(i,k,url){
   data[i][k]=url
   for(const img of all('[data-src="'+i+'-'+k+'"]'))img.src=url
 }
 // The GLB uses the same atlases. Split green and blue once per part.
 function loadMaps(){
   names.forEach((part,i)=>{
     const base='./assets/modeling/gl/'+part.toLowerCase()+'-'
     attach(i,0,base+'base.webp')
     attach(i,3,base+'normal.webp')
     attach(i,5,base+'uv.webp')
     if(part==='Emissive')attach(i,4,base+'glow.webp')
     const img=new Image()
     img.onload=()=>{
       const c=document.createElement('canvas')
       c.width=img.naturalWidth;c.height=img.naturalHeight
       const ctx=c.getContext('2d')
       ctx.drawImage(img,0,0)
       const src=ctx.getImageData(0,0,c.width,c.height).data
       for(const k of [1,2]){
         const frame=ctx.createImageData(c.width,c.height)
         const dst=frame.data
         for(let p=0;p<src.length;p+=4){
           dst[p]=dst[p+1]=dst[p+2]=src[p+k]
           dst[p+3]=255
         }
         ctx.putImageData(frame,0,0)
         c.toBlob(blob=>{if(blob)attach(i,k,URL.createObjectURL(blob))})
       }
     }
     img.src=base+'mr.webp'
   })
 }
const display=$('#display'),dialog=$('dialog'),line=$('path'),zoom=$('.zoom')
let copy, current=-1,pinned=false,channel=0,timer
function connect(){
 if(current<0){line.classList.remove('show');return}
 let s=$('.stage').getBoundingClientRect(),r=all('.pin')[current].getBoundingClientRect(),t=all('nav button')[current].getBoundingClientRect()
 let x=r.x+r.width/2-s.x,y=r.y+r.height/2-s.y,end=t.left-s.left+12,h=t.top-s.top
 h=current>=3?t.bottom-s.top+14:Math.max(10,h)
 line.setAttribute('d','M'+x+' '+y+' L'+(x+Math.min(62,($('nav').getBoundingClientRect().left-s.left-x)/2))+' '+(h-7)+' H'+end+' V'+(current>=3?h-16:h+4));line.classList.add('show')
}
function select(i,lock=false){
 clearTimeout(timer);current=i;pinned=lock;display.classList.toggle('open',i>=0)
 for(let c of ['.pin','nav button','.group'])all(c).forEach((e,k)=>{e.classList.toggle('lit',k===i);if(c==='.group'){e.classList.toggle('active',k===i);e.inert=i>=0&&i!==k;[...e.children].forEach((r,j)=>r.tabIndex=k===i||!j?0:-1)}else e.setAttribute('aria-pressed',i===k)})
 $('#state').textContent=i<0?'Base Color + Emissive  ·  '+copy[0]:names[i]+'  ·  '+copy[lock?1:2]
 $('#reset').style.visibility=i<0?'hidden':'visible';connect()
}
function bind(b,i){
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)select(i)}
 b.onclick=()=>select(pinned&&i===current?-1:i,!(pinned&&i===current))
}
names.forEach((name,i)=>{
 let pin=el('button','pin',$('figure'));pin.style.left=[49,42,80,24,58,51][i]+'%';pin.style.top=[15,41,30,53,82,29][i]+'%';pin.innerHTML='<span>0'+(i+1)+'</span>';pin.setAttribute('aria-label',name);bind(pin,i)
 let b=el('button','',$('nav'));b.innerHTML='<small>0'+(i+1)+'</small>'+name;bind(b,i)
 let group=el('div','group',display);group.style.setProperty('--col',i%2);group.style.setProperty('--lineIndex',Math.floor(i/2))
 const [nx,ny,count]=[[3,2,6],[3,3,7],[4,3,10],[5,5,21],[4,3,12],[1,1,1]][i]
 const glow=name==='Emissive'
 if(glow)group.classList.add('glow')
 const order=glow?[4,0,1,2,3]:[0,1,2,3]
 order.forEach((key,j)=>{
 const ch=channels[key]
 let r=el('button','row',group);r.style.setProperty('--j',j);r.setAttribute('aria-label',key===4?ch:name+' '+ch)
 r.innerHTML='<span class="info">'+(j?'':'<strong>'+name+'</strong>')+(key===4?'':ch)+'</span>'
 let strip=el('span','tiles',r);strip.style.setProperty('--nx',nx);strip.style.setProperty('--ny',ny)
 strip.style.setProperty('--count',count)
 for(let n=0;n<count;n++){
 let tile=el('span','tile',strip);tile.style.setProperty('--x',n%nx);tile.style.setProperty('--y',Math.floor(n/nx))
 for(let k of [key,5]){let img=el('img',k===5?'uvimg':'',tile);img.alt='';img.dataset.src=i+'-'+k}
 }
 r.onclick=()=>{if(current!==i)return select(i,true);select(i,true);view(key);dialog.showModal()}
 })
})
function view(j){
 const total=names[current]==='Emissive'?5:4
 channel=(j+total)%total;$('.tools b').textContent=names[current]+'  /  '+channels[channel]
 zoom.classList.remove('full');$('.zoom img').alt=names[current]+' '+channels[channel]
 for(const [node,k] of [[$('.zoom img'),channel],[$('.zoom .uvimg'),5]]){
   node.dataset.src=current+'-'+k
   node.removeAttribute('src')
   if(data[current][k])node.src=data[current][k]
 }
}
dialog.addEventListener('close',()=>zoom.classList.remove('full'))
zoom.onclick=()=>zoom.classList.toggle('full')
$('#prev').onclick=()=>view(channel-1);$('#next').onclick=()=>view(channel+1);$('#close').onclick=()=>dialog.close()
all('.uv').forEach(b=>b.onclick=()=>{let on=host.classList.toggle('grid');all('.uv').forEach(a=>{a.classList.toggle('on',on);a.textContent=on?'UV On':'UV Off';a.setAttribute('aria-pressed',on)})})
$('#reset').onclick=()=>select(-1)
$('.stage').onpointerleave=e=>{if(!pinned&&e.pointerType==='mouse')timer=setTimeout(()=>select(-1),220)}
$('.stage').onpointerenter=()=>clearTimeout(timer)
root.addEventListener("keydown",e=>{if(dialog.open){e.stopPropagation();if(e.key==='ArrowLeft')view(channel-1);if(e.key==='ArrowRight')view(channel+1)}else if(e.key==='Escape')select(-1)})
const observer=new ResizeObserver(connect);observer.observe($('.stage'));observer.observe($('nav'))
 const words={
 ko:['전체 부위','선택 고정','클릭하면 고정','전체 보기','닫기','부위에 마우스를 올리거나 탭하세요. 펼쳐진 맵을 누르면 확대됩니다.','그렌라간 정면 렌더','이전 채널','다음 채널'],
 ja:['全部位','固定中','クリックで固定','一覧に戻る','閉じる','部位にカーソルを合わせるかタップしてください。各マップを選ぶと拡大できます。','グレンラガンの正面レンダー','前のチャンネル','次のチャンネル'],
 en:['All parts','Pinned','Click to pin','Show all','Close','Hover over a part or tap it. Select an expanded map to zoom in.','Gurren Lagann front render','Previous channel','Next channel']
 }
 whenApproaching(host, loadMaps, 900)
 return lang=>{
  copy=words[lang] || words.en
  $('#reset').textContent=copy[3]+' ↺'
  $('#close').textContent=copy[4]+' ×'
  $('footer span:last-child').textContent=copy[5]
  $('figure img').alt=copy[6]
  $('#prev').ariaLabel=copy[7]
  $('#next').ariaLabel=copy[8]
  select(current,pinned)
 }

}
