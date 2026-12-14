"""Regenerate public/light-cues.js from the local playlist with FFmpeg, NumPy and SciPy.

This is an offline authoring utility. It never alters a recording. New tracks
get the default gold lighting until assigned a palette in public/tree-show.js.
"""
import base64
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess

import numpy as np
from scipy.ndimage import gaussian_filter1d, median_filter
from scipy.signal import find_peaks, windows

ROOT = Path(__file__).resolve().parents[1] / "public"
BANDS = [(2, 9), (9, 21), (21, 42), (42, 84), (84, 150), (150, 220), (220, 348)]


def spectrum(track):
    path = (ROOT / track["src"]).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file():
        raise ValueError(f"Expected a local recording in public for {track['id']}")
    pcm = subprocess.check_output([
        "ffmpeg", "-loglevel", "error", "-threads", "1", "-i", str(path),
        "-vn", "-ac", "1", "-ar", "12000", "-f", "f32le", "-"
    ])
    audio = np.frombuffer(pcm, np.float32)
    if abs(len(audio) / 12000 - track["durationSeconds"]) >= 2:
        raise ValueError(f"Check playlist duration for {track['id']}")
    # Center a 60 ms window on each 20 ms tick. Limit the FFT working set.
    frames = np.lib.stride_tricks.sliding_window_view(np.pad(audio, (360, 360)), 720)[::240]
    win = windows.hann(720, sym=False).astype("f")
    bands = []
    for i in range(0, len(frames), 800):
        spec = abs(np.fft.rfft(frames[i:i+800] * win, axis=-1))
        rms = [np.sqrt(np.mean(spec[:, a:b]**2, axis=1)) for a, b in BANDS]
        bands.append(np.stack(rms, axis=-1))
    return np.vstack(bands)


def measure(track):
    mag = spectrum(track)
    db = 20 * np.log10(np.linalg.norm(mag, axis=1) + .0001)
    low, high = np.quantile(db, [.07, .96])
    floor = max(low - 4, high - 30)
    level = np.clip((gaussian_filter1d(db, 6) - floor) / (high - floor + .1), 0, 1)
    # Positive spectral flux catches piano, sleigh bells and bass independently.
    norm = np.log1p(9 * mag / (np.percentile(mag, 90, axis=0) + .00001))
    attacks = np.maximum(0, norm[2:] - norm[:-2])
    flux = np.pad(gaussian_filter1d(attacks.sum(axis=1), 1), (1, 1))
    prominent = np.maximum(0, flux - median_filter(flux, 25) * .75)
    peaks, _ = find_peaks(prominent, distance=13, prominence=np.quantile(prominent, .83) * .43)
    peaks = peaks[(level[peaks] > .012) & (prominent[peaks] > .045)]
    scale = max(.001, np.quantile(prominent[peaks], .97)) if peaks.size else 1

    # Each pair has one delta byte, two bits of frequency band, six of strength.
    # A zero second byte extends a gap longer than 255 ticks without a pulse.
    encoded = bytearray()
    previous = 0
    for frame in peaks:
        delta = int(frame) - previous
        while delta > 255:
            encoded.extend([255, 0])
            delta -= 255
        part = attacks[frame-1]
        band = int(np.argmax([part[0], np.mean(part[1:3]), np.mean(part[3:5]), np.mean(part[5:])]))
        strength = min(1, prominent[frame] / scale)**.63
        encoded.extend([delta, (band << 6) + max(1, round(63 * strength))])
        previous = int(frame)
    energy = bytes(np.round(255 * level[::25]).astype("uint8"))
    return track["id"], [base64.b64encode(buf).decode() for buf in (encoded, energy)]


if __name__ == "__main__":
    source = (ROOT / "playlist.js").read_text(encoding="utf-8")
    tracks = json.loads(source[source.index("["):source.rindex("]")+1])
    with ThreadPoolExecutor(max_workers=3) as pool:
        data = dict(pool.map(measure, tracks))
    if len(data) != len(tracks):
        raise ValueError("Recording IDs must be unique")
    heading = (f"// Measured from the {len(tracks)} final classroom recordings. "
               "Per ID: delta/attack pairs at 50 Hz, then intensity at 2 Hz.\n")
    (ROOT / "light-cues.js").write_text(
        heading + "window.GRIZZLY_LIGHT_CUES = " + json.dumps(data, indent=2) + ";\n",
        encoding="utf-8"
    )
