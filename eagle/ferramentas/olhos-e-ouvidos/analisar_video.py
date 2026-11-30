#!/usr/bin/env python3
"""
Eagle — Olhos e Ouvidos
=======================
Desmonta um vídeo (YouTube, Instagram, TikTok, link direto ou ficheiro local)
em tudo o que um editor/diretor de arte precisa de ver e ouvir:

  IMAGEM
    - deteção de cortes (cada plano/cena, com timestamps)
    - ritmo de edição (duração média dos planos, cortes por minuto)
    - frames: 1 por cena + amostragem regular (fps configurável)
    - folhas de contacto (grelhas com timestamp) para o Claude ver tudo de uma vez
    - paleta de cores dominante por cena e do vídeo inteiro
    - brilho/contraste ao longo do tempo
  SOM
    - transcrição com timestamps (fala, qualquer língua) — faster-whisper
    - BPM e batidas da música
    - volume ao longo do tempo, picos (drops/impactos) e silêncios
    - cortes que caem em cima da batida (edição "on beat")

No fim gera `relatorio.md` + `dados.json` + imagens em `frames/` e `folhas/`.
A análise criativa (o "porquê" funciona) é feita pelo Claude ao ler isto.

Uso:
  python analisar_video.py "<url ou ficheiro>" [--fps 1] [--saida pasta] [--whisper small]

Requisitos (uma vez):
  pip install yt-dlp faster-whisper scenedetect opencv-python librosa numpy pillow
  + ffmpeg instalado no sistema
"""

import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont


# ----------------------------------------------------------------- utilidades
def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True)


def ts(seg: float) -> str:
    m, s = divmod(max(seg, 0), 60)
    return f"{int(m):02d}:{s:05.2f}"


def slug(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-")[:60] or "video"


# ------------------------------------------------------------------ 1. obter
def obter_video(fonte: str, pasta: Path) -> tuple[Path, dict]:
    info = {"fonte": fonte}
    if Path(fonte).exists():
        destino = pasta / ("original" + Path(fonte).suffix)
        shutil.copy(fonte, destino)
        return destino, info

    import yt_dlp

    opts = {
        "outtmpl": str(pasta / "original.%(ext)s"),
        "format": "bv*[height<=1080]+ba/b[height<=1080]/b",
        "merge_output_format": "mp4",
        "quiet": True,
        "no_warnings": True,
    }
    with yt_dlp.YoutubeDL(opts) as ydl:
        meta = ydl.extract_info(fonte, download=True)
    for k in ("title", "uploader", "upload_date", "view_count", "like_count",
              "duration", "description", "tags"):
        if meta.get(k) is not None:
            info[k] = meta[k]
    ficheiro = next(pasta.glob("original.*"))
    return ficheiro, info


# --------------------------------------------------------------- 2. técnico
def metadados(video: Path) -> dict:
    out = run(["ffprobe", "-v", "error", "-print_format", "json",
               "-show_format", "-show_streams", str(video)]).stdout
    d = json.loads(out)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), {})
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    num, den = (v.get("r_frame_rate", "0/1").split("/") + ["1"])[:2]
    w, h = int(v.get("width", 0)), int(v.get("height", 0))
    return {
        "duracao_s": round(float(d["format"].get("duration", 0)), 2),
        "resolucao": f"{w}x{h}",
        "formato": "vertical (9:16)" if h > w else ("quadrado" if h == w else "horizontal (16:9)"),
        "fps": round(int(num) / max(int(den), 1), 2),
        "codec_video": v.get("codec_name"),
        "tem_audio": a is not None,
        "codec_audio": a.get("codec_name") if a else None,
    }


# ------------------------------------------------------------------ 3. cenas
def detetar_cenas(video: Path, duracao: float) -> list[dict]:
    from scenedetect import ContentDetector, detect

    cenas = detect(str(video), ContentDetector(threshold=27.0))
    lista = [{"inicio": c[0].get_seconds(), "fim": c[1].get_seconds()} for c in cenas]
    if not lista:
        lista = [{"inicio": 0.0, "fim": duracao}]
    for i, c in enumerate(lista, 1):
        c["n"] = i
        c["duracao"] = round(c["fim"] - c["inicio"], 2)
    return lista


