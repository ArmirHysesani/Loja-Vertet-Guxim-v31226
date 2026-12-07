import json,collections,re
from pathlib import Path
root=Path(__file__).resolve().parent.parent
data=[]
for level, name in enumerate(['lehte','mesatare','veshtire'],1):
 source=(root/'js'/'sfidat'/(name+'.js')).read_text()
 puzzles=json.loads(source.split('=',1)[1].strip().removesuffix(';'))
 assert all(p['level']==level for p in puzzles)
 assert [p['number'] for p in puzzles]==list(range(1,len(puzzles)+1))
 data.extend(puzzles)
assert len({p['id'] for p in data})==len(data)
assert len({tuple(p['grid']) for p in data})==len(data)
for p in data:
 g=p['grid'];assert len(g)==7 and all(len(r)==7 for r in g)
 expected=set();covered=set();starts=set();cross=collections.Counter()
 for r in range(7):
  for c in range(7):
   if g[r][c]=='#':continue
   for d,dr,dc in [('h',0,1),('v',1,0)]:
    if r-dr>=0 and c-dc>=0 and g[r-dr][c-dc]!='#':continue
    word='';rr,cc=r,c
    while rr<7 and cc<7 and g[rr][cc]!='#':word+=g[rr][cc];rr+=dr;cc+=dc
    if len(word)>1:expected.add((r,c,d,word));starts.add((r,c))
 actual={(e['r'],e['c'],e['d'],e['a']) for e in p['entries']}
 assert actual==expected,(p['id'],actual^expected)
 assert len(actual)==len(p['entries']) and len({e['a'] for e in p['entries']})==len(actual)
 nums={x:i+1 for i,x in enumerate(sorted(starts))}
 for e in p['entries']:
  assert e['n']==nums[e['r'],e['c']] and 3<=len(e['a'])<=7 and e['q'].strip()
  assert re.fullmatch('[A-ZËÇ]+',e['a'])
  for i in range(len(e['a'])):
   xy=e['r']+(i if e['d']=='v' else 0),e['c']+(i if e['d']=='h' else 0);covered.add(xy);cross[xy]+=1
 assert covered=={(r,c) for r in range(7) for c in range(7) if g[r][c]!='#'}
 seen={next(iter(covered))}
 while True:
  n=seen|{(r+dr,c+dc) for r,c in seen for dr,dc in [(0,1),(0,-1),(1,0),(-1,0)] if (r+dr,c+dc) in covered}
  if n==seen:break
  seen=n
 assert seen==covered and min(cross.values())>=1
 for e in p['entries']:
  assert any(cross[e['r']+(i if e['d']=='v' else 0), e['c']+(i if e['d']=='h' else 0)]==2 for i in range(len(e['a'])))
print('PASS: Të gjitha rrjetat, numrat, çdo fjalë, kryqëzimet, vazhdimësia dhe identitetet.')
for l in range(1,4):
 pp=[p for p in data if p['level']==l]
 allw=[e['a'] for p in pp for e in p['entries']]
 print(l,'sfida',len(pp),'pyetje',len(allw),'fjalë unike',len(set(allw)),'min-max pyetje',min(len(p['entries']) for p in pp),max(len(p['entries']) for p in pp),'min-max katrorë',min(sum(c!='#' for r in p['grid'] for c in r) for p in pp),max(sum(c!='#' for r in p['grid'] for c in r) for p in pp))
