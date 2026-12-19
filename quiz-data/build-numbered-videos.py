from pathlib import Path
import json
root=Path(__file__).resolve().parent
f=root.parent/'dist/birthday-film-index.js'
index=json.loads(f.read_text().removeprefix('export const birthdayFilms=').rstrip().removesuffix(';'))
records=[]
for line in (root/'numbered-videos.txt').read_text().splitlines():
 y,full=line.split('|',1)
 name,english,*aliases=full.split('~')
 records.append(dict(studio='Disney-videofilm',year=int(y),title=name,english=english,source_title=english,aliases=[english,*aliases]))
(root/'numbered-videos.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
names={r['title'] for r in records}
f.write_text('export const birthdayFilms='+json.dumps([r for r in index if r['text'] not in names]+[{'text':r['title'],'aliases':r['aliases']} for r in records],ensure_ascii=False,separators=(',',':'))+';\n')
