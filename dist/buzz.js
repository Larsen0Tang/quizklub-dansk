import {parseBuzz} from './engine.js';
export const BUZZ_FILTERS=[{vendorId:0x054c,productId:0x0002},{vendorId:0x054c,productId:0x1000}];
export function isBuzzGamepad(pad){return !!pad&&pad.connected!==false&&pad.buttons?.length>=20&&(/buzz/i.test(pad.id)||(/054c/i.test(pad.id)&&/0002|1000/i.test(pad.id)));}
export function gamepadBits(pad){let bits=0;for(let i=0;i<20;i++){const b=pad.buttons[i];if(typeof b==='number'?b>.5:b?.pressed||b?.value>.5)bits|=1<<i;}return bits;}
export function eventsFromBits(bits,previous=0){return parseBuzz(new DataView(new Uint8Array([0,0,bits&255,(bits>>>8)&255,(bits>>>16)&15]).buffer),previous).events;}
export class BuzzConnection{
 constructor(onInput,onStatus,onDisconnect,env=globalThis){
  this.env=env;this.nav=env.navigator||{};this.devices=new Map();this.opening=new Map();this.pad=null;this.padBits=0;this.onInput=onInput;this.onStatus=onStatus;this.onDisconnect=onDisconnect;this.reports=0;this.supported=!!(env.isSecureContext&&this.nav.hid);this.running=true;
  this.handleHidConnect=e=>{if(this.matches(e.device)&&!this.devices.size)this.attach(e.device).catch(e=>this.onStatus(this.explain(e)));};
  this.handleHidDisconnect=e=>this.detach(e.device);
  this.handlePadDisconnect=e=>{if(this.pad?.index===e.gamepad.index){this.pad=null;this.padBits=0;if(!this.devices.size){this.onStatus('Buzz-sættet er frakoblet. Tilslut det igen.');this.onDisconnect();}}};
  if(this.supported){this.nav.hid.addEventListener('disconnect',this.handleHidDisconnect);this.nav.hid.addEventListener('connect',this.handleHidConnect);}
  env.addEventListener?.('gamepaddisconnected',this.handlePadDisconnect);
  const frame=()=>{if(!this.running)return;this.pollGamepads();this.frameId=env.requestAnimationFrame?.(frame);};this.frameId=env.requestAnimationFrame?.(frame);
 }
 matches(d){return BUZZ_FILTERS.some(f=>d.vendorId===f.vendorId&&d.productId===f.productId);}
 explain(e){if(e?.name==='NotAllowedError'||e?.name==='SecurityError')return 'Browseren gav ikke USB-adgang. Åbn spillets adresse i almindelig Chrome eller Edge, og godkend Buzz-sættet der.';if(e?.name==='NotFoundError')return 'Der blev ikke valgt en enhed. Sæt USB-stikket i, og vælg Buzz-controlleren.';return 'Kunne ikke åbne Buzz-sættet. Luk andre buzzerprogrammer, og prøv igen i Chrome eller Edge.';}
 async restore(){if(!this.supported)return;try{for(const d of await this.nav.hid.getDevices())if(this.matches(d)&&!this.devices.size)await this.attach(d);}catch(e){this.onStatus(this.explain(e));}}
 async connect(){if(this.connected)return true;if(!this.supported)throw new Error('Denne browser giver ikke USB-adgang. Åbn spillets adresse i almindelig Chrome eller Edge.');const selected=await this.nav.hid.requestDevice({filters:BUZZ_FILTERS});if(!selected.length)return false;await this.attach(selected[0]);return true;}
 async attach(device){
  if(this.devices.has(device))return;if(this.opening.has(device))return this.opening.get(device);if(this.devices.size||this.opening.size)throw new Error('Brug ét Buzz-sæt med op til fire håndcontrollere.');
  const opening=(async()=>{if(!device.opened)await device.open();
   // Accept the first valid press: change-only devices may send no initial all-zero report.
   const state={bits:this.pad?this.padBits:0,handler:null,invalidNotified:false};
   state.handler=e=>{if(e.reportId!==0||e.data.byteLength<5){if(!state.invalidNotified){state.invalidNotified=true;this.onStatus('Enheden sender et ukendt knapformat. Brug buzzertesten i Opsætning.');}return;}const parsed=parseBuzz(e.data,state.bits);state.bits=parsed.bits;this.reports++;if(parsed.events.length)this.emit(parsed.events,'hid');};
   device.addEventListener('inputreport',state.handler);this.devices.set(device,state);this.onStatus('USB-sættet er klar. Tryk på en rød buzzer for at tilmelde jer.');
  })();this.opening.set(device,opening);try{await opening;}finally{this.opening.delete(device);}
 }
 emit(events,transport){this.onInput(events.map(e=>({...e,source:'hardware',controller:`buzz:${e.player}`,transport})));}
 pollGamepads(){
  if(!this.nav.getGamepads)return;let pads;try{pads=Array.from(this.nav.getGamepads()||[]);}catch{return;}
  const pad=pads.find(p=>isBuzzGamepad(p)&&(this.pad===null||p.index===this.pad.index));if(!pad)return;
  const first=!this.pad,bits=gamepadBits(pad),events=eventsFromBits(bits,first?0:this.padBits);this.pad=pad;this.padBits=bits;
  // WebHID owns the device once opened, so a press is never delivered by both APIs.
  if(this.devices.size)return;if(first)this.onStatus('Buzz-sættet er fundet af browseren. Tryk rød for at tilmelde jer.');if(events.length){this.reports++;this.emit(events,'gamepad');}
 }
 detach(device){const state=this.devices.get(device);if(!state)return;device.removeEventListener('inputreport',state.handler);this.devices.delete(device);this.pad=null;this.padBits=0;this.onStatus('USB-sættet er frakoblet. Spillet er sat på pause.');this.onDisconnect();}
 get connected(){return this.devices.size>0||this.pad!==null;}
 get transport(){return this.devices.size?'USB / WebHID':this.pad?'Browser / Gamepad':'Ikke forbundet';}
 destroy(){this.running=false;this.env.cancelAnimationFrame?.(this.frameId);for(const [d,s] of this.devices)d.removeEventListener('inputreport',s.handler);this.nav.hid?.removeEventListener?.('disconnect',this.handleHidDisconnect);this.nav.hid?.removeEventListener?.('connect',this.handleHidConnect);this.env.removeEventListener?.('gamepaddisconnected',this.handlePadDisconnect);}
}
export const KEYS=[['1','q','w','e','r'],['2','a','s','d','f'],['3','z','x','c','v'],['4','7','8','9','0']];
