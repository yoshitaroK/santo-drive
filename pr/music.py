#!/usr/bin/env python3
"""PRビデオの音楽。すべて計算で作る（録音した素材は使わない）。
使い方: music.py 出力フォルダ        → music.wav と、検査の図 music.png を作り、検査の結果を表示する
        music.py --check ファイル.wav → 検査だけ
時間の決まり: 1拍 = 14コマ(30コマ/秒) = 22400サンプル。16小節 + 余韻 = 31.5秒
和音: ニ長調 G A F#m Bm | G A F#m-B Em-A → 新潟風 Gm C（ふわっと広がる）→ ヘ長調に上がって Bb C Am Dm | Gm-C | F
途切れて聞こえないための決まり: 和音・低音・持続音は次の音に必ず重ねる／拍ごとに全体の音量を下げる処理はしない／最初の瞬間から音がある"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SR = 48000; BT = 22400; E8 = BT//2; BAR = 4*BT; N = SR*63//2
rng = np.random.default_rng(20)
NOTE = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def m(s):                                                    # 'F#5' → 音の高さの番号
    k = NOTE[s[0]]; i = 1
    while s[i] in '#b': k += 1 if s[i] == '#' else -1; i += 1
    return k+12*(int(s[i:])+1)
hz = lambda k: 440*2**((k-69)/12)
def filt(y, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), y, axis=0)
def env(n, a, d, s, hold, r):                                # 立ち上がり a・減り d・持続 s・離すまで hold・消え r（秒）
    t = np.arange(n)/SR; e = np.minimum(1, t/a)**.7 if a > 0 else np.ones(n)
    e = e*(s+(1-s)*np.exp(-np.maximum(0, t-a)/d)); k = t > hold
    e[k] *= np.exp(-(t[k]-hold)/r*4.6); return e
def saw(f, n, ph=0.):                                        # 折り返し雑音の少ないのこぎり波。f は数か配列
    dt = np.broadcast_to(np.asarray(f, float)/SR, n); p = (ph+np.cumsum(dt)) % 1; y = 2*p-1
    a = p < dt; q = p[a]/dt[a]; y[a] -= 2*q-q*q-1; b = p > 1-dt; q = (p[b]-1)/dt[b]; y[b] -= q*q+2*q+1; return y
class Bus:
    def __init__(s): s.x = np.zeros((N, 2))
    def add(s, y, at, g=1., pan=0.):
        at = int(at); n = min(len(y), N-at)
        if n <= 0: return
        if y.ndim == 1: y = np.stack([y*np.cos((pan+1)*np.pi/4), y*np.sin((pan+1)*np.pi/4)], 1)*1.2
        s.x[at:at+n] += y[:n]*g

# ---------- 曲 ----------
# (小節, 拍, 長さ拍, 低音, 和音)
CH = [(0,0,4,'G1',['D4','F#4','A4','B4','D5']), (1,0,4,'A1',['C#4','E4','F#4','B4','E5']), (2,0,4,'F#1',['C#4','E4','A4','B4','E5']), (3,0,4,'B1',['D4','F#4','A4','C#5','F#5']),
      (4,0,4,'G1',['D4','F#4','A4','B4','F#5']), (5,0,4,'A1',['C#4','E4','F#4','B4','E5']), (6,0,2,'F#1',['C#4','E4','A4','C#5','E5']), (6,2,2,'B1',['D#4','F#4','A4','C#5','F#5']), (7,0,2,'E1',['D4','F#4','G4','B4','F#5']), (7,2,2,'A1',['C#4','F#4','G4','B4','E5']),
      (8,0,4,'G1',['D4','F4','A4','Bb4','D5']), (9,0,4,'C2',['D4','F4','G4','Bb4','D5']),
      (10,0,4,'Bb1',['D4','F4','A4','C5','F5']), (11,0,4,'C2',['D4','E4','G4','A4','E5']), (12,0,4,'A1',['C4','E4','G4','A4','E5']), (13,0,4,'D2',['C4','F4','A4','C5','E5']),
      (14,0,2,'G1',['D4','F4','A4','Bb4','F5']), (14,2,2,'C2',['D4','E4','A4','Bb4','E5']), (15,0,4,'F1',['C4','D4','G4','A4','C5'])]
# 旋律：(小節, 八分の位置, 長さ, 音)。「3・3・2」のはずむ形が合い言葉
MEL = [(2,0,3,'E5'),(2,3,3,'C#5'),(2,6,2,'E5'),(3,0,5,'F#5'),(3,5,1,'E5'),(3,6,1,'D5'),(3,7,1,'E5'),
       (4,0,3,'F#5'),(4,3,3,'A5'),(4,6,2,'B5'),(5,0,4,'A5'),(5,4,2,'E5'),(5,6,2,'F#5'),(6,0,3,'A5'),(6,3,3,'B5'),(6,6,2,'C#6'),(7,0,3,'B5'),(7,3,3,'A5'),(7,6,1,'F#5'),(7,7,1,'A5'),
       (8,0,6,'D6'),(8,6,1,'C6'),(8,7,1,'Bb5'),(9,0,4,'A5'),(9,4,2,'C6'),(9,6,2,'D6'),
       (10,0,3,'A5'),(10,3,3,'C6'),(10,6,2,'D6'),(11,0,4,'C6'),(11,4,2,'G5'),(11,6,2,'A5'),(12,0,3,'C6'),(12,3,3,'D6'),(12,6,2,'E6'),(13,0,3,'D6'),(13,3,3,'C6'),(13,6,1,'A5'),(13,7,1,'C6'),
       (14,0,3,'D6'),(14,3,3,'C6'),(14,6,1,'D6'),(14,7,1,'E6'),(15,0,8,'F6')]

def pad(notes, n, hold, bright, a=.16, r=1.1):
    y = np.zeros((n, 2))
    for k in notes:
        for c, p in zip((-15,-9,-4,1,6,11,16), (-.9,.6,-.35,.05,.4,-.6,.9)):
            s = saw(hz(k+c/100), n, rng.random())*(1+.0*c); y[:, 0] += s*np.cos((p+1)*np.pi/4); y[:, 1] += s*np.sin((p+1)*np.pi/4)
    y = filt(filt(y, bright), 140, 'high', 1); return y*env(n, a, 9, .92, hold, r)[:, None]*.022
def epiano(k, n, hold, v):
    t = np.arange(n)/SR; f = hz(k); w = 2*np.pi*f*t; b = 1.6*v*np.exp(-t/.5)+.35
    y = np.sin(w+b*np.sin(w*1.001))*np.exp(-t/2.6)+.30*v*np.sin(w+.9*np.exp(-t/.09)*np.sin(14*w))*np.exp(-t/1.1)
    return y*env(n, .003, 9, 1, hold, .7)*v*.12
def bass(k, n, hold, glide=None, r=.09):
    f = np.full(n, hz(k)); t = np.arange(n)/SR
    if glide is not None: f = hz(k)*2**((glide-k)/12*np.exp(-t/.022))
    y = .55*saw(f, n)+.35*saw(f*1.004, n, .3)+.8*np.sin(2*np.pi*np.cumsum(f)/SR)
    y = np.tanh(filt(y, 760, 'low', 3)*1.6)*.70+.26*np.tanh(filt(saw(f*2, n, .2), [140, 1100], 'band', 1)*1.7)
    return y*env(n, .008, .5, .86, hold, r)*.30
def pluck(k, n, v, soft=0.):                                 # はじいた弦（箏・ギターの中間）
    f = hz(k); t = np.arange(n)/SR; y = np.zeros(n)
    for h in range(1, 13):
        if f*h > 15000: break
        y += np.sin(2*np.pi*f*h*np.sqrt(1+.00012*h*h)*t+h)*abs(np.sin(np.pi*h*.21))/h**(.75+soft)*np.exp(-t*(1.5+h*(1.1+soft*2)))
    return y*np.minimum(1, t/.0015)*v*.17
def bell(k, n, v):
    t = np.arange(n)/SR; w = 2*np.pi*hz(k)*t; return np.sin(w+1.1*np.exp(-t/.35)*np.sin(3.5*w))*np.exp(-t/1.0)*np.minimum(1, t/.002)*v*.10
def lead(seq, bus, g, octv=0):                               # 歌う音：音の間をなめらかにつなぐ（途中で切らない）
    st = [int(b*BAR+e*E8) for b, e, _, _ in seq]; a0 = st[0]; en = int(seq[-1][0]*BAR+(seq[-1][1]+seq[-1][2])*E8); n = min(N, en+SR)-a0
    k = np.zeros(n); amp = np.zeros(n); br = np.zeros(n); vib = np.zeros(n); kk = [m(s[3])+octv for s in seq]
    for i, s in enumerate(seq):
        a = st[i]-a0; b = st[i+1]-a0 if i+1 < len(seq) else n; k[a:b] = kk[i]; t = np.arange(b-a)/SR
        amp[a:b] = .80+.20*np.exp(-t/.25); br[a:b] = .45+.55*np.exp(-t/.16); vib[a:b] = np.clip((t-.22)/.35, 0, 1)
    from scipy.signal import lfilter
    c = np.exp(-1/(SR*.013)); k = lfilter([1-c], [1, -c], k-k[0])+k[0]; c2 = np.exp(-1/(SR*.010)); amp = lfilter([1-c2], [1, -c2], amp); br = lfilter([1-c2], [1, -c2], br); vib = lfilter([1-c2], [1, -c2], vib)
    t = np.arange(n)/SR; k = k+vib*.16*np.sin(2*np.pi*5.2*t); f = hz(k); y = np.zeros(n); ph = 2*np.pi*np.cumsum(f)/SR; cut = 900+3300*br
    for h in range(1, 14):                                   # 倍音を足し、時間で変わる丸さを倍音ごとの大きさで作る
        fh = f*h; y += np.sin(h*ph+.6*np.sin(ph*.004+h))*(1/h**1.05)*(1/(1+(fh/cut)**4)**.5)*(fh < 14000)
    y = y*amp*np.where(t < (en-a0)/SR-.02, 1, np.exp(-(t-(en-a0)/SR+.02)/.22)); sh = lambda c: np.interp(np.arange(n)+90+c*np.sin(2*np.pi*.7*np.arange(n)/SR), np.arange(n), y); bus.add(np.stack([y+.35*sh(55), y+.35*sh(-55)], 1), a0, g*.145)
def kick(v=1.):
    n = SR*4//10; t = np.arange(n)/SR; f = 47+95*np.exp(-t/.028); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.13)+.10*filt(rng.standard_normal(n), 3500, 'high')*np.exp(-t/.003))*v*.62*np.minimum(1, t/.0008)
def snare(v=1., long=1.):
    n = SR//2; t = np.arange(n)/SR; z = filt(rng.standard_normal((n, 2)), [900, 9000], 'band', 1); b = (np.sin(2*np.pi*188*t)*np.exp(-t/.06)+.5*np.sin(2*np.pi*331*t)*np.exp(-t/.04))[:, None]
    return (z*np.exp(-t/(.085*long))[:, None]*.55+b*.30)*v*.42*np.minimum(1, t/.0006)[:, None]
def hat(v=1., d=.035):
    n = int(SR*min(.6, d*8)); t = np.arange(n)/SR; z = filt(rng.standard_normal(n), 7200, 'high', 3)*np.exp(-t/d); return z*v*.10
def crash(v=1., d=1.1):
    n = SR*3; t = np.arange(n)/SR; z = rng.standard_normal((n, 2)); y = filt(z, 3800, 'high')*np.exp(-t/d)[:, None]+.5*filt(z, [1800, 6000], 'band', 1)*np.exp(-t/(d*.5))[:, None]; return y*v*.085*np.minimum(1, t/.002)[:, None]
def sweep(n, v=1.):                                          # 場面が変わる前の、風のような音
    t = np.linspace(0, 1, n); z = rng.standard_normal((n, 2)); return (filt(z, [500, 2200], 'band', 1)*(t**2)[:, None]+filt(z, 4500, 'high', 1)*(t**4)[:, None]*.6)*v*.10
def tom(k, v): n = SR//2; t = np.arange(n)/SR; f = hz(k)*(1+.5*np.exp(-t/.03)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.16)*v*.42*np.minimum(1, t/.001)

def compose():
    P, K, L, A, S, D = (Bus() for _ in range(6)); sec = SR
    LIFT = (8, 9)                                            # 新潟風：太鼓を休めて、弦を広げる
    for b, bt, ln, root, ch in CH:
        at = b*BAR+bt*BT; hold = ln*BT/SR; last = b == 15; q = [m(x) for x in ch]
        br = {0:1500,1:2100}.get(b, 2300 if b < 6 else 3000 if b < 8 else 3600 if b < 10 else 3900)
        P.add(pad(q, int(sec*(hold+(3.4 if last else 1.6))), (1.1 if last else hold), br, .012 if b == 0 else .14, 2.6 if last else 1.1), at, (1.25 if b < 2 else 1.0)*(1.25 if b in LIFT else 1))
        if b >= 6: P.add(pad([x+12 for x in q[1:4]], int(sec*(hold+(3.4 if last else 1.6))), (1.0 if last else hold), br+900, .35 if b in LIFT else .14, 2.6 if last else 1.1), at, .62 if b in LIFT else .36)
        # エレピ：「3・3・2」で弾き直すが、前の音は残したまま重ねる
        hits = [(0, 1.)] if b in LIFT or last or b < 1 else [(x, v) for x, v in ((0, 1.), (3, .72), (6, .8)) if x < ln*2]
        for i, (x, v) in enumerate(hits):
            for j, k in enumerate(q):
                h = 3.5 if last else (hits[i+1][0]-x if i+1 < len(hits) else ln*2-x)*E8/SR+.12
                K.add(epiano(k, int(sec*(h+1.2)), h, v*(.95 if j else 1)), at+x*E8+(j*1300 if last else j*110), .85, (j-2)*.22)
        # 低音：つねに次の音まで伸ばす
        r = m(root); pat = [(0, ln*2, 0)] if b in LIFT or b < 2 or last else [(0,3,0),(3,3,0),(6,2,12 if b % 2 else 7)] if ln == 4 else [(0,3,0),(3,1,12)]
        for x, l, up in pat:
            h = l*E8/SR+.012 if not last else .5; y = bass(r+up, int(sec*(h+(1.9 if last else .3))), h, r=3.2 if last else .09); L.add(y*(np.exp(-np.arange(len(y))/SR/1.5) if last else 1), at+x*E8, 1.0 if b not in LIFT else 1.06)
        # 分散和音：すき間をうめる細かい音
        if not last:
            up = sorted(q)+[q[0]+12, q[1]+12]; order = [0,2,4,1,3,5,2,4] if b not in LIFT else [0,1,2,3,4,5,6,5]
            for i in range(int(ln*4)):
                k = up[order[i % 8] % len(up)]+12; v = (.30+.34*min(1, (b*16+bt*4+i)/30) if b < 2 else .50 if b in LIFT else .40)*(1 if i % 4 == 0 else .72); A.add(pluck(k, SR, v, .35 if b < 2 else .1), at+i*E8//2, .8, .55*np.sin(i*1.7+b))
        else:
            for i, k in enumerate(['F5','A5','C6','D6','G6','C7']): S.add(bell(m(k), SR*3, .75-.07*i), at+i*E8+900, 1.1, (-1)**i*.45)
    s1 = [x for x in MEL if x[0] < 8]; s2 = [x for x in MEL if x[0] in LIFT]; s3 = [x for x in MEL if x[0] >= 10]
    lead(s1, S, .60); lead(s3, S, .64); lead(s3, S, .36, -12)
    for b, e, l, nn in s2:                                   # 新潟風の旋律は、はじく弦とやわらかい笛
        S.add(pluck(m(nn), SR*2, 1.25, -.1), b*BAR+e*E8, 1.0, .1); S.add(pluck(m(nn)-12, SR*2, .8), b*BAR+e*E8, 1.0, -.15)
    lead(s2, S, .40)
    # 太鼓
    for b in range(16):
        o = b*BAR
        if b == 15: D.add(kick(1.), o); break
        if b in LIFT: D.add(kick(.8), o); D.add(snare(.42, 2.2), o+2*BT); [D.add(hat(.36, .05), o+i*BT, 1, .3) for i in range(4)]
        else:
            for i in range(4): D.add(kick(.62 if b < 2 else .85), o+i*BT) if b >= 2 or i % 2 == 0 else None
            if b >= 2: D.add(snare(.8 if b < 10 else .92), o+BT); D.add(snare(.8 if b < 10 else .92), o+3*BT)
            for i in range(16 if b >= 6 else 8):
                st = E8//2 if b >= 6 else E8; D.add(hat((.55 if i % 2 == 0 else .30) if b >= 6 else (.40 if b < 2 else .8 if i % 2 else .45), .03 if i % 4 else .05), o+i*st, 1, .25)
            if b >= 2: [D.add(hat(.55, .12), o+i*BT+E8, 1, -.2) for i in range(4)]
    for b, v in ((2,.8),(4,.45),(6,.6),(8,.7),(10,1.),(12,.5),(14,.6),(15,1.)): D.add(crash(v, 1.5 if b == 15 else 1.0), b*BAR)
    for b, v in ((2,.9),(4,.6),(6,.6),(8,.8),(10,1.),(14,.6),(15,.8)): n = BT*2; D.add(sweep(n, v), b*BAR-n)
    for i, (k, v) in enumerate((('D3',.5),('D3',.6),('Bb2',.7),('G2',.8))): D.add(tom(m(k), v), 9*BAR+3*BT+i*E8//2, 1, (-1)**i*.3)
    for i in range(8): D.add(snare(.16+.07*i, .6), 9*BAR+2*BT+i*E8//2)
    for i in range(8): D.add(bell(m(['A6','C7','D7','E7','C7','D7','E7','G7'][i]), SR, .34), 12*BAR+i*BT, 1, (-1)**i*.5)   # 街が変わる拍の合図
    # 響き
    n = int(SR*2.6); t = np.arange(n)/SR; ir = rng.standard_normal((n, 2)); ir = (filt(ir, 5200)*np.exp(-t/.42)[:, None]+filt(ir, 1500)*np.exp(-t/.62)[:, None]*.8)*np.minimum(1, t/.006)[:, None]; ir = filt(ir, 220, 'high', 1); ir /= np.sqrt((ir**2).sum(0)); ir = np.vstack([np.zeros((SR//45, 2)), ir])
    def echo(x, d, fb, k):                                   # 付点八分のこだま
        y = np.zeros_like(x); g = 1.
        for i in range(1, k): z = np.zeros_like(x); z[i*d:] = x[:-i*d]; g *= fb; y += filt(z[:, ::-1] if i % 2 else z, 3200)*g
        return y
    def chorus(x, ms=11., dp=2.6, hz_=.55, k=.42):           # ゆらぎ：左右で逆向きに、わずかに音の高さをゆらす（エレピらしい広がり）
        i = np.arange(N); y = np.zeros_like(x)
        for c in (0, 1): d = (ms+dp*np.sin(2*np.pi*hz_*i/SR+c*np.pi))*SR/1000; y[:, c] = np.interp(i-d, i, x[:, c])
        return x*(1-k*.35)+y*k
    K.x = chorus(K.x); t_ = np.arange(N)/SR; tr = .09*np.sin(2*np.pi*3.1*t_)[:, None]; K.x *= 1+np.hstack([tr, -tr])
    A.x += echo(A.x, E8*3//2, .42, 5); S.x += echo(S.x, E8*3//2, .30, 5)
    dry = P.x*1.5+K.x*.80+L.x*1.0+A.x*.85+S.x*1.0+D.x*.92; snd = P.x*.5+K.x*.35+A.x*.5+S.x*.55+D.x*.16; wet = np.stack([fftconvolve(snd[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
    x = filt(dry+wet*.62, 28, 'high'); return x, dict(P=P.x, K=K.x, L=L.x, A=A.x, S=S.x, D=D.x)

# ---------- 音量をそろえる ----------
def kw(x):                                                   # 人の耳の感じ方に合わせた重みづけ（ITU-R BS.1770）
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]; a1 = [1, -1.69065929318241, .73248077421585]; b2 = [1, -2, 1]; a2 = [1, -1.99004745483398, .99007225036621]
    return sosfilt(np.array([b1+a1, b2+a2]), x, axis=0)
def lufs(x):
    y = kw(x)**2; c = np.vstack([np.zeros((1, 2)), np.cumsum(y, 0)]); w = SR*4//10; h = SR//10; z = np.array([(c[i+w]-c[i]).sum()/w for i in range(0, len(x)-w, h)]); l = -.691+10*np.log10(z+1e-12)
    g = z[l > -70]; g2 = z[(l > -70) & (l > -.691+10*np.log10(g.mean())-10)]; return -.691+10*np.log10(g2.mean())
def tp(x): return 20*np.log10(max(np.abs(resample_poly(x[i:i+SR*4], 4, 1, axis=0)).max() for i in range(0, len(x), SR*4-800))+1e-12)
def limit(x, ceil):                                          # 先読みの、ゆっくり戻る音量おさえ
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    pk = np.abs(resample_poly(x, 2, 1, axis=0)).max(1); pk = np.maximum(pk[::2], pk[1::2])[:len(x)]; w = SR//250; g = np.minimum(1, ceil/np.maximum(maximum_filter1d(pk, w*2+1), 1e-9))
    return x*uniform_filter1d(uniform_filter1d(g, w), w)[:, None]
def eq(x, kind, f, db, q=.8):                                # 音色の調整（山なり pk・高い側 hs）
    A = 10**(db/40); w = 2*np.pi*f/SR; c, a = np.cos(w), np.sin(w)/2/q
    if kind == 'pk': b0 = [1+a*A, -2*c, 1-a*A]; a0 = [1+a/A, -2*c, 1-a/A]
    else: k = 2*A**.5*a; b0 = [A*((A+1)+(A-1)*c+k), -2*A*((A-1)+(A+1)*c), A*((A+1)+(A-1)*c-k)]; a0 = [(A+1)-(A-1)*c+k, 2*((A-1)-(A+1)*c), (A+1)-(A-1)*c-k]
    return sosfilt(np.array([b0+a0])/a0[0], x, axis=0)
def master(x):
    from scipy.ndimage import uniform_filter1d
    x = eq(eq(eq(x, 'pk', 185, 3.6, .7), 'hs', 4200, 3.2, .7), 'pk', 48, -1.8, 1.)
    p = np.sqrt(uniform_filter1d((kw(x)**2).sum(1), SR*3//10)+1e-9); r = np.median(p); x = x*np.clip((np.maximum(p, r*.7)/r)**-.22, .7, 1.25)[:, None]   # ゆっくりした全体の均し（拍には反応しない速さ）
    for _ in range(4): x = limit(x*10**((-14.0-lufs(x))/20), 10**(-1.35/20))
    f = np.ones(N); k = int(SR*.7); f[-k:] = np.cos(np.linspace(0, np.pi/2, k))**2; f[-1] = 0; x = x*f[:, None]; x[:48] *= np.linspace(0, 1, 48)[:, None]; return x

# ---------- 検査 ----------
def check(x, png=None):
    from scipy.ndimage import median_filter
    w = SR//20; n = len(x)//w; r = np.sqrt((x[:n*w]**2).reshape(n, w, 2).mean((1, 2))); db = 20*np.log10(r+1e-9); end = int((28.0+1.2)*20); med = median_filter(db, 41, mode='nearest'); dip = med-db
    bad = [(round(i*.05, 2), round(float(dip[i]), 1)) for i in range(end) if dip[i] > 6]; d = np.abs(np.diff(x, 2, axis=0)).max(1); q = SR//200; nn = len(d)//q; mx = d[:nn*q].reshape(nn, q).max(1); ref = median_filter(mx, 21, mode='nearest')
    ck = [(round(i*q/SR, 3), round(float(mx[i]/ref[i]), 1)) for i in range(nn) if mx[i] > .22 and mx[i] > 9*ref[i]]; tail = [round(float(db[int(t*20)]), 1) for t in (28.2, 29, 30, 30.5, 31, 31.4)]
    print(f'長さ {len(x)/SR:.3f}秒  音の大きさ {lufs(x):.2f} LUFS  最大 {tp(x):.2f} dBTP'); print(f'最初の0.05秒 {db[0]:.1f} dB / 0.05〜0.1秒 {db[1]:.1f} dB（全体の中央 {np.median(db[:end]):.1f} dB）')
    print(f'へこみ（前後2秒の中央より小さい所、50ミリ秒ごと、0〜29.2秒）: 最大 {dip[:end].max():.1f} dB、6dBを超える所 {len(bad)}か所 {bad[:8]}'); print('雑音（プチッという音）の疑い', len(ck), ck[:6]); print('終わりの減り方', tail)
    y = filt(x.mean(1, keepdims=True), 250, 'high', 4); rr = np.sqrt((y[:n*w]**2).reshape(n, w).mean(1)); d2 = 20*np.log10(rr+1e-9); dd = median_filter(d2, 41, mode='nearest')-d2
    print(f'スマホのスピーカーを想定（左右を混ぜ、250Hzより上だけ）のへこみ: 最大 {dd[:end].max():.1f} dB、6dBを超える所 {int((dd[:end] > 6).sum())}か所')
    s = [round(float(lufs(x[int(b*BAR):int((b+2)*BAR)])), 1) for b in range(0, 16, 2)]; print('2小節ごとの大きさ', s)
    if png:
        import cv2; W = 1575; im = np.full((620, W, 3), 24, np.uint8); X = lambda t: int(t*50)
        mono = x.mean(1); H = 1024; hop = SR//50; wn = np.hanning(H*2); F = np.array([np.abs(np.fft.rfft(np.pad(mono, (H, H*2))[i*hop:i*hop+H*2]*wn)) for i in range(W)]).T; fr = np.geomspace(40, 16000, 330); G = 20*np.log10(F[(fr/SR*H*2).astype(int)]+1e-6)
        im[620-330:] = cv2.applyColorMap(np.clip((G[::-1]+45)*3.2, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO)[:, :W]; Y = lambda v: int(20+(-v)*5.5)
        for v in (0, -10, -20, -30, -40): cv2.line(im, (0, Y(v)), (W, Y(v)), (60, 60, 60), 1); cv2.putText(im, str(v), (2, Y(v)-2), 0, .4, (150, 150, 150), 1)
        for b in range(17): cv2.line(im, (X(b*BAR/SR), 0), (X(b*BAR/SR), 285), (90, 70, 50), 1)
        P = np.array([[int((i+.5)*2.5), Y(max(-45, db[i]))] for i in range(n)]); cv2.polylines(im, [np.array([[int((i+.5)*2.5), Y(max(-45, med[i]))] for i in range(n)])], False, (120, 160, 60), 1, cv2.LINE_AA); cv2.polylines(im, [P], False, (90, 200, 255), 1, cv2.LINE_AA); cv2.imwrite(png, im)

def load(f):
    from scipy.io import wavfile
    r, x = wavfile.read(f); assert r == SR; return x.astype(float)/(2**31 if x.dtype == np.int32 else 2**15 if x.dtype == np.int16 else 1)
if __name__ == '__main__':
    from scipy.io import wavfile
    if sys.argv[1] == '--check': check(load(sys.argv[2])); sys.exit()
    x, stems = compose(); y = master(x); o = sys.argv[1]
    wavfile.write(o+'/music.wav', SR, np.clip(y*2**31, -2**31, 2**31-1).astype(np.int32)); check(y, o+'/music.png')
    print('楽器ごとの大きさ', {k: round(float(lufs(v+1e-9)), 1) for k, v in stems.items()})
