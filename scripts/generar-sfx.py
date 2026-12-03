# Genera efectos de sonido simples con numpy + wave (44,1 kHz, mono, 16 bits).
# Uso: python3 scripts/generar-sfx.py <carpeta-sfx> [nombre …]   (sin nombres: genera todos los de este archivo)
# Efectos: destapar (pop + «pssht» de gas), olfatear (dos inspiraciones cortas por la nariz), burbujeo (efervescencia);
# suspenso: mordida, drone (zumbido grave), golpegrave, estatica (tele), timbre, pasos, fluor (tubo que falla);
# gotas: gota (plip), salpica, escaner (barrido luminoso), magia (campanitas), cepo (trampa que se cierra), apretar (gomoso).
import sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def guardar(ruta, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(ruta, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def pasabanda(x, bajo, alto):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    X[(fr < bajo) | (fr > alto)] = 0
    return np.fft.irfft(X, len(x))

def destapar():
    n = int(SR * 0.75); t = np.arange(n) / SR
    pop = np.sin(2 * np.pi * 180 * t * np.exp(-t * 18)) * np.exp(-t * 60)
    gas = pasabanda(rng.standard_normal(n), 2500, 9000)
    env = np.clip(t / 0.015, 0, 1) * np.exp(-t * 5.5)
    return 0.9 * pop + 0.5 * gas / np.max(np.abs(gas)) * env

def olfatear():
    n = int(SR * 0.6); t = np.arange(n) / SR
    x = np.zeros(n)
    for ini, dur in [(0.0, 0.17), (0.25, 0.22)]:
        m = (t >= ini) & (t < ini + dur)
        u = (t[m] - ini) / dur
        x[m] += np.sin(np.pi * u) ** 1.5 * (0.6 + 0.4 * u)
    ruido = pasabanda(rng.standard_normal(n), 900, 4500)
    return ruido / np.max(np.abs(ruido)) * x

def burbujeo():
    n = int(SR * 1.6); t = np.arange(n) / SR
    x = np.zeros(n)
    for _ in range(260):
        i = int(rng.uniform(0, n - 600)); f = rng.uniform(2500, 7000); L = int(rng.uniform(80, 400))
        tt = np.arange(L) / SR
        x[i:i + L] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(300, 900)) * rng.uniform(0.2, 1)
    fondo = pasabanda(rng.standard_normal(n), 4000, 12000) * 0.08
    return (x + fondo) * np.clip(t / 0.05, 0, 1) * np.clip((t[-1] - t) / 0.3, 0, 1)

# ---- suspenso (serie «3:33») ----
def mordida():
    # crujido corto: ráfaga de ruido con chasquidos + golpe grave de la mandíbula
    n = int(SR * 0.35); t = np.arange(n) / SR
    x = pasabanda(rng.standard_normal(n), 800, 6000) * np.exp(-t * 14)
    for _ in range(12):
        i = int(rng.uniform(0, n * 0.6)); L = int(SR * 0.004)
        x[i:i + L] += rng.uniform(1.5, 3) * np.hanning(L) * np.sign(rng.standard_normal())
    golpe = np.sin(2 * np.pi * 90 * t) * np.exp(-t * 30)
    return 0.8 * x / np.max(np.abs(x)) + 0.5 * golpe

def drone():
    # zumbido grave y ominoso que respira (8 s)
    n = int(SR * 8); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + p) * a for f, p, a in [(55, 0, 1), (55.7, 1, 0.8), (82.5, 2, 0.4), (110.3, 0.5, 0.25)])
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.18 * t)
    aire = pasabanda(rng.standard_normal(n), 200, 900)
    x = x / np.max(np.abs(x)) + 0.15 * aire / np.max(np.abs(aire))
    return x * np.clip(t / 1.5, 0, 1) * np.clip((t[-1] - t) / 1.5, 0, 1)

def golpegrave():
    # impacto cinematográfico: sub que cae + ruido corto
    n = int(SR * 1.6); t = np.arange(n) / SR
    f = 70 * np.exp(-t * 1.2) + 30
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    ataque = pasabanda(rng.standard_normal(n), 100, 3000) * np.exp(-t * 40)
    return sub + 0.35 * ataque / np.max(np.abs(ataque))

def estatica():
    # estática de tele (4 s): soplido con crepitar
    n = int(SR * 4); t = np.arange(n) / SR
    x = pasabanda(rng.standard_normal(n), 1500, 11000)
    x = x / np.max(np.abs(x))
    cre = np.zeros(n)
    for _ in range(400):
        i = int(rng.uniform(0, n - 50)); cre[i:i + 40] += rng.uniform(-1, 1) * np.hanning(40)
    zumbido = 0.15 * np.sin(2 * np.pi * 15734 / 4 * t)
    return (0.7 * x + 0.5 * cre + zumbido) * np.clip(t / 0.05, 0, 1) * np.clip((t[-1] - t) / 0.4, 0, 1)

