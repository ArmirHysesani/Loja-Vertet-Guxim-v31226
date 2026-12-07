const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.resolve(__dirname,'..');
const local=new Map(), nodes=new Map();
function node(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',textContent:'',className:'',hidden:k==='#overlay',disabled:false,classList:{add(){},remove(){},toggle(){}},dataset:{},querySelector(){return null},focus(){},addEventListener(){},setAttribute(){}});return nodes.get(k)}
const events={};let later=[];
const ctx={console,window:null,document:{querySelector:node,documentElement:{dataset:{}},body:{classList:{toggle(){}}},hidden:false,addEventListener:(e,f)=>events[e]=f},localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)},navigator:{},location:{protocol:'file:'},setInterval(){},setTimeout:(f)=>{later.push(f);return later.length},clearTimeout(){},Date,Math,JSON,URL,Blob,crypto:require('crypto').webcrypto,FormData:class{constructor(f){}get(){return '1'}},matchMedia:()=>({matches:false}),scrollTo(){},addEventListener(){},globalThis:null};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);const ev=s=>vm.runInContext(s,ctx);Object.defineProperty(ctx,'top',{get(){return ctx},configurable:false}); for(const file of ["js/sfidat/lehte.js", "js/sfidat/mesatare.js", "js/sfidat/veshtire.js", "js/data.js", "js/storage.js", "js/gameLogic.js", "js/app.js"]){ev(fs.readFileSync(path.join(root,file),'utf8'))} function check(expr,msg){assert(ev(expr),msg)}
ev("data.settings.sound=false;data.profiles.push({id:'p1',name:'Armir',level:1,progress:{},last:null},{id:'p2',name:'Anila',level:2,progress:{},last:null});activeProfile='p1';view='profile';start('1-001')");
check("puzzle.grid.length===7&&puzzle.entries.length>=6");check("$('#board').innerHTML.match(/class=\"cell/g).length===49");
ev("showWord(puzzle.entries[0],true);for(let i=0;i<getEntry().a.length;i++)typeLetter(getEntry().a[i]==='X'?'Q':'X')");
check("attempt.mistakes===1&&feedback.kind==='wrong'&&Object.keys(attempt.drafts).length===0");later.splice(0).forEach(f=>f());check("feedback===null");
ev("showWord(puzzle.entries[0],true);let ee=getEntry();for(let i=0;i<ee.a.length;i++)typeLetter(norm(ee.a[i]))");
check("isSolved(ee)&&feedback.kind==='correct'");later.splice(0).forEach(f=>f());
ev("let e2=puzzle.entries.find(e=>!isSolved(e));showWord(e2,true);hint()");check("attempt.hintCount===1&&Object.keys(attempt.revealed).length===1");ev("let before=JSON.stringify(attempt.confirmed);back();activeProfile='p2';start('2-001');");check("Object.keys(attempt.confirmed).length===0");ev("back();activeProfile='p1';start('1-001')");check("JSON.stringify(attempt.confirmed)===before&&attempt.mistakes===1&&attempt.hintCount===1");
ev("let entries=puzzle.entries.slice();");
for(let i=0;i<ev('entries.length');i++){ev("let en"+i+"=entries["+i+"];if(!isSolved(en"+i+")){showWord(en"+i+",true);let z=cells(en"+i+");for(let j=0;j<z.length;j++)if(!attempt.confirmed[z[j]])typeLetter(en"+i+".a[j])}");later.splice(0).forEach(f=>f())}
check("attempt.finished&&attempt.complete&&countDone(profile(),1)===1");check("overlay.innerHTML.includes('Urime, ju e zgjidhët sfidën!')");
ev("closeDialog();start('1-001',{replay:true});");check("!attempt.finished&&attempt.complete&&attempt.best!==null&&Object.keys(attempt.confirmed).length===0");
ev("let saved=JSON.stringify(data.profiles);start('3-001',{isGuest:true});showWord(puzzle.entries[0],true);hint();persistAttempt()");check("JSON.stringify(data.profiles)===saved");
ev("back();activeProfile='p1';guest=false;view='matrix';progressLevel=1;render()");check("app.innerHTML.includes('tile done')&&(app.innerHTML.match(/class=\"tile /g)||[]).length===100");
console.log('PASS: render HTML, wrong/correct, hint, normalized letters, separate profiles, resume, completion, replay, guest isolation, progress matrix.');
