import '@fontsource-variable/dm-sans'
import './style.css'
import {createIcons,Download,Palette,Type,Undo2,Trash2,Brush,VideoOff,Video,HandMetal,Hand} from 'lucide'
createIcons({icons:{Download,Palette,Type,Undo2,Trash2,Brush,VideoOff,Video,HandMetal,Hand}})

const $ = selector => document.querySelector(selector)
const canvas=$('canvas'), ctx=canvas.getContext('2d'), video=$('video')
const strokes=[]
let ink, current, pointer
for(const [name,color] of Object.entries({Black:'#242429',Orange:'#ff643b',Yellow:'#ffbc20',Green:'#21b68a',Blue:'#3886ff',Purple:'#8655ed',Pink:'#f15ca6'})){
  const swatch=document.createElement('button')
  swatch.title=name
  swatch.style.setProperty('--ink',color)
  swatch.onclick=()=>{
    $('.picked')?.classList.remove('picked')
    swatch.classList.add('picked')
    ink=color
  }
  $('#colors').append(swatch)
  if(!ink) swatch.click()
}
function line(c,stroke,index,mono=false){
  const [x,y]=stroke.points[index]
  c.strokeStyle=mono?'black':stroke.ink
  c.lineWidth=stroke.size
  c.lineCap='round'
  c.beginPath()
  c.moveTo(...(stroke.points[index-1]||[x+.01,y]))
  c.lineTo(x,y)
  c.stroke()
}
function draw(x,y){
  if(!current){
    current={ink,size:+$('input').value,points:[]}
    strokes.push(current)
    $('#intro').hidden=true
    $('output').textContent=''
  }
  current.points.push([x*canvas.width,y*canvas.height])
  line(ctx,current,current.points.length-1)
}
function redraw(){
  current=null
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(const stroke of strokes) stroke.points.forEach((_,i)=>line(ctx,stroke,i))
  $('#intro').hidden=!!strokes.length
  $('output').textContent=''
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointer=e.pointerId
  current=null
  canvas.onpointermove(e)
}
canvas.onpointermove=e=>{
  if(pointer===e.pointerId)draw(e.offsetX/canvas.clientWidth,e.offsetY/canvas.clientHeight)
}
canvas.onlostpointercapture=e=>{
  if(pointer===e.pointerId){pointer=null;current=null}
}
$('#undo').onclick=()=>{strokes.pop();redraw()}
$('#clear').onclick=()=>{strokes.length=0;redraw()}
$('#save').onclick=()=>{
  const copy=canvas.cloneNode(), c=copy.getContext('2d')
  c.fillStyle='white'
  c.fillRect(0,0,copy.width,copy.height)
  c.drawImage(canvas,0,0)
  const a=document.createElement('a')
  a.download='airink.png'
  a.href=copy.toDataURL()
  a.click()
}
function mode(write){
  $('#reading').hidden=!write
  $('#write').classList.toggle('active',write)
  $('#art').classList.toggle('active',!write)
  $('#intro strong').textContent=write?'Write in the air':'Draw in the air'
  $('#intro span').textContent=write?'Print a letter or word, then press Recognize.':'Start the camera or draw here with your mouse or touch.'
}
$('#write').onclick=()=>mode(true)
$('#art').onclick=()=>mode(false)

