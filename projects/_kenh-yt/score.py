"""Nhạc nền tự tổng hợp, đi theo `mood` của từng cảnh. Không dùng mẫu nhạc của ai."""
from __future__ import annotations
import wave
from pathlib import Path
import numpy as np

SR = 48000
ROOTS = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
ROOTS |= {"Db": 1, "Eb": 3, "Gb": 6, "Ab": 8, "Bb": 10}
MINOR, MAJOR, LYDIAN, DORIAN = [0,2,3,5,7,8,10], [0,2,4,5,7,9,11], [0,2,4,6,7,9,11], [0,2,3,5,7,9,10]
# scale, hợp âm (bậc), mật độ arpeggio, trống, độ lớn, quãng
MOODS = {
    "calm":    (MAJOR,  [0,4,5,3], 2, 0.0, .80, 0),
    "wonder":  (LYDIAN, [0,1,4,0], 4, 0.0, .90, 12),
    "curious": (DORIAN, [0,3,0,4], 4, .35, .85, 0),
    "funny":   (MAJOR,  [0,3,4,0], 4, .55, .85, 12),
    "tension": (MINOR,  [0,5,0,6], 2, .30, .95, -12),
    "action":  (MINOR,  [0,5,2,6], 8, 1.0, 1.0, 0),
    "sad":     (MINOR,  [0,5,3,4], 1, 0.0, .75, 0),
    "triumph": (MAJOR,  [0,4,5,3], 8, .80, 1.0, 12),
}

def _note(f, dur, kind, rng):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "pad":
        s = sum(np.sin(2*np.pi*f*d*k*t + rng.random()*6.28) / k**1.7 for k in (1,2,3,4) for d in (.997,1.0,1.003)) / 3
        a = min(1.1, dur*.35); env = np.clip(t/a, 0, 1) * np.clip((dur-t)/a, 0, 1)
        return s * env * .5
    if kind == "pluck":
        s = sum(np.sin(2*np.pi*f*k*t) * np.exp(-t*(3.2+1.9*k)) / k**1.15 for k in (1,2,3,5))
        return s * np.clip(t/.004, 0, 1) * np.clip((dur-t)/.03, 0, 1)
    if kind == "bell":
        return sum(np.sin(2*np.pi*f*r*t) * np.exp(-t*d) * a for r,d,a in ((1,2.2,1),(2.76,4,.35),(5.4,7,.12))) * np.clip((dur-t)/.05, 0, 1)
    s = np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t)
    return s * np.clip(t/.02, 0, 1) * np.exp(-t*1.1) * np.clip((dur-t)/.06, 0, 1)

def compose(timeline, moods, out: Path, key="D", bpm=92, lead="pluck", seed=1):
    """timeline = [(start, duration)], moods = tên mood từng cảnh."""
    rng = np.random.default_rng(seed); total = timeline[-1][0] + timeline[-1][1]
    L = np.zeros(int((total+4)*SR)); R = np.zeros_like(L); cache = {}
    root = 50 + (ROOTS[key]-2) % 12; beat = 60/bpm; bar = 4*beat
    def add(midi, at, dur, kind, vol, pan=0.0):
        k = (midi, round(dur,3), kind)
        if k not in cache: cache[k] = _note(440*2**((midi-69)/12), dur, kind, rng)
        s = cache[k]; i = int(at*SR); j = min(len(L), i+len(s))
        if i < j:
            L[i:j] += s[:j-i]*vol*(1-max(0,pan)); R[i:j] += s[:j-i]*vol*(1+min(0,pan))
    n = int(SR*.18); t = np.arange(n)/SR
    kick = np.sin(2*np.pi*(46*t + 34*(1-np.exp(-t*34))/34*3)) * np.exp(-t*17)
    hat = rng.standard_normal(int(SR*.05)); hat = np.diff(hat, prepend=0) * np.exp(-np.arange(len(hat))/SR*95)
    nb = int(total/bar)+1
    for b in range(nb):
        at = b*bar; idx = next((i for i,(s,d) in enumerate(timeline) if at < s+d), len(timeline)-1)
        scale, prog, dens, drum, vol, octv = MOODS.get(moods[idx], MOODS["calm"])
        deg = prog[b % 4]; pitch = lambda k: root + scale[(deg+k) % 7] + 12*((deg+k)//7)
        for k,p in ((0,-.4),(2,.4),(4,0)): add(pitch(k), at, bar*1.12, "pad", .16*vol, p)
        add(pitch(0)-12, at, bar*.9, "bass", .24*vol)
        if drum > .3: add(pitch(4)-12, at+2.5*beat, beat*1.3, "bass", .15*vol)
        for q in range(dens*2 if dens < 8 else 16):
            step = bar/(dens*2 if dens < 8 else 16)
            if rng.random() < (.86 if q % 4 == 0 else .6):
                k = [0,2,4,7,9,7,4,2][q % 8] if rng.random() < .8 else int(rng.integers(0,10))
                add(pitch(k)+octv+12*(octv<=0), at+q*step, min(1.6, step*3), lead, (.085 if q%4 else .11)*vol, .55*np.sin(q*1.7+b))
        if drum:
            for q in range(4):
                i = int((at+q*beat)*SR)
                if q % 2 == 0 or drum > .9:
                    j = min(len(L), i+len(kick)); L[i:j] += kick[:j-i]*.30*drum; R[i:j] += kick[:j-i]*.30*drum
                i = int((at+(q+.5)*beat)*SR); j = min(len(L), i+len(hat))
                if i < j: L[i:j] += hat[:j-i]*.022*drum; R[i:j] += hat[:j-i]*.030*drum
    irn = int(SR*1.9); e = np.exp(-np.arange(irn)/SR*3.4)
    def wet(x, s):
        ir = np.random.default_rng(s).standard_normal(irn)*e; ir /= np.sqrt((ir**2).sum()); m = len(x)+irn
        nf = 1 << (m-1).bit_length(); return np.fft.irfft(np.fft.rfft(x, nf)*np.fft.rfft(ir, nf), nf)[:len(x)]
    L, R = L*.8 + wet(L,1)*.26, R*.8 + wet(R,2)*.26
    m = int(total*SR); st = np.stack([L[:m], R[:m]], 1); f = int(2.2*SR)
    st[:int(.3*SR)] *= np.linspace(0,1,int(.3*SR))[:,None]; st[-f:] *= np.linspace(1,0,f)[:,None]
    st = np.tanh(st/np.percentile(np.abs(st), 99.7)*.8)*.82
    out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype("<i2").tobytes())
    return out
