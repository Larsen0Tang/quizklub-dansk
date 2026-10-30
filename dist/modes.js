import {filterQuestions} from './categories.js';
import {makePointless,pointlessQuestion,pointlessPlayer,pointlessTick,pointlessAdvance,pointlessDeck} from './pointless.js';
import {makeGame as oldMake,currentQuestion as oldQuestion,eligiblePlayers as oldEligible,submit as oldSubmit,advance as oldAdvance,ready as oldReady,pause as oldPause,resume as oldResume,tick as oldTick,buildDeck as oldDeck,questionActive as oldActive,resetQuestionTimer as oldReset,willFinish as oldFinish} from './engine.js';
import {makeHeroes,heroesQuestion,heroesInput,heroesReady,heroesAdvance,heroesTick,heroesDeck} from './heroes.js';
import {makeQuizmaster,quizmasterQuestion,quizmasterInput,quizmasterBuzz,quizmasterAdvance,quizmasterTick} from './quizmaster.js';
import {modePause,modeResume} from './mode-common.js';
export const isNewMode=s=>['heroes','quizmaster','pointless','tour'].includes(typeof s==='string'?s:s?.game);
export function makeGame(options){return options.game==='tour'?makeTour(options):options.game==='pointless'?makePointless(options):options.game==='heroes'?makeHeroes(options):options.game==='quizmaster'?makeQuizmaster(options):oldMake(options);}
export function currentQuestion(s){return s.game==='tour'?tourQuestion(s):s.game==='pointless'?pointlessQuestion(s):s.game==='heroes'?heroesQuestion(s):s.game==='quizmaster'?quizmasterQuestion(s):oldQuestion(s);}
export function eligiblePlayers(s){return s.game==='tour'?tourEligible(s):s.game==='pointless'?(s.phase==='pointless-write'?[pointlessPlayer(s)]:[]):isNewMode(s)?s.game==='quizmaster'&&['objection','accuse'].includes(s.phase)?s.objections:s.players.map((_,i)=>i):oldEligible(s);}
export function submit(s,p,a,now){return s.game==='tour'?tourInput(s,p,a,now):s.game==='pointless'?false:s.game==='heroes'?heroesInput(s,p,a,now):s.game==='quizmaster'?quizmasterInput(s,p,a,now):oldSubmit(s,p,a,now);}
export function ready(s,p,now){return s.game==='tour'?tourReady(s,p,now):s.game==='pointless'?false:s.game==='heroes'?heroesReady(s,p,now):s.game==='quizmaster'?quizmasterBuzz(s,p,now):oldReady(s,p,now);}
export function advance(s,now){return s.game==='tour'?tourAdvance(s,now):s.game==='pointless'?pointlessAdvance(s):s.game==='heroes'?heroesAdvance(s,now):s.game==='quizmaster'?quizmasterAdvance(s,now):oldAdvance(s,now);}
export function tick(s,now){return s.game==='tour'?tourTick(s,now):s.game==='pointless'?pointlessTick(s,now):s.game==='heroes'?heroesTick(s,now):s.game==='quizmaster'?quizmasterTick(s,now):oldTick(s,now);}
export function newModeInputs(s,events,now){
 const phase=s.phase;let changed=tick(s,now);if(s.phase!==phase)return changed;
 for(const event of events){
  if(s.phase!==phase){
   if(s.game==='quizmaster'&&['answer','audit'].includes(phase)&&['answer','audit'].includes(s.phase)){
    // A completed answer packet can still contain timely protests from other handsets.
    if(event.type!=='buzz')continue;
   }else break;
  }
  if(event.type==='buzz')changed=ready(s,event.player,now)||changed;
  else if(events.filter(e=>e.player===event.player&&e.type==='answer').length===1)changed=submit(s,event.player,event.choice,now)||changed;
 }
 return changed;
}
export function pause(s,now){return isNewMode(s)?modePause(s,now,tick):oldPause(s,now);}
export function resume(s,now){return isNewMode(s)?modeResume(s,now):oldResume(s,now);}
export function questionActive(s){return s.game==='tour'?['tour-answer','tour-secret','tour-observe','tour-cover'].includes(s.phase):s.game==='pointless'?['pointless-write','pointless-reveal'].includes(s.phase):s.game==='quizmaster'?['answer','audit','objection','accuse','ruling','reveal'].includes(s.phase):s.game==='heroes'?['combat','observe'].includes(s.phase):oldActive(s);}
export function resetQuestionTimer(s,now){if(isNewMode(s)){s.questionRemaining=(s.questionSeconds||0)*1000;s.questionDeadline=now+s.questionRemaining;}else oldReset(s,now);}
export function willFinish(s){return isNewMode(s)?s.phase==='finished':oldFinish(s);}
export function buildDeck(bank,settings,rng){bank=filterQuestions(bank,settings.disabledCategories);if(settings.game==='tour')return tourDeck(bank,settings,rng);if(settings.game==='pointless')return pointlessDeck(bank,settings,rng);if(settings.game==='heroes')return heroesDeck(bank,rng);if(settings.game==='quizmaster')return oldDeck(bank,{game:'potato',rounds:settings.quizmasterRounds||10},rng).slice(0,settings.quizmasterRounds||10);return oldDeck(bank,settings,rng);}
export function newModeSnapshot(s,now){const copy=JSON.parse(JSON.stringify(s));if(!copy.paused)pause(copy,now);return copy;}
import {makeTour,tourQuestion,tourEligible,tourInput,tourReady,tourAdvance,tourTick,tourDeck} from './tour.js';
