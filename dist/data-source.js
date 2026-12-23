/** Use the same raw question packs online and in the standalone HTML export. */
export async function readQuizData(file, {
 documentRef=globalThis.document, fetchData=globalThis.fetch,
 errorMessage='Kunne ikke hente spørgsmålspakken.'
}={}){
 const embedded=documentRef?.getElementById('quiz-data-'+file);
 if(embedded)return JSON.parse(embedded.textContent);
 const refresh=/^(?:manifest|pointless-sand|birthday-pointless|dreamworks-pointless|(?:disney|dreamworks|story)-characters)\.json$/.test(file);
 const response=await fetchData('data/'+file,refresh?{cache:'no-cache'}:undefined);
 if(!response.ok)throw new Error(errorMessage);
 return response.json();
}

/** Compact Pointless cards use answers, while choice and personal cards use options. */
export function isRarityCard(question){
 return question.kind==='rarity'||(Array.isArray(question.answers)&&!Array.isArray(question.options));
}

export function libraryQuestionText(question){
 const alternatives=question.options||(question.answers||[]).flatMap(answer=>[
  answer.text,...(answer.aliases||[]),...(answer.aliases_da||[]),...(answer.aliases_en||[])
 ]);
 return [question.question,...alternatives].join(' ').toLocaleLowerCase('da');
}
