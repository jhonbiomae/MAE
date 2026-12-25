#!/usr/bin/env python3
"""Mide el pulso de las canciones de live/ para live/pulso.js.
Uso, desde la raiz del repo: python3 herramientas/pulso.py   (necesita ffmpeg y numpy)"""
import glob, os, subprocess
import numpy as np
F, SR, N = 25, 48000, 2048
E = list(range(1, 17)) + [round(16 * 32 ** (i / 32)) for i in range(1, 33)]
W = np.blackman(N)
for f in sorted(glob.glob("live/*.mp3")):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    n = int(len(x) / SR * F); x = np.concatenate([np.zeros(N // 2, np.float32), x, np.zeros(N, np.float32)]); o = np.zeros((n, len(E) - 1), np.uint8); s = np.zeros(N // 2)
    for i in range(n):
        a = i * SR // F; m = np.abs(np.fft.rfft(x[a:a + N] * W))[:N // 2] / N; s = .35 * s + .65 * m
        d = np.clip((20 * np.log10(s + 1e-9) + 100) / 70 * 255, 0, 255)
        o[i] = [d[p:max(p + 1, q)].mean() for p, q in zip(E, E[1:])]
    g = "live/pulso/" + os.path.basename(f)[:-4] + ".bin"; o.tofile(g); print(g, o.shape)