# ----------------------------------------------------------------- 4. frames
def frame_em(cap, t: float):
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, f = cap.read()
    return f if ok else None


def paleta(frame, k: int = 5) -> list[dict]:
    return paleta_pixels(cv2.resize(frame, (96, 54)).reshape(-1, 3), k)


def paleta_pixels(px, k: int = 5) -> list[dict]:
    pequeno = np.asarray(px, dtype=np.float32)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, labels, centros = cv2.kmeans(pequeno, k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    contagem = np.bincount(labels.flatten(), minlength=k)
    ordem = np.argsort(-contagem)
    res = []
    for i in ordem:
        b, g, r = [int(x) for x in centros[i]]
        res.append({"hex": f"#{r:02x}{g:02x}{b:02x}", "pct": round(100 * contagem[i] / contagem.sum(), 1)})
    return res


def extrair_frames(video: Path, cenas: list, duracao: float, fps_amostra: float,
                   pasta: Path, max_amostras: int = 240) -> tuple[list, list]:
    pasta_f = pasta / "frames"
    pasta_f.mkdir(exist_ok=True)
    cap = cv2.VideoCapture(str(video))

    # um frame representativo por cena (meio do plano)
    for c in cenas:
        f = frame_em(cap, (c["inicio"] + c["fim"]) / 2)
        if f is None:
            continue
        nome = pasta_f / f"cena{c['n']:03d}_{ts(c['inicio']).replace(':', 'm')}.jpg"
        cv2.imwrite(str(nome), f, [cv2.IMWRITE_JPEG_QUALITY, 88])
        c["frame"] = str(nome.relative_to(pasta))
        c["paleta"] = paleta(f)
        cinza = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        c["brilho"] = round(float(cinza.mean()), 1)
        c["contraste"] = round(float(cinza.std()), 1)

    # amostragem regular (para movimento, texto no ecrã, transições)
    passo = 1 / fps_amostra
    n = min(int(duracao / passo) + 1, max_amostras)
    if n == max_amostras:
        passo = duracao / n
    amostras = []
    for i in range(n):
        t = i * passo
        f = frame_em(cap, t)
        if f is None:
            continue
        amostras.append((t, f))
    cap.release()
    return cenas, amostras


def folhas_contacto(amostras: list, pasta: Path, colunas: int = 4, linhas: int = 4,
                    largura: int = 480) -> list[str]:
    pasta_s = pasta / "folhas"
    pasta_s.mkdir(exist_ok=True)
    por_folha = colunas * linhas
    caminhos = []
    try:
        fonte = ImageFont.truetype("DejaVuSans-Bold.ttf", 22)
    except OSError:
        fonte = ImageFont.load_default()
    for idx in range(0, len(amostras), por_folha):
        grupo = amostras[idx: idx + por_folha]
        h0, w0 = grupo[0][1].shape[:2]
        altura = int(largura * h0 / w0)
        folha = Image.new("RGB", (colunas * largura, math.ceil(len(grupo) / colunas) * altura), "black")
        for j, (t, f) in enumerate(grupo):
            img = Image.fromarray(cv2.cvtColor(f, cv2.COLOR_BGR2RGB)).resize((largura, altura))
            d = ImageDraw.Draw(img)
            d.rectangle([0, 0, 110, 30], fill=(0, 0, 0))
            d.text((6, 3), ts(t), fill=(255, 220, 0), font=fonte)
            folha.paste(img, ((j % colunas) * largura, (j // colunas) * altura))
        nome = pasta_s / f"folha{idx // por_folha + 1:02d}_{ts(grupo[0][0]).replace(':', 'm')}-{ts(grupo[-1][0]).replace(':', 'm')}.jpg"
        folha.save(nome, quality=85)
        caminhos.append(str(nome.relative_to(pasta)))
    return caminhos


# ------------------------------------------------------------------- 5. som
def extrair_audio(video: Path, pasta: Path) -> Path:
    wav = pasta / "audio.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(video), "-ac", "1", "-ar", "16000", str(wav)])
    return wav


def analisar_som(wav: Path) -> dict:
    import librosa

    y, sr = librosa.load(str(wav), sr=16000, mono=True)
    if y.size == 0:
        return {}
    tempo, batidas = librosa.beat.beat_track(y=y, sr=sr)
    batidas_t = librosa.frames_to_time(batidas, sr=sr).tolist()
    hop = 512
    rms = librosa.feature.rms(y=y, hop_length=hop)[0]
    db = librosa.amplitude_to_db(rms, ref=np.max(rms) + 1e-9)
    tempos = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)

    # volume por segundo
    volume = []
    for s in range(int(math.ceil(tempos[-1])) if len(tempos) else 0):
        m = (tempos >= s) & (tempos < s + 1)
        if m.any():
            volume.append({"t": s, "db": round(float(db[m].mean()), 1)})

    # silêncios (< -40 dB por >= 0.4 s)
    silencios, ini = [], None
    for t, v in zip(tempos, db):
        if v < -40 and ini is None:
            ini = t
        elif v >= -40 and ini is not None:
            if t - ini >= 0.4:
                silencios.append({"inicio": round(float(ini), 2), "fim": round(float(t), 2)})
            ini = None

    # picos de energia (impactos / drops)
    onset = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    lim = onset.mean() + 2.5 * onset.std()
    picos = librosa.frames_to_time(np.where(onset > lim)[0], sr=sr, hop_length=hop)
    picos_filtrados = []
    for p in picos:
        if not picos_filtrados or p - picos_filtrados[-1] > 0.5:
            picos_filtrados.append(round(float(p), 2))

    centroide = float(librosa.feature.spectral_centroid(y=y, sr=sr).mean())
    return {
        "bpm": round(float(np.atleast_1d(tempo)[0]), 1),
        "batidas": [round(b, 2) for b in batidas_t],
        "volume_por_segundo": volume,
        "silencios": silencios,
        "picos_energia": picos_filtrados[:60],
        "brilho_som_hz": round(centroide),
    }


def transcrever(wav: Path, modelo: str) -> dict:
    from faster_whisper import WhisperModel

    import librosa

    audio, _ = librosa.load(str(wav), sr=16000, mono=True)  # evita dependência de versão do PyAV
    m = WhisperModel(modelo, device="auto", compute_type="int8")
    segs, info = m.transcribe(audio, vad_filter=True, word_timestamps=False)
    linhas = [{"inicio": round(s.start, 2), "fim": round(s.end, 2), "texto": s.text.strip()} for s in segs]
    return {"lingua": info.language, "confianca_lingua": round(info.language_probability, 2), "segmentos": linhas}


# --------------------------------------------------------------- 6. cruzar
def cortes_na_batida(cenas: list, batidas: list, tolerancia: float = 0.12) -> dict:
    cortes = [c["inicio"] for c in cenas[1:]]
    if not cortes or not batidas:
        return {"cortes": len(cortes), "na_batida": 0, "pct": 0}
    b = np.array(batidas)
    na = sum(1 for c in cortes if np.min(np.abs(b - c)) <= tolerancia)
    return {"cortes": len(cortes), "na_batida": na, "pct": round(100 * na / len(cortes))}


# -------------------------------------------------------------- 7. relatório
def relatorio(dados: dict, pasta: Path):
    md = []
    i, m = dados["info"], dados["tecnico"]
    md.append(f"# Análise de vídeo — {i.get('title', i['fonte'])}\n")
    md.append(f"Fonte: {i['fonte']}  ")
    for k in ("uploader", "upload_date", "view_count", "like_count"):
        if k in i:
            md.append(f"{k}: {i[k]}  ")
    md.append("\n## Técnico")
    md.append(f"Duração {m['duracao_s']}s · {m['resolucao']} · {m['formato']} · {m['fps']} fps · áudio: {'sim' if m['tem_audio'] else 'não'}\n")

    e = dados["edicao"]
    md.append("## Edição (imagem)")
    md.append(f"- Planos: **{e['planos']}** · duração média **{e['plano_medio_s']}s** · mais curto {e['plano_min_s']}s · mais longo {e['plano_max_s']}s")
    md.append(f"- Cortes por minuto: **{e['cortes_por_minuto']}**")
    if dados.get("sincronia"):
        s = dados["sincronia"]
        md.append(f"- Cortes em cima da batida: **{s['na_batida']}/{s['cortes']} ({s['pct']}%)**")
    md.append(f"- Paleta global: {' '.join(c['hex'] for c in dados['paleta_global'])}\n")

    md.append("| # | início | dur. | brilho | contraste | cores dominantes | frame |")
    md.append("|---|---|---|---|---|---|---|")
    for c in dados["cenas"]:
        cores = " ".join(p["hex"] for p in c.get("paleta", [])[:3])
        md.append(f"| {c['n']} | {ts(c['inicio'])} | {c['duracao']}s | {c.get('brilho', '')} | {c.get('contraste', '')} | {cores} | {c.get('frame', '')} |")

    if dados.get("som"):
        s = dados["som"]
        md.append("\n## Som")
        md.append(f"- BPM estimado: **{s['bpm']}** · batidas detetadas: {len(s['batidas'])}")
        md.append(f"- Picos de energia (impactos/drops): {', '.join(ts(p) for p in s['picos_energia'][:20]) or '—'}")
        md.append(f"- Silêncios: {', '.join(ts(x['inicio']) + '→' + ts(x['fim']) for x in s['silencios'][:20]) or '—'}")
        md.append(f"- Brilho espectral médio: {s['brilho_som_hz']} Hz (alto = som brilhante/agressivo; baixo = grave/quente)")

    t = dados.get("transcricao")
    if t and t["segmentos"]:
        md.append(f"\n## Fala (língua: {t['lingua']}, confiança {t['confianca_lingua']})")
        for seg in t["segmentos"]:
            md.append(f"- `{ts(seg['inicio'])}` {seg['texto']}")
    elif t:
        md.append("\n## Fala\nSem fala detetada (só música/efeitos).")

    md.append("\n## Folhas de contacto (para ver)")
    for f in dados["folhas"]:
        md.append(f"- {f}")
    (pasta / "relatorio.md").write_text("\n".join(md), encoding="utf-8")


# ------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description="Eagle — análise completa de vídeo (imagem + som)")
    ap.add_argument("fonte")
    ap.add_argument("--fps", type=float, default=1.0, help="frames por segundo na amostragem (default 1)")
    ap.add_argument("--saida", default=None)
    ap.add_argument("--whisper", default="small", help="tiny|base|small|medium|large-v3")
    ap.add_argument("--sem-transcricao", action="store_true")
    a = ap.parse_args()

    base = Path(a.saida or "analises")
    pasta = base / slug(Path(a.fonte).stem if Path(a.fonte).exists() else a.fonte.split("/")[-1])
    pasta.mkdir(parents=True, exist_ok=True)

    print("1/6 a obter vídeo…")
    video, info = obter_video(a.fonte, pasta)
    print("2/6 metadados…")
    tec = metadados(video)
    print("3/6 a detetar cortes…")
    cenas = detetar_cenas(video, tec["duracao_s"])
    print("4/6 a extrair frames, paletas e folhas de contacto…")
    cenas, amostras = extrair_frames(video, cenas, tec["duracao_s"], a.fps, pasta)
    folhas = folhas_contacto(amostras, pasta)
    pal_global = paleta_pixels(np.concatenate([cv2.resize(f, (48, 27)).reshape(-1, 3) for _, f in amostras]), 6)

    duracoes = [c["duracao"] for c in cenas]
    edicao = {
        "planos": len(cenas),
        "plano_medio_s": round(float(np.mean(duracoes)), 2),
        "plano_min_s": round(min(duracoes), 2),
        "plano_max_s": round(max(duracoes), 2),
        "cortes_por_minuto": round((len(cenas) - 1) / max(tec["duracao_s"], 1) * 60, 1),
    }

    som, transc, sinc = None, None, None
    if tec["tem_audio"]:
        print("5/6 a analisar som…")
        wav = extrair_audio(video, pasta)
        som = analisar_som(wav)
        sinc = cortes_na_batida(cenas, som.get("batidas", []))
        if not a.sem_transcricao:
            print("6/6 a transcrever fala…")
            transc = transcrever(wav, a.whisper)

    dados = {"info": info, "tecnico": tec, "edicao": edicao, "cenas": cenas,
             "paleta_global": pal_global, "folhas": folhas, "som": som,
             "sincronia": sinc, "transcricao": transc}
    (pasta / "dados.json").write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    relatorio(dados, pasta)
    print(f"\n✅ Pronto: {pasta}/relatorio.md  ({len(cenas)} planos, {len(folhas)} folhas)")


if __name__ == "__main__":
    sys.exit(main())
