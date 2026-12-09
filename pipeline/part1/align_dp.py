import re, subprocess, sys, math
sys.path.insert(0,'pipeline/part1')
from clauses_a import CL
def syl(txt):
    txt=txt.replace('1971','उन्नीस सौ इकहत्तर').replace('3 ','तीन ')
    n=0
    for w in re.findall(r'[\u0900-\u097F]+',txt):
        # aksharas = independent vowels + consonants not followed by halant
        k=len(re.findall(r'[\u0904-\u0914]|[\u0915-\u0939\u0958-\u095F](?!\u094D)',w))
        if re.search(r'[\u0915-\u0939\u0958-\u095F]$',w) and k>1: k-=1   # schwa deletion
        n+=max(1,k)
    return n
r=subprocess.run(['ffmpeg','-hide_banner','-i','audio/S_1_1.mp3','-t','100','-af','silencedetect=noise=-30dB:d=0.10','-f','null','-'],capture_output=True,text=True).stderr
st=[float(v) for v in re.findall(r'silence_start: ([\d.]+)',r)]; en=[float(v) for v in re.findall(r'silence_end: ([\d.]+)',r)]
P=[(a,b) for a,b in zip(st,en)]
P0=[i for i,(a,b) in enumerate(P) if abs(b-30.87)<0.02][0]
P1=[i for i,(a,b) in enumerate(P) if abs(a-88.84)<0.03][0]
cand=list(range(P0,P1+1))      # first = start boundary, last = end boundary
S=[syl(c[1]) for c in CL]; n=len(CL); m=len(cand)
tot=sum(S); T=P[P1][0]-P[P0][1]; rate=T/tot
print('syllables',S,'total',tot,'rate s/syl',round(rate,3))
INF=1e18
dp=[[INF]*m for _ in range(n+1)]; bk=[[0]*m for _ in range(n+1)]
dp[0][0]=0
for i in range(1,n+1):
    for j in range(m):
        for k in range(j):
            if dp[i-1][k]>=INF: continue
            dur=P[cand[j]][0]-P[cand[k]][1]
            if dur<=0.05: continue
            # long pauses preferred at sentence ends (clause text ending with danda)
            end_danda=CL[i-1][1].rstrip().endswith('।')
            pd=P[cand[j]][1]-P[cand[j]][0]
            c=((dur-S[i-1]*rate)**2)/max(1,S[i-1])*10 - (pd*3 if end_danda else 0) + (0 if end_danda else -pd*0.5)
            if dp[i-1][k]+c<dp[i][j]: dp[i][j]=dp[i-1][k]+c; bk[i][j]=k
# end must be last candidate
j=m-1; path=[j]
for i in range(n,0,-1): j=bk[i][j]; path.append(j)
path=path[::-1]
for i in range(n):
    a=P[cand[path[i]]][1]; b=P[cand[path[i+1]]][0]
    print(CL[i][0],f'{a:6.2f}-{b:6.2f}', f'{(b-a)/S[i]:.3f}s/syl', CL[i][1][:34])
