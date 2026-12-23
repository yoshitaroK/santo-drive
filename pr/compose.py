#!/usr/bin/env python3
"""編集：撮った絵をつなぎ、文字を重ね、音楽を付けて MP4 にする。
使い方: compose.py draft|final [--from コマ --to コマ] [--still コマ,コマ,...]
・--still は指定したコマだけを PNG で書き出す（文字や重なりの確認用）
・まだ撮れていない場面は、灰色の画面に場面の名前を出す
出力: $WORK/out/santo-drive-pr_<種類>.mp4 と、確認用の一覧 sheet_<種類>.jpg、明るさの検査"""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
kind = sys.argv[1]; A = sys.argv; opt = lambda k, d=None: A[A.index(k)+1] if k in A else d
WORK = os.environ['WORK']; W, H = dict(draft=(960, 540), final=(1920, 1080))[kind]; Q = H/1080; OUT = WORK+'/out'; os.makedirs(OUT, exist_ok=True)
FPS = 30; BEAT = 14; BAR = 56; TOTAL = 945

# ---------- 並び（1小節=56コマ） ----------
TITLE = '三都ドライブ'; LINE = 'スマホのブラウザで遊べます・無料'; URL = 'yoshitarok.github.io/santo-drive'
CUT = [(0,'S1'), (112,'S2'), (168,'S3'), (224,'S4'), (280,'S5'), (336,'S6'), (392,'S7'), (448,'S8'), (560,'S9'), (616,'S10'), (672,'HT'), (686,'HL'), (700,'HD'), (714,'HN'), (728,'HS'), (756,'HC'), (784,'E1')]
CAP = [(20,164,'東京風','夜・左側通行'), (232,330,'ロンドン風','夕方・左側通行'), (344,442,'ワシントンDC風','朝・右側通行'), (456,552,'新潟風','夕方・左側通行'), (568,664,'上海風','夜・右側通行')]
PHONE = [('PT','東京風'), ('PL','ロンドン風'), ('PD','ワシントンDC風'), ('PN','新潟風'), ('PS','上海風')]; PH0, PH1 = 784, 840
TEMP = set(opt('--temp', '').split(','))                   # 「仮の映像」と表示する場面（いまは無し。--temp S8,S9 のように指定する）

# ---------- 文字 ----------
FT = WORK+'/dl/zen/x/package/files/zen-kaku-gothic-new-%s-%d-normal.woff2'; _f = {}
def font(c, wt, px): k = ('latin' if ord(c) < 0x250 else 'japanese', wt, px); _f.setdefault(k, None); _f[k] = _f[k] or ImageFont.truetype(FT % k[:2], px); return _f[k]
def ink(c, wt):                                              # 字の実際の左右の端（1文字の幅を1として）
    k = ('ink', c, wt)
    if k not in _f: im = Image.new('L', (400, 400)); ImageDraw.Draw(im).text((100, 300), c, 255, font=font(c, wt, 200), anchor='ls'); x = np.where(np.asarray(im).max(0) > 90)[0]; _f[k] = ((x[0]-100)/200, (x[-1]+1-100)/200)
    return _f[k]
