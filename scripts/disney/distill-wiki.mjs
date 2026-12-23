// Boils downloaded Disney Wiki data (CC BY-SA) down to what the build needs: film casts, categories and
// a few visible traits found in the article text. Usage: node scripts/disney/distill-wiki.mjs <folder>
import fs from 'node:fs';
const dir = process.argv[2], J = f => JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8'));
const casts = J('casts.json'), info = J('info.json'), text = J('text.json');
const KEEP = /^(Males|Females|Royalty|Kings|Queens|Princes|Princesses|Emperors and empresses|Magic users|Witches|Wizards|Sorcerers|Villains|Deceased characters|Transformed characters|Shapeshifters|Dogs|Cats|Lions|Tigers|Leopards and cheetahs|Jaguars|Birds|Passeriformes|Vultures|Owls|Chickens|Ducks|Geese|Pigeons|Crows|Parrots|Flamingos|Ostriches|Pelicans|Horses|Pegasi|Mice|Rats|Fish|Sharks|Marine animals|Mermaids|Mermen|Crustaceans|Cephalopods|Octopus|Whales|Insects|Bugs|Ants|Butterflies|Caterpillars|Grasshoppers and crickets|Bees|Flies|Spiders|Robots|Toys|Dolls|Dinosaurs|Prehistoric animals|Bears|Pandas|Rabbits|Snakes|Lizards|Crocodiles|Alligators|Turtles|Reptiles|Monkeys|Gorillas|Apes|Elephants|Parents|Grandparents|Kids|Pre-teens|Infants|Toddlers|Teenagers|Twins and Triplets|Orphans|Siblings|Police officers|Sheriffs|Soldiers|Chefs|Pirates|Characters who are musicians|Swordsmen|Archers|Thieves|Scientists|Inventors|Spirits|Skeletons|Gods|Goddesses|Olympian Gods|Aliens|Monsters|Dragons|Fairies|Vehicles|Race Cars|Pigs|Frogs|Foxes|Wolves|Dancers|Pets|Servants|Hunters|Poachers|Spouses|Superheroes|Character groups|Character pairs|Character trios|Species|Deer|Farmers|Teachers|Doctors|Athletes|Cows|Sheep|Goats|Beavers|Squirrels|Hyenas|Trolls|Demons|Giants|Pilots|Captains|Lovers|Immortal|Heroes|Heroines|Protagonists|Main antagonists|Characters under spells|Characters who narrate the story|Legendary creatures|Objects|Characters introduced in remakes)$/;
const pages = {};
for (const t of new Set(Object.values(casts).flat())) {
  const w = (text[t] || '').slice(0, 60000), near = re => re.test(w);
  const f = [];
  for (const c of ['blue', 'green']) if (near(new RegExp(`\\b${c}(?:[- ](?:colored|green|blue|gr[ae]y|ish))?,? eyes\\b|\\beyes (?:are|is) (?:\\w+ )?${c}\\b|\\b(?:eye color|eyes)\\s*=\\s*[^\\n]*${c}`, 'i'))) f.push(c === 'blue' ? 'be' : 'ge');
  if (near(/\b(blonde?|golden|yellow) hair|\bblonde?\b/i)) f.push('bl');
  if (near(/\b(red|ginger|auburn|orange)(?:-?ish)? hair|\bred-?head/i)) f.push('rh');
  if (near(/\b(white|gr[ae]y|silver) hair|\bhair is (white|gr[ae]y)/i)) f.push('wh');
  if (near(/\b(glasses|spectacles|monocle)\b/i)) f.push('gl');
  if (near(/\b(beard|moustache|mustache|goatee)\b/i)) f.push('bd');
  pages[t] = { c: [...new Set((info[t].c || []).filter(x => KEEP.test(x)))], f, n: info[t].size, a: (info[t].f.films || '').length > 0 && /live-action|remake/i.test((info[t].intro || '').slice(0, 200)) ? 1 : 0 };
}
fs.writeFileSync(new URL('./wiki.json', import.meta.url), JSON.stringify({ casts, pages }));
console.log(Object.keys(pages).length, 'pages');
