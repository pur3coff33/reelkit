# Moves the recognizer's word times onto the sound itself: a word that "starts" in silence starts where the sound does. Writes words.json (words-heard.json is left alone).
#   python apps/moto-mini-documentaries/lib/snap.py <film>     (voice.sh runs it before cut.ts)
import json,wave,array,sys
v='apps/moto-mini-documentaries/out/'+sys.argv[1]+'/voice/'; w=wave.open(v+'full-raw.wav'); r=w.getframerate(); a=array.array('h',w.readframes(w.getnframes())); n=r//100; a=a[::w.getnchannels()]
E=[max(abs(x) for x in a[i:i+n])/32768 for i in range(0,len(a)-n,n)]; Q=0.02
quiet=lambda k: all(e<Q for e in E[max(0,k-4):k+5])
runs=[];k=0
while k<len(E):
    if E[k]<Q:
        j=k
        while j<len(E) and E[j]<Q: j+=1
        if j-k>=12: runs.append((k/100,j/100))
        k=j
    else: k+=1
d=json.load(open(v+'words.json',encoding='utf8')); ws=[x for s in d['segments'] for x in s['words']]
for i,x in enumerate(ws):
    if i==0: continue
    p=ws[i-1]; lo=(p['s']+p['e'])/2; hi=(x['s']+x['e'])/2+0.15; best=[q for q in runs if q[1]>lo and q[0]<hi and q[1]<x['e']+0.5]
    if not best: continue
    q=max(best,key=lambda q:q[1]-q[0])
    if q[1]-q[0]<0.15: continue
    if abs(q[1]-x['s'])>0.12 or abs(q[0]-p['e'])>0.25: print(p['w'],p['e'],'->',q[0],'|',x['w'],x['s'],'->',q[1])
    p['e']=max(p['s']+.05,q[0]); x['s']=q[1]; x['e']=max(x['e'],q[1]+0.1)
json.dump(d,open(v+'words.json','w',encoding='utf8'),ensure_ascii=False)
