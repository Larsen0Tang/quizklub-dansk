// Number cards for the matcher tests. The game no longer deals these school-table questions,
// but signs, decimals and English number words must still be read correctly.
export function withNumberCards(pack){
 const at=new Map(pack.universes.number.map((e,i)=>[e.text,i])),base=pack.questions.find(q=>q.u==='number');
 const card=(i,list)=>({...base,i,f:'number-test',a:list.flatMap(n=>[at.get(String(n)),20])});
 const have=new Set(pack.questions.map(q=>q.i)),extra=[
  card('number_cubes',[1,8,27,64,125,216,343,512,729,1000]),
  card('number_3_table',Array.from({length:33},(_,i)=>(i+1)*3)),
  card('numword_pre_fi',[4,14,24,34,44,54,64,74,84,94]),
 ].filter(q=>!have.has(q.i));
 return {...pack,questions:[...pack.questions,...extra]};
}