// Resolve worker and model URLs inside the deployed project directory.
const asset = name => new URL(name, document.baseURI).href
let worker
function sample(){
  const all=strokes.flatMap(s=>s.points)
  let left=Infinity,top=Infinity,right=0,bottom=0
  for(const [x,y] of all){
    left=Math.min(left,x);top=Math.min(top,y)
    right=Math.max(right,x);bottom=Math.max(bottom,y)
  }
  const scale=Math.min(120/Math.max(1,bottom-top),1200/Math.max(1,right-left),2)
  const pic=document.createElement('canvas')
  pic.width=(right-left)*scale+100
  pic.height=(bottom-top)*scale+100
  const c=pic.getContext('2d')
  c.fillStyle='white'
  c.fillRect(0,0,pic.width,pic.height)
  c.translate(50,50)
  c.scale(scale,scale)
  c.translate(-left,-top)
  for(const s of strokes)s.points.forEach((_,i)=>line(c,s,i,true))
  return pic
}
$('#read').onclick=async()=>{
  const out=$('output')
  if(!strokes.length){out.textContent='Write something first.';return}
  const pic=sample()
  $('#read').disabled=true
  out.textContent='Reading…'
  try{
    const {createWorker,PSM}=await import('tesseract.js')
    worker??=await createWorker('eng',1,{
      workerPath:asset('worker.min.js'),corePath:asset('tesseract-core-lstm.wasm.js'),langPath:asset('.').slice(0,-1)
    })
    await worker.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',tessedit_pageseg_mode:PSM.SINGLE_WORD})
    let result=(await worker.recognize(pic)).data.text.trim()
    if(!result){
      await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_CHAR})
      result=(await worker.recognize(pic)).data.text.trim()
    }
    if(out.textContent)out.textContent=result||'Try larger block letters.'
  }catch(error){
    console.error(error)
    out.textContent='Recognition failed. Please retry.'
  }finally{$('#read').disabled=false}
}

const camera=$('#camera'),cursor=$('#cursor'),signal=$('#signal')
let tracker,stream,lastTime,point,pinching=false,frame
function stop(message='Video stays on your device'){
  cancelAnimationFrame(frame)
  stream?.getTracks().forEach(t=>t.stop())
  stream=video.srcObject=null
  cursor.hidden=true
  pinching=false
  point=null
  if(pointer==null)current=null
  $('#status').textContent='Off'
  $('#status').classList.remove('live')
  $('#camera span').textContent='Start camera'
  signal.textContent=''
  $('#note').textContent=message
}
function track(){
  if(!stream)return
  if(video.readyState>=2 && lastTime!==video.currentTime){
    lastTime=video.currentTime
    try{
      const hand=tracker.detectForVideo(video,performance.now()).landmarks[0]
      cursor.hidden=!hand
      if(hand){
        const distance=(a,b)=>Math.hypot((hand[a].x-hand[b].x)*video.videoWidth,(hand[a].y-hand[b].y)*video.videoHeight)
        pinching=distance(4,8)<distance(5,17)*(pinching ? .52 : .34)
        const x=1-hand[8].x,y=hand[8].y
        point=point?[point[0]*.45+x*.55,point[1]*.45+y*.55]:[x,y]
        Object.assign(cursor.style,{left:point[0]*100+'%',top:point[1]*100+'%',borderColor:ink,background:pinching?ink:'transparent'})
      }else{point=null;pinching=false}
      signal.textContent=!hand?'Show your hand':pinching?'Drawing':'Moving'
      if(pointer==null){
        if(pinching)draw(...point)
        else current=null
      }
    }catch(error){console.error(error);stop('Tracking stopped. Please retry.');return}
  }
  frame=requestAnimationFrame(track)
}
camera.onclick=async()=>{
  if(stream){stop();return}
  if(!navigator.mediaDevices?.getUserMedia){stop('Camera needs HTTPS or localhost.');return}
  camera.disabled=true
  $('#camera span').textContent='Starting…'
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480},audio:false})
    video.srcObject=stream
    await video.play()
    if(!tracker){
      const {HandLandmarker,FilesetResolver}=await import('@mediapipe/tasks-vision')
      tracker=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(asset('wasm')),{
        baseOptions:{modelAssetPath:asset('hand_landmarker.task')},runningMode:'VIDEO',numHands:1
      })
    }
    if(!stream)return
    stream.getVideoTracks()[0].onended=()=>stop()
    $('#status').textContent='Live'
    $('#status').classList.add('live')
    $('#camera span').textContent='Stop camera'
    $('#note').textContent='Video stays on your device'
    track()
  }catch(error){
    console.error(error)
    stop(error.name==='NotAllowedError'?'Allow camera access to use gestures.':stream?'Hand tracking could not start.':'Camera unavailable. Try mouse or touch.')
  }finally{camera.disabled=false}
}
window.addEventListener('pagehide',()=>stop())