def timbre():
    # timbre de departamento «ding… dong» una sola vez, con un poco de eco de pasillo
    n = int(SR * 2.2); t = np.arange(n) / SR
    def nota(f0, ini):
        tt = np.clip(t - ini, 0, None); on = (t >= ini).astype(float)
        return on * (np.sin(2 * np.pi * f0 * tt) + 0.35 * np.sin(2 * np.pi * f0 * 2.76 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.2)
    x = nota(784, 0.0) + 0.95 * nota(622, 0.42)
    eco = np.zeros(n); d = int(SR * 0.11)
    eco[d:] = x[:-d] * 0.3
    return x + eco

def pasos():
    # cuatro pasos sigilosos sobre madera
    n = int(SR * 2.4); t = np.arange(n) / SR
    x = np.zeros(n)
    for k, ini in enumerate([0.1, 0.65, 1.2, 1.75]):
        i = int(ini * SR); L = int(SR * 0.18); tt = np.arange(L) / SR
        golpe = np.sin(2 * np.pi * (110 + 15 * k) * tt) * np.exp(-tt * 35)
        roce = pasabanda(rng.standard_normal(L), 300, 2500) * np.exp(-tt * 25) * 0.4
        x[i:i + L] += (golpe + roce) * (0.8 + 0.2 * (k % 2))
    return x

def fluor():
    # tubo fluorescente que falla: zumbido de 100 Hz con cortes y chasquidos (3 s)
    n = int(SR * 3); t = np.arange(n) / SR
    z = np.sign(np.sin(2 * np.pi * 100 * t)) * 0.3 + np.sin(2 * np.pi * 200 * t) * 0.4
    z = pasabanda(z, 80, 4000)
    env = np.ones(n)
    for _ in range(9):
        i = int(rng.uniform(0, n - SR * 0.1)); L = int(SR * rng.uniform(0.02, 0.09)); env[i:i + L] = 0.05
    clics = np.zeros(n)
    for i in np.where(np.abs(np.diff(env)) > 0.5)[0]:
        clics[i:i + 200] += rng.uniform(0.6, 1) * np.exp(-np.arange(min(200, n - i)) / 30)
    return (z / np.max(np.abs(z)) * env + clics) * np.clip((t[-1] - t) / 0.2, 0, 1)

# ---- gotas para los ojos (video «gotas ojos blancos») ----
def gota():
    # «plip» de una gota que cae: barrido agudo ascendente y cola cortita (0,35 s)
    n = int(SR * 0.35); t = np.arange(n) / SR
    f = 900 + 2600 * (1 - np.exp(-t * 40))
    fase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(fase) * np.exp(-t * 22) * np.clip(t / 0.003, 0, 1)

def salpica():
    # gota que se aplasta contra la superficie: chasquido húmedo + gotitas sueltas (0,6 s)
    n = int(SR * 0.6); t = np.arange(n) / SR
    golpe = pasabanda(rng.standard_normal(n), 600, 5000) * np.exp(-t * 40)
    x = golpe / np.max(np.abs(golpe))
    for _ in range(7):
        i = int(rng.uniform(0.04, 0.4) * SR); L = int(SR * 0.05); tt = np.arange(L) / SR
        fr = rng.uniform(1800, 3800)
        x[i:i + L] += 0.35 * np.sin(2 * np.pi * (fr + 4000 * tt) * tt) * np.exp(-tt * 70)
    return x

def escaner():
    # barrido luminoso de escáner: zumbido que sube de tono con brillo (1,2 s)
    n = int(SR * 1.2); t = np.arange(n) / SR
    f = 300 + 900 * t / t[-1]
    fase = 2 * np.pi * np.cumsum(f) / SR
    z = np.sin(fase) + 0.4 * np.sin(2 * fase) + 0.2 * np.sin(3.01 * fase)
    brillo = pasabanda(rng.standard_normal(n), 5000, 11000) * 0.15
    env = np.clip(t / 0.08, 0, 1) * np.clip((t[-1] - t) / 0.25, 0, 1)
    return (z + brillo) * env * (0.7 + 0.3 * np.sin(2 * np.pi * 14 * t))

def magia():
    # destello mágico: arpegio de campanitas que sube (1 s)
    n = int(SR * 1.0); t = np.arange(n) / SR
    x = np.zeros(n)
    for k, fr in enumerate([1318, 1568, 1976, 2349, 2637, 3136]):
        i = int(k * 0.07 * SR); tt = t[: n - i]
        x[i:] += (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * fr * 2.76 * tt)) * np.exp(-tt * 5)
    return x * np.clip((t[-1] - t) / 0.2, 0, 1)

def cepo():
    # trampa que se cierra de golpe: resorte metálico + golpe seco (0,7 s)
    n = int(SR * 0.7); t = np.arange(n) / SR
    resorte = np.sin(2 * np.pi * (2200 - 1200 * t) * t) * np.exp(-t * 14) * 0.4
    i = int(0.05 * SR); tt = t[: n - i]
    choque = np.zeros(n)
    metal = sum(np.sin(2 * np.pi * fr * tt) * np.exp(-tt * d) for fr, d in [(620, 9), (1530, 14), (2890, 20), (4100, 28)])
    choque[i:] = metal + 2 * pasabanda(rng.standard_normal(n - i), 200, 3000) * np.exp(-tt * 60)
    return resorte + choque / np.max(np.abs(choque))

def apretar():
    # algo elástico que se aprieta: gomoso, tono que baja (0,5 s)
    n = int(SR * 0.5); t = np.arange(n) / SR
    f = 260 * np.exp(-t * 2.5)
    fase = 2 * np.pi * np.cumsum(f) / SR
    z = np.sin(fase) + 0.5 * np.sin(2 * fase + np.sin(2 * np.pi * 30 * t))
    return z * np.clip(t / 0.02, 0, 1) * np.exp(-t * 4) * np.clip((t[-1] - t) / 0.08, 0, 1)

EFECTOS = {"destapar": destapar, "olfatear": olfatear, "burbujeo": burbujeo, "mordida": mordida, "drone": drone, "golpegrave": golpegrave, "estatica": estatica, "timbre": timbre, "pasos": pasos, "fluor": fluor, "gota": gota, "salpica": salpica, "escaner": escaner, "magia": magia, "cepo": cepo, "apretar": apretar}

if __name__ == "__main__":
    carpeta = sys.argv[1]
    for nombre in sys.argv[2:] or EFECTOS:
        guardar(f"{carpeta}/{nombre}.wav", EFECTOS[nombre]())
        print("✔", nombre)
