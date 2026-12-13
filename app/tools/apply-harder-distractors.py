# Apply rewritten (harder, plausible) distractors through the existing overlay: option-balance.json holds the new
# options (correct option keeps its text and position), wgu-option-aliases.json maps every former wording -> new wording.
import json,sys
D='content/courses/d669/'
new=json.load(open(sys.argv[1]))
course={q['id']:q for q in json.load(open(D+'course.json'))['questionBank']}
obf=json.load(open(D+'option-balance.json')); ob=obf['questions']
alf=json.load(open(D+'wgu-option-aliases.json')); al=alf['aliases']
for qid,opts in new.items():
    raw=course[qid]; cur=ob.get(qid,raw['options']); at=raw['options'].index(raw['answer'])
    assert len(opts)==len(cur),qid
    assert opts[at]==cur[at],(qid,'answer text must stay',opts[at],cur[at])
    assert len(set(opts))==len(opts),qid
    m=al.setdefault(qid,{})
    for k in range(len(opts)):
        for old in {raw['options'][k],cur[k]}:
            if old!=opts[k] and old not in opts: m[old]=opts[k]
    for old,now in list(m.items()):
        if now not in opts:   # an earlier alias pointed at a wording that is now replaced
            k=cur.index(now); m[old]=opts[k]
    if not m: del al[qid]
    ob[qid]=opts
json.dump(obf,open(D+'option-balance.json','w'),indent=1,ensure_ascii=False)
json.dump(alf,open(D+'wgu-option-aliases.json','w'),indent=1,ensure_ascii=False)
print('rewrote',len(new))
