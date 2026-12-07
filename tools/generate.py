import random,json,collections,time,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
random.seed(4721)
words=collections.defaultdict(dict)
for line in (ROOT/'tools'/'words.txt').read_text().splitlines():
 l,w,c=line.split('|',2); words[int(l)][w]=c
N=7
def coords(r,c,d,n):return [(r+(i if d else 0),c+(0 if d else i)) for i in range(n)]
def okpos(r,c):return 0<=r<7 and 0<=c<7
def candidates(grid, used, index):
 # occupied cells grid maps cell-> (letter, dirs bitmask)
 out={}
 for (r,c),(l,mask) in grid.items():
  for d in range(2):
   bit=1<<d
   if mask&bit:continue
   for w,i in index[l]:
    if w in used:continue
    rr=r-i*d;cc=c-i*(1-d);key=(w,rr,cc,d)
    if key in out:continue
    n=len(w);er=rr+(n-1)*d;ec=cc+(n-1)*(1-d)
    if not okpos(rr,cc) or not okpos(er,ec):continue
    if (rr-d,cc-(1-d)) in grid or (er+d,ec+(1-d)) in grid:continue
    cross=0;valid=True
    for j,p in enumerate(coords(rr,cc,d,n)):
     a,b=p
     if p in grid:
      ch,m=grid[p]
      if ch!=w[j] or m&bit:valid=False;break
      cross+=1
     elif (a-(1-d),b-d) in grid or (a+(1-d),b+d) in grid:
      valid=False;break
    if valid and cross<n:out[key]=cross
 return out
def place(grid,w,r,c,d):
 for i,p in enumerate(coords(r,c,d,len(w))):
  grid[p]=(w[i],grid.get(p,('',0))[1]|(1<<d))
def one(level, freq, index, pool, tiers):
 grid={}; entries=[];used=set()
 # start words random weighted frequency, preferential higher tier
 start=random.sample(pool,min(30,len(pool)))
 w=max(start,key=lambda w:random.random()*5+tiers[w]*.65-freq[w]*.28+len(w)*.13)
 d=random.randrange(2);n=len(w)
 r=random.randint(1,5) if not d else random.randint(0,7-n)
 c=random.randint(0,7-n) if not d else random.randint(1,5)
 place(grid,w,r,c,d);entries.append((w,r,c,d));used.add(w)
 while True:
  cand=candidates(grid,used,index)
  if not cand:break
  def score(t):
   w,r,c,d=t;cross=cand[t]
   # favor intersection, density and rare words
   return cross*2.9+len(w)*.43+tiers[w]*.55-freq[w]*.32+random.random()*3.2
  t=max(cand,key=score)
  w,r,c,d=t;place(grid,w,r,c,d);entries.append(t);used.add(w)
 return grid,entries
def serialize(level,num,grid,entries,clues):
 starts=sorted({(r,c) for _,r,c,d in entries})
 nums={p:i+1 for i,p in enumerate(starts)}
 rows=[''.join(grid.get((r,c),('#',0))[0] for c in range(7)) for r in range(7)]
 return {'id':f'{level}-{num:03d}','level':level,'number':num,'grid':rows,'entries':sorted([{'n':nums[(r,c)],'r':r,'c':c,'d':'v' if d else 'h','a':w,'q':clues[w]} for w,r,c,d in entries],key=lambda e:(e['n'],e['d']))}
results=[];allgrids=set()
for level in range(1,4):
 clues={};tiers={}
 for lv in range(1,level+1):
  for w,c in words[lv].items():
   clues[w]=c;tiers[w]=lv
 # Hard / medium use only same tier primarily, plus select next easier via quota if needed
 # Use mostly same-tier terms at each level. Lower tier fillers excluded to clearly separate difficulty.
 pool=[w for w in clues if tiers[w]==level]
 index=collections.defaultdict(list)
 for w in pool:
  for i,l in enumerate(w):index[l].append((w,i))
 freq=collections.Counter()
 for num in range(1,101):
  best=None;score=-1e9
  for trial in range(35):
   grid,entries=one(level,freq,index,pool,tiers)
   if len(entries)<6:continue
   signature=tuple(''.join(grid.get((r,c),('#',0))[0] for c in range(7)) for r in range(7))
   if signature in allgrids:continue
   repeat=sum(freq[w] for w,r,c,d in entries)/len(entries)
   cross=sum(m==3 for l,m in grid.values())
   quality=len(grid)*1.45+len(entries)*1.8+cross*2.5-repeat*2.2
   if quality>score:score=quality;best=(grid,entries,signature)
  if not best:raise RuntimeError((level,num))
  grid,entries,sig=best;allgrids.add(sig)
  results.append(serialize(level,num,grid,entries,clues))
  freq.update(w for w,r,c,d in entries)
  if num%20==0:print(level,num,'cells',len(grid),'words',len(entries),'maxrepeat',max(freq.values()),flush=True)
 print('LEVEL',level,'unique',len(freq),'max',max(freq.values()),flush=True)
# Candidate output is kept separate from the published challenges.
out=ROOT/'tools'/'candidates.json'
out.write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(out)
