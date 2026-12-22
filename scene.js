import * as T from 'three'
import {vista} from 'vista'
import {plaza} from 'plaza'
import {canteen} from 'canteen'
import {enhance,sites} from 'trails'
import {seasons} from 'groves'
import {tide} from 'current'
import {bedroom} from 'bedroom'
import {dormitory,dormViews} from 'dorm'
import {district,painting,artistViews} from 'atelier'
import {arena} from 'arena'
import {labs} from 'labs'
import {training} from 'training'
import {sports,views as sportViews} from 'sports'
import {workshop} from 'hackroom'
import {windowMat} from 'forum'
import {windowGlass} from 'market'
import {isolated,reseed} from 'studio'
import {quad} from 'quad'
import {readingRoom} from 'reading'
import {outpost,stars,disaster} from 'planets'
import {group} from 'kit'
import {section,pane,lamp} from 'stone'
export const settings={
 title:'Incursion of Ambitions · Aftershock',seed:2002,startNight:true,dormViews,artistViews,sportViews,
 night:{sky:0x252451,key:0xd5e8ff,power:1.827,upper:0xb9c9ff,lower:0xbf8ed4,ambient:1.031,fill:0x77c0ee,bounce:.58,rim:0xff86cb,edge:.71},
 sun:[-6.7,14,8.5],fill:[-6,9,7],rim:[8,5,-11],shadowRadius:24,shadowSize:2048,
 fog:[127,194],near:.428,minDistance:3,maxDistance:151,far:255,
 day:{sky:0x77a699,key:0xffecc9,power:2.795,upper:0xddf1ff,lower:0xf6bfac,ambient:1.21,fill:0xb8d5ff,bounce:.64,rim:0xffd291,edge:.55},
 labViews:[
 {name:'Labs Planet',scene:'labs',camera:[[0,60,104],[0,.06,0],10.705,1.698],portrait:[[0,73,84],[0,.06,.282],13.021,1.14]},
 {name:'AI Research Labs',scene:'labs',camera:[[-4.928,8.408,19.953],[0,2.155,1.587],27.876,1.49]},
 {name:'Robotics yard',scene:'labs',camera:[[-4.821,5.887,-2.31],[-11.661,1.33,-10.568],30.324,1.528]},
 {name:'Quantum Labs',scene:'labs',camera:[[2.782,5.321,-6.854],[0,1.068,-16.149],33.18,1.483]},
 {name:'Research gardens',scene:'labs',camera:[[3.028,10.516,20.438],[10.864,.526,12.731],33.928,1.479]},
 {name:'Neural Labs',scene:'labs',camera:[[4.182,5.499,-4.202],[12.629,1.157,-10.727],31.448,1.48]},
 {name:'Rover lab',scene:'training',room:true,camera:[[-10.78,22,27.03],[0,1.18,0],26.35,1.335]},
 {name:'Training console',scene:'training',room:true,camera:[[3.18,3.72,4.271],[0,1.393,-.875],32,1.34]}],
 arenaViews:[
 {name:'Arena Planet',scene:'arena',camera:[[0,62,104.882],[0,0,.882],10.26,1.74],portrait:[[0,65,86],[0,.13,.334],13.866,1.243]},
 {name:'Hackathon Hall',scene:'arena',camera:[[-17.73,8.026,8.41],[-12.04,1.265,-5.71],25.66,1.472]},
 {name:'Conference Center',scene:'arena',camera:[[-6.695,7.686,18.136],[0,1.527,.978],26.77,1.563]},
 {name:'Debate Forum',scene:'arena',camera:[[5.253,9.842,6.98],[12.657,1.276,-3.411],28.52,1.39]},
 {name:'Pitch Arena',scene:'arena',camera:[[2.67,4.243,-6.028],[0,1.062,-14.93],26.77,1.427]},
 {name:'Awards stage',scene:'arena',camera:[[3.16,4.676,19.981],[0,.97,12.868],30.32,1.421]},
 {name:'Build floor',scene:'workshop',room:true,camera:[[-9.66,21.94,27.042],[0,1.14,0],26.35,1.335]},
 {name:'Team 01',scene:'workshop',room:true,camera:[[2.14,3.76,4.229],[0,.883,-.573],31,1.246]}],
 foodViews:[
 {name:'Food Court Planet',scene:'plaza',camera:[[-56.7,47,56.5],[-.7,.21,.5],12.94,1.692],portrait:[[-50,54,50],[-1.4,.53,1.81],16.4,.89]},
 {name:'The lunch rush',scene:'plaza',camera:[[-11.83,9.6,14.52],[1.54,2.14,-5.19],25.6,1.39]},
 {name:'Corner café',scene:'plaza',camera:[[-4.31,7.82,16.67],[5.08,2.46,8.23],30.6,1.25]},
 {name:'By the water',scene:'plaza',camera:[[-.854,6.31,21.26],[-4.519,.912,12.386],29.8,1.48]},
 {name:'The conservatory',scene:'plaza',camera:[[-18.94,5.379,10.96],[-12.974,1.16,4.637],29.57,1.32]},
 {name:'Market lane',scene:'plaza',camera:[[4,8.5,4.45],[13.72,1.12,-.19],29.81,1.64]},
 {name:'Lunch counters',scene:'canteen',room:true,camera:[[-11,22,27],[0,1.2,0],26.23,1.32]},
 {name:'Ramen bar',scene:'canteen',room:true,camera:[[-3.13,3.274,3.216],[0,1.687,-2.587],37,1.31]}],
 views:[
 {name:'Library planet',camera:[[-56,46.2,56],[0,.04,0],14.88,1.69],portrait:[[-49,54,49],[-1.6,.74,.97],17.2,.83]},
 {name:'Library steps',camera:[[-12.43,8.514,16.83],[-1.65,1.59,-.122],22.5,1.49]},
 {name:'Clock tower',camera:[[.801,6.54,2.821],[6.55,2.64,-6.82],36,1.11]},
 {name:'Fountain court',camera:[[6.73,7.89,15.945],[-1.65,.38,6.4],26,1.3]},
 {name:'The stone bridge',camera:[[-12.45,5.68,18.8],[-1.65,.47,13.3],29,1.3]},
 {name:'Athletics',camera:[[-15,14,-5],[0,0,-14.4],28,1.56]},
 {name:'Reading room',room:true,camera:[[-16.89,22,24],[0,1.23,0],28.3,1.33]},
 {name:'Study table',room:true,camera:[[-4.38,6.55,3.167],[-.31,1,-2.612],31,1.34]}]
}
export function build(env){
 const layers={},animations={}
 const orbit={sky:0x080b21,key:0xffe0ab,power:3.37,upper:0xb7d5ff,lower:0x996587,ambient:1.05,fill:0x89bcff,bounce:.73,rim:0x92daff,edge:2.55}
 const dusk={sky:0x142842,key:0xb1d8ff,power:1.501,upper:0x96c2ed,lower:0x9b9bb0,ambient:1.097,fill:0x769aca,bounce:.468,rim:0x9db9f1,edge:.631}
 let current,twilight=1
 const factories={
   bedroom,dormitory:(c,root)=>{animations.dormitory=dormitory(c,root)},
   district:(c,root)=>{animations.district=district(c,root)},painting,
   sports:(c,root)=>{animations.sports=sports(c,root)},
   labs:(c,root)=>{animations.labs=labs(c,root)},
   training:(c,root)=>{animations.training=training(c,root)},
   arena:(c,root)=>{animations.arena=arena(c,root)},
   plaza:(c,root)=>{animations.plaza=plaza({c,root})},
   campus:(c,root)=>{animations.campus=quad({c,root})},
   room:readingRoom,canteen,workshop
 }
 const sky=group(env.root)
 stars(sky)
 let crash,opening
 function show(name){
   current=name
   env.world.userData.title=name==='title'
   document.body.classList.toggle('in-orbit',name==='impact')
   env.world.userData.park=!!sites[name]
   if(!layers[name])reseed(settings.seed)
   if(!layers[name]&&factories[name])layers[name]=section(env.root,(c,g)=>{factories[name](c,g);enhance(c,g,name)},name)
   else if(name==='title'&&!opening){
     layers.title=group(env.root)
     opening=isolated(9414,()=>vista(layers.title))
   }else if(name==='impact'&&!crash){
     layers.impact=group(env.root)
     crash=disaster(layers.impact,env.camera)
   }else if(!layers[name])layers[name]=section(env.root,c=>outpost(c,+name))
   for(const [key,g] of Object.entries(layers))g.visible=key===name
   sky.visible=!isNaN(+name)||name==='room'||name==='canteen'||name==='workshop'||name==='training'||name==='painting'||name==='bedroom'
 }

 return {show,opening(t){opening(t,env.camera);seasons(t,.91)},night:()=>current==='impact'?orbit:current==='dormitory'||current==='bedroom'?dusk:null,surface:name=>layers[name],update(t){env.world.userData.clock=t;layers[current]?.userData.breeze?.(t);tide(t,twilight);seasons(t,twilight);for(const name in animations)if(layers[name].visible)animations[name](t)},crash(...args){crash(...args)},lighting(k){env.world.userData.dusk=k;twilight=k;windowMat.emissiveIntensity=windowGlass.emissiveIntensity=pane.emissiveIntensity=k*.88;lamp.emissiveIntensity=.28+3.1*k}}
}