class Text:
    """1行の文字。x は左端・中央・右端(al)、y は文字の下の線。大きさは 1080p での画素数"""
    def __init__(s, t, size, wt, x, y, al='l', track=.06, color=(255, 255, 255), shadow=.55, soft=16):
        px = size*Q; adv = []; tot = 0
        off = []
        for c in t:                                          # かなは字の幅に合わせてつめる（つめないと、カタカナの間だけ広く見える）
            f = font(c, wt, 200); a = f.getlength(c)/200; kana = 0x3040 <= ord(c) < 0x3100 or c in '・（）'; bx = ink(c, wt) if kana else (0, a); k = .8 if kana else 0; iw = bx[1]-bx[0]+.09
            off.append(k*(a/2-(bx[0]+bx[1])/2)*px); a = (a*(1-k)+iw*k)*px; adv.append(a); tot += a+track*px
        tot -= track*px; X = x*Q-(tot if al == 'r' else tot/2 if al == 'c' else 0); pad = int(60*Q)+4; s.w = int(tot)+pad*2; s.h = int(px*1.5)+pad*2; s.ox = int(np.floor(X))-pad; s.oy = int(round(y*Q-px*1.02))-pad; fx = X-np.floor(X)
        SS = 3; im = Image.new('L', (s.w*SS, s.h*SS)); d = ImageDraw.Draw(im); cx = (pad+fx)*SS
        for c, a, o in zip(t, adv, off):
            f = font(c, wt, px*SS); w = f.getlength(c); d.text((cx+(a*SS-w)/2+o*SS, (pad+px*1.02)*SS), c, 255, font=f, anchor='ls'); cx += (a+track*px)*SS
        s.a = cv2.resize(np.asarray(im, np.float32)/255, (s.w, s.h), interpolation=cv2.INTER_AREA); s.sh = np.clip(cv2.GaussianBlur(s.a, (0, 0), soft*Q)*1.5+cv2.GaussianBlur(s.a, (0, 0), 3*Q)*.5, 0, 1)*shadow
        s.col = np.array(color[::-1], np.float32); s.x0 = pad; s.tw = tot; s.by = y; s.gx = (np.arange(s.w)-pad)/max(1, tot)
    def draw(s, im, inn, out=1., dy=0., dx=0.):                # inn 0→1：左から右へやわらかく現れる / out 1→0：消える
        if inn <= 0 or out <= 0: return
        e = 1.35*inn; m = np.clip((e-s.gx)/.35, 0, 1); m = (m*m*(3-2*m)*out)[None, :].astype(np.float32); a, h = s.a, s.sh
        if abs(dx)+abs(dy) > .02: M = np.float32([[1, 0, dx*Q], [0, 1, dy*Q]]); a = cv2.warpAffine(a, M, (s.w, s.h)); h = cv2.warpAffine(h, M, (s.w, s.h))
        y0, y1, x0, x1 = max(0, s.oy), min(H, s.oy+s.h), max(0, s.ox), min(W, s.ox+s.w); sl = np.s_[y0-s.oy:y1-s.oy, x0-s.ox:x1-s.ox]; r = im[y0:y1, x0:x1]; hh = (h*m)[sl][..., None]; aa = (a*m)[sl][..., None]; r *= 1-hh; r += (s.col-r)*aa
ease = lambda t: 1-(1-np.clip(t, 0, 1))**3
smooth = lambda t: (lambda u: u*u*(3-2*u))(np.clip(t, 0, 1))
RX = 1920-108
caps = [(a, b, Text(n, 84, 700, RX, 926, 'r', .07, shadow=.68, soft=22), Text(q, 44, 500, RX, 992, 'r', .08, shadow=.74, soft=20)) for a, b, n, q in CAP]   # 横断歩道の白い線と重なっても読めるように、影を少し濃く
game = Text('実際のゲーム画面', 46, 700, 960, 92, 'c', .12); gameT = Text('実際のゲーム画面（この街は仮）', 46, 700, 960, 92, 'c', .12); temp = Text('仮の映像（この街は制作中）', 42, 700, 108, 108, 'l', .06)
title = Text(TITLE, 158, 900, 960, 494, 'c', .10, soft=30, shadow=.5); line = Text(LINE, 54, 500, 960, 624, 'c', .10); url = Text(URL, 54, 700, 960, 724, 'c', .04)

# ---------- 「実際のゲーム画面」の下じき（うしろの看板や信号と重なっても読めるように、すりガラスのように、ぼかして暗くする） ----------
def plate(im, tx, k, padx=40, top=60, bot=26):
    if k <= 0: return
    x0 = int(tx.ox+tx.x0-padx*Q); x1 = int(tx.ox+tx.x0+tx.tw+padx*Q); y0 = int((tx.by-top)*Q); y1 = int((tx.by+bot)*Q); g = int(24*Q); a0 = max(0, y0-g); r = im[a0:y1+g, x0-g:x1+g]
    b = cv2.GaussianBlur(r, (0, 0), 9*Q)[y0-a0:y0-a0+y1-y0, g:g+x1-x0]*.40+np.array((26, 20, 16), np.float32)*.30; m = rrect(x1-x0, y1-y0, (top+bot)/2*Q)[..., None]*k; t = im[y0:y1, x0:x1]; t += (b-t)*m
# ---------- スマホ ----------
SW, SH = 318, 688; PX = [960+(i-2)*354 for i in range(5)]; PY = 138; BZ = 11
def rrect(w, h, r, ss=4): im = Image.new('L', (w*ss, h*ss)); ImageDraw.Draw(im).rounded_rectangle((0, 0, w*ss-1, h*ss-1), r*ss, 255); return np.asarray(im.resize((w, h), Image.LANCZOS), np.float32)/255
sw, sh, bz = round(SW*Q), round(SH*Q), max(2, round(BZ*Q)); bw, bh = sw+2*bz, sh+2*bz; mS = rrect(sw, sh, 40*Q)[..., None]; mB = rrect(bw, bh, 51*Q)[..., None]; mR = np.clip(mB-np.pad(rrect(bw-2*max(1, round(2*Q)), bh-2*max(1, round(2*Q)), 49*Q), max(1, round(2*Q)))[..., None], 0, 1)
body = np.full((bh, bw, 3), (18, 15, 13), np.float32)*(1-mR)+np.array((122, 112, 104), np.float32)*mR; g = int(70*Q); shB = cv2.GaussianBlur(np.pad(mB[..., 0], g), (0, 0), 26*Q)*.6
labels = [Text(n+('（仮）' if s in TEMP else ''), 38, 700, x, 918, 'c', .08) for (s, n), x in zip(PHONE, PX)]

