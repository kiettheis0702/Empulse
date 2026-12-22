"""Mảnh nắng, 6 bars at 144 BPM. Output for the local Lemo sampler."""
import json
from pathlib import Path

events = []
def n(beat, inst, pitch, beats, vel, pan, gain=1.0, offset=0):
    events.append(dict(t=round(beat*5/12+offset,4),inst=inst,pitch=pitch,dur=round(beats*5/12,4),vel=vel,pan=pan,gain=gain))

# Modal ostinato, answered a fifth up after passing through the cloud bank.
for bar, (root, line) in enumerate([
    (38,[62,69,74,76,77,76,74,69]), (34,[65,70,77,79,81,79,77,70]),
    (36,[67,74,76,79,84,86,88,91]), (38,[69,74,81,79,77,76,74,69]),
    (31,[67,70,74,77,79,81,84,86]), (38,[62,69,74,76,77,81,86,88])
]):
    b=bar*4
    for j, note in enumerate(line):
        t=b+j*.5
        if 10.65<t<12 or 18.7<t<20 or t>21: continue
        n(t,'violins_spic',note,0.37,[.84,.58,.66,.75][j%4],-.4,.73)
        n(t,'dan_tranh',note-12,0.62,.72 if j%2==0 else .5,.42,.64,.011)
    for j in [0,.75,1.5,2,2.5,3.25,3.5]:
        t=b+j
        if 10.75<t<12 or 18.8<t<20 or t>20.4: continue
        n(t,'cellos_spic',root+(7 if j in [1.5,3.25] else 0),.45,.85 if j==0 else .72,.13,1.2)
    for j in ([0,1.5,2.75] if bar in [0,1,3] else [0,1] if bar==2 else [0,.75,1.5,2,2.5] if bar==4 else [0]):
        n(b+j,'bass_drum',None,1.9,.99 if j==0 else .74,0,1.19)
        n(b+j,'timpani',root+12,.85,.8,-.19,.85,.01)
    if bar in (0,1,3,4):
        for j in [0.5,1,1.75,2.5,3,3.75]:
            if 18.75<b+j<20:continue
            n(b+j,'frame_drum','large',.6,.8 if j in (1,3) else .45,.32,.82)
    if bar in (0,3,5):
        n(b,'crash',None,3.9,.66,-.25,.44)
for b,p,d in [(0,62,1.35),(1.5,65,.44),(2,69,1.4),(3.5,72,.45),(4,74,2.6),(7,72,.45),(7.5,70,.47),(8,67,2.25),(12,69,1.45),(13.5,72,.46),(14,74,1.28),(15.5,76,.45),(16,77,1.35),(17.5,79,.47),(18,81,.67),(20,86,2.7)]:
    n(b,'violins',p,d,.92,-.15,1.04)
    n(b,'horn',p-12,d,.83,.21,.95,.012)
for t,m in [(0,74),(0.5,81),(1,86),(10,81),(10.33,88),(10.66,91),(12,86),(20,74),(20.18,81),(20.36,86),(20.54,88),(20.72,93)]:
    n(t,'glockenspiel',m,1.5,.56,.06,.54)
for t in (0,4,8,12,16,20):
    n(t,'cellos',[38,34,36,38,31,38][int(t/4)],2.9 if t!=20 else 3.6,.79,.04,1.0)
for m in [57,62,65,69]:
    n(20,'horn',m,2.7,.83,-.21,.7)
Path(__file__).with_name("score.json").write_text(json.dumps(dict(dur=10.0,fade_out=.72,seed=673,room=dict(size=.36,mix=.21),events=events),ensure_ascii=False,indent=1),encoding="utf8")
