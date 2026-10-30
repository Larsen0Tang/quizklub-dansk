import {parseBuzz} from './engine.js';
export class BuzzConnection{
 constructor(onInput,onStatus,onDisconnect){this.devices=new Map();this.onInput=onInput;this.onStatus=onStatus;this.onDisconnect=onDisconnect;this.supported=!!(globalThis.isSecureContext&&navigator.hid);if(this.supported){navigator.hid.addEventListener('disconnect',e=>this.detach(e.device));navigator.hid.addEventListener('connect',e=>{if(this.matches(e.device)&&this.devices.size===0)this.attach(e.device).catch(e=>this.onStatus(e.message));});}}
 matches(d){return d.vendorId===0x054c&&[0x0002,0x1000].includes(d.productId);}
 async restore(){if(!this.supported)return;try{for(const d of await navigator.hid.getDevices())if(this.matches(d)&&!this.devices.size)await this.attach(d);}catch(e){this.onStatus('Buzzerne kunne ikke genforbindes. Tryk Tilslut.');}}
 async connect(){if(!this.supported)throw new Error('Åbn spillet i Chrome eller Edge på en computer for at bruge USB-buzzere.');const selected=await navigator.hid.requestDevice({filters:[{vendorId:0x054c,productId:0x0002},{vendorId:0x054c,productId:0x1000}]});if(!selected.length)return false;await this.attach(selected[0]);return true;}
 async attach(device){if(this.devices.has(device))return;if(this.devices.size)throw new Error('Ét sæt med fire buzzere er understøttet. Brug det tilsluttede sæt.');if(!device.opened)await device.open();const state={bits:0,armed:false,handler:null};state.handler=e=>{if(e.reportId!==0||e.data.byteLength<5)return;const parsed=parseBuzz(e.data,state.bits);state.bits=parsed.bits;if(!state.armed){if(parsed.bits===0)state.armed=true;return;}if(parsed.events.length)this.onInput(parsed.events);};device.addEventListener('inputreport',state.handler);this.devices.set(device,state);this.onStatus('Fire buzzere tilsluttet · slip alle knapper før brug');}
 detach(device){const state=this.devices.get(device);if(!state)return;device.removeEventListener('inputreport',state.handler);this.devices.delete(device);this.onStatus('Buzzersættet er frakoblet');this.onDisconnect();}
 get connected(){return this.devices.size>0;}
}
export const KEYS=[['1','q','w','e','r'],['2','a','s','d','f'],['3','z','x','c','v'],['4','7','8','9','0']];