def rd(s, i, k='f'):
    p = f'{WORK}/{kind}/{s}/{k}{i:04d}.png'; im = cv2.imread(p, cv2.IMREAD_UNCHANGED) if os.path.exists(p) else None
    return im
def base(s, i):
    im = rd(s, i)
    if im is None: im = np.full((H, W, 3), 46, np.uint8); cv2.putText(im, f'{s} {i}', (int(60*Q), int(560*Q)), 0, 3*Q, (150, 150, 150), max(1, int(4*Q)), cv2.LINE_AA)
    return grade(im, .5 if s[0] in 'HP' else 1.)
def _lut(k): x = np.clip((np.arange(256)/255-.03*k)/(1-.03*k), 0, 1)*(1+.04*k); return (np.clip(x*(1-.26*k)+np.clip(x*x*(3-2*x), 0, 1)*.26*k, 0, 1)*255).astype(np.float32)
LUT = {k: _lut(k) for k in (.5, 1.)}; YW = np.array([.0722, .7152, .2126], np.float32)
def grade(im, k):                                            # 色の仕上げ：黒を少ししめて、明暗と色あいをわずかに強める（操作画面は半分の強さ）
    x = LUT[k][im]; y = (x@YW)[..., None]; return y+(x-y)*(1+.06*k)
def over(im, h):                                             # 透明な絵を重ねる
    if h is None: return
    if h.shape[0] != im.shape[0]: h = cv2.resize(h.astype(np.float32)*np.concatenate([np.repeat(h[..., 3:]/255., 3, 2), np.ones_like(h[..., 3:])], 2).astype(np.float32), im.shape[1::-1], interpolation=cv2.INTER_AREA); im *= 1-h[..., 3:]/255; im += h[..., :3]
    else: a = h[..., 3:].astype(np.float32)/255; im += (h[..., :3]-im)*a
def paste(im, src, m, x, y, k):                              # 左上(x,y)に、濃さ k で貼る（はみ出しは切る）
    h, w = src.shape[:2]; y1 = min(H, y+h); x1 = min(W, x+w); y0 = max(0, y); x0 = max(0, x)
    if y1 > y0 and x1 > x0: r = im[y0:y1, x0:x1]; r += (src[y0-y:y1-y, x0-x:x1-x]-r)*m[y0-y:y1-y, x0-x:x1-x]*k
