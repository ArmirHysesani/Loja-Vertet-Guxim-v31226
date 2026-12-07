'use strict';
const KEY='hello-ai-fjalekryq-v1';
function read(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&Array.isArray(x.profiles))return x}catch{}return {profiles:[],settings:{dark:false,large:false,sound:true}}}
let data=read();data.settings={dark:false,large:false,sound:true,...data.settings};
let storageFailed=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{if(!storageFailed){storageFailed=true;toast('Ruajtja në pajisje nuk është e disponueshme.')}}}
function persistAttempt(){if(!attempt||!puzzle||!attemptOwner)return;attempt.selected=selection;attempt.cursor=cursor;const p=data.profiles.find(p=>p.id===attemptOwner);if(p){p.progress[puzzle.id]=attempt;p.last=puzzle.id;save()}}
