import {copyFileSync,cpSync,mkdirSync} from 'node:fs'
mkdirSync('public',{recursive:true})
cpSync('node_modules/@mediapipe/tasks-vision/wasm','public/wasm',{recursive:true})
for(const path of ['ptmaker-vision-models/hand_landmarker.task','tesseract.js/dist/worker.min.js','@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','tesseract.js-core/tesseract-core-lstm.wasm.js']){
  copyFileSync('node_modules/'+path,'public/'+path.split('/').pop())
}