def frame(f):
    i = max(k for k, (a, _) in enumerate(CUT) if a <= f); a, s = CUT[i]; im = base(s, f-a)
    if s[0] == 'H':
        over(im, rd(s, f-a, 'h')); u = f-672; t = gameT if s in TEMP else game; o = 1-smooth((f-776)/8); plate(im, t, smooth((u-1)/9)*o); t.draw(im, ease((u-3)/14), o, 0)
    if PH0 <= f < PH1+6:                                     # スマホ5台。背景は最後の場面をぼかして暗くしたもの
        o = smooth((f-(PH1-10))/16); b = cv2.GaussianBlur(cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA), (0, 0), 7.5*Q); b = cv2.resize(b, (W, H), interpolation=cv2.INTER_CUBIC)*.42; im = b*(1-o)+im*o
        for k, ((ps, _), x) in enumerate(zip(PHONE, PX)):
            t = f-PH0-k*3; e = ease((t+5)/15); q = 1-smooth((f-(PH1-10))/9); al = np.clip((t+5)/8, 0, 1)*q
            if al <= 0: continue
            dy = 70*(1-e)+46*(1-q); X = round((x-SW/2-BZ)*Q); Y = round((PY+dy)*Q); paste(im, np.zeros((shB.shape[0], shB.shape[1], 3), np.float32), shB[..., None], X-g, Y-g+int(14*Q), al); paste(im, body, mB, X, Y, al)
            sc = rd(ps, min(f-PH0, 55)); sc = np.full((sh, sw, 3), 60, np.float32) if sc is None else grade(sc, .5); hd = rd(ps, min(f-PH0, 55), 'h')
            if hd is not None: sc = cv2.resize(sc, (max(sc.shape[1], sw), round(max(sc.shape[1], sw)*sc.shape[0]/sc.shape[1])), interpolation=cv2.INTER_CUBIC); over(sc, hd)
            paste(im, cv2.resize(sc, (sw, sh), interpolation=cv2.INTER_AREA), mS, X+bz, Y+bz, al); labels[k].draw(im, ease((t-4)/14), q, 0)
    if s in TEMP and s[0] == 'S': temp.draw(im, 1)
    for a0, b0, t1, t2 in caps:
        if a0 <= f < b0: o = 1-smooth((f-(b0-9))/9); u = f-a0; t1.draw(im, ease(u/18), o, 0, 14*(1-ease(u/26))); t2.draw(im, ease((u-6)/18), o, 0, 14*(1-ease((u-6)/26)))
    if f >= PH1-2:
        u = f-PH1; im *= 1-.16*smooth((u+2)/12); title.draw(im, ease((u+2)/20), 1, 0, 0); line.draw(im, ease((u-12)/20)); url.draw(im, ease((u-22)/20))
    return np.clip(im+.5, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    st = opt('--still')
    if st:
        for f in map(int, st.split(',')): cv2.imwrite(f'{OUT}/still_{kind}_{f:04d}.png', frame(f))
        sys.exit()
    f0, f1 = int(opt('--from', 0)), int(opt('--to', TOTAL)); mp4 = f'{OUT}/santo-drive-pr_{kind}.mp4'; from concurrent.futures import ThreadPoolExecutor
    TAG = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709']; X264 = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-g', '60', *TAG]
    SND = ['-ss', str(f0/FPS), '-i', OUT+'/music.wav', '-map', '0:v', '-map', '1:a']; AAC = ['-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', mp4]
    RAW = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']; YUV = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p']
    # 仕上げは、いったん劣化なしの動画（master.mkv）にしてから、決めた大きさ（--mb、ふつうは 29.3 MB）になるように2回に分けて圧縮する
    master = OUT+'/master.mkv'; ff = subprocess.Popen(RAW+SND+YUV+X264+['-crf', '22']+AAC if kind == 'draft' else RAW+YUV+['-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', *TAG, master], stdin=subprocess.PIPE)
    def squeeze():
        br = int(float(opt('--mb', 29.3))*8e6*FPS/(f1-f0)-264e3); q = X264+['-level', '4.1', '-b:v', str(br), '-maxrate', '14M', '-bufsize', '14M', '-x264-params', 'aq-mode=3:deblock=-1,-1', '-passlogfile', OUT+'/x264']; r = ['ffmpeg', '-v', 'error', '-y', '-i', master]
        subprocess.run(r+['-an', *q, '-pass', '1', '-f', 'null', '-'], check=True); subprocess.run(r+SND+q+['-pass', '2']+AAC, check=True)
    Y = []; D = []; pv = None; th = []
    with ThreadPoolExecutor(3) as ex:
        fs = range(f0, f1); q = []; it = iter(fs)
        for f in it:
            q.append(ex.submit(frame, f))
            if len(q) >= 9 or f == f1-1:
                while q and (len(q) >= 9 or f == f1-1):
                    im = q.pop(0).result(); ff.stdin.write(im.tobytes()); s = cv2.resize(im, (160, 90), interpolation=cv2.INTER_AREA); y = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).astype(float); Y.append(y.mean()); D.append(0 if pv is None else abs(y-pv).mean()); pv = y; k = len(Y)-1
                    if k % 15 == 7: th.append(cv2.resize(im, (320, 180), interpolation=cv2.INTER_AREA))
    ff.stdin.close(); assert ff.wait() == 0
    if kind == 'final': squeeze()
    Y = np.array(Y); D = np.array(D); cuts = {a-f0 for a, _ in CUT}
    from scipy.ndimage import median_filter
    m = median_filter(D, 9); jump = [i+f0 for i in range(len(D)) if D[i] > 6+3*m[i] and i not in cuts]; fl = [i+f0 for i in range(1, len(Y)-1) if (Y[i]-Y[i-1])*(Y[i+1]-Y[i]) < 0 and min(abs(Y[i]-Y[i-1]), abs(Y[i+1]-Y[i])) > 1.2 and i not in cuts and i+1 not in cuts]
    print('コマ数', len(Y), ' 明るさ 最小 %.1f 最大 %.1f' % (Y.min(), Y.max()), ' 真っ黒に近いコマ', [i+f0 for i in range(len(Y)) if Y[i] < 8]); print('切り替え以外で急に変わったコマ', jump); print('ちらつきの疑い（1コマだけ明るさが行き来）', fl)
    while len(th) % 9: th.append(np.zeros((180, 320, 3), np.uint8))
    cv2.imwrite(f'{OUT}/sheet_{kind}.jpg', cv2.resize(np.vstack([np.hstack(th[i:i+9]) for i in range(0, len(th), 9)]), None, fx=.66, fy=.66, interpolation=cv2.INTER_AREA), [1, 88]); print(mp4, round(os.path.getsize(mp4)/1e6, 1), 'MB')
