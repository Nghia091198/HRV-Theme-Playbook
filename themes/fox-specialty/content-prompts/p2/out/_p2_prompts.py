"""Build one scene prompt for the P2 batch and call the one-image CLI. No auto approval."""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST = ROOT / "manifest.json"
ITEMS = ROOT / "items.json"
BRAND = ROOT.parent / "p1" / "visual-spec.json"
CLI = Path(r"D:\Theme by claude\haravan-content-manager\scripts\generate-fox-image.mjs")
sys.stdout.reconfigure(encoding="utf-8")

AVOID = ("Avoid: people, hands, fingers, faces, arms, body parts, text, letters, numbers, logos, "
         "labels with writing, watermarks, brand marks, fake stamps, plastic-looking food, waxy pastry, "
         "CGI render look, oversaturated colours, HDR look, duplicated objects, floating objects, "
         "impossible reflections, harsh flash, cluttered background, orange colour cast, collage, "
         "split panels, Christmas trees, pine branches, dried-orange-and-cinnamon decorations, "
         "Christmas candles, snow, ornaments.")
FLARE_ROLES = ("hero", "open", "spread")


def build(item, sid):
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    spec = json.loads(ITEMS.read_text(encoding="utf-8"))[item]
    scene = manifest["scenes"][f"{item}/{sid}"]
    role = scene["role"]
    brand = json.loads(BRAND.read_text(encoding="utf-8"))["brand_world"]
    shot = "Vertical 4:5 single ecommerce photograph, one scene and one image."
    shot += {"hero": " Full product packshot.", "open": " Full arrangement in frame.", "spread": " Full arrangement in frame.",
             "texture": " Close material detail."}.get(role, " Object-only lifestyle still life.")
    cam = {"hero": "Full-frame 85mm f/8, product occupies 55-65 percent of frame; at least 10 percent clear margin on every side.",
           "texture": "Full-frame 100mm macro f/5.6; tight crop on the material is intended.",
           "open": "Full-frame 50mm f/8; at least 10 percent clear margin on every side.",
           "spread": "Full-frame 50mm f/8, camera pulled back; at least 10 percent clear margin on every side."}.get(role, "Full-frame 50mm f/2.8, natural depth of field.")
    packaging = f"Packaging: {spec['pk']}."
    if role == "hero":
        ref_line = ("Keep only the packaging material, colour and ribbon or band style from the reference; create the new background, surface, angle and props described above." if spec.get("reference") and sid == "hero" else "")
    else:
        ref_line = "Keep packaging shape, colour, material and ribbon identical to the approved hero reference; create the new scene described, not a copy of the reference composition."
    real = ("Only objects imply use or gifting; no people or body parts. Real food textures and natural irregularity, visible paper or linen fibres "
            "and one physically plausible soft shadow. Natural colour, soft contrast, slightly lifted shadows.")
    lines = [shot, spec["scenes"][sid], packaging, "Soft natural light from camera-left; one gentle shadow.", cam, real, ref_line, "", brand, "", AVOID]
    return manifest, scene, "\n".join(line for line in lines if line is not None) + "\n"


def run(item, sid, generate):
    manifest, scene, prompt = build(item, sid)
    if scene["qc_status"] == "APPROVED":
        raise SystemExit("Scene already approved")
    number = len(scene["attempts"]) + 1
    if number > 3:
        raise SystemExit("Three-attempt limit reached")
    spec = json.loads(ITEMS.read_text(encoding="utf-8"))[item]
    if scene["role"] == "hero":
        ref = Path(spec["reference"]) if spec.get("reference") and sid == "hero" else None
    else:
        hero = manifest["scenes"][f"{item}/hero"]
        if hero["qc_status"] != "APPROVED":
            raise SystemExit(f"New hero must pass QC first: {item}/hero")
        ref = Path(hero["path"])
    hint = os.environ.get("FOX_QC_HINT", "").strip()
    if hint:
        prompt += f"\nThe previous attempt was rejected because: {hint} Fix exactly that while keeping everything else specified above.\n"
    prompt_file = ROOT / "prompts" / item / f"{sid}-new.txt"
    prompt_file.parent.mkdir(parents=True, exist_ok=True)
    prompt_file.write_text(prompt, encoding="utf-8")
    raw = ROOT / "raw" / item / f"{sid}-new-try{number}.png"
    if raw.exists():
        raise SystemExit("Refusing to overwrite " + str(raw))
    model = "flare" if scene["role"] in FLARE_ROLES else "sunburst"
    cmd = ["node", str(CLI), "--model", model, "--prompt-file", str(prompt_file)]
    if ref:
        cmd += ["--reference", str(ref)]
    cmd += ["--output", str(raw), "--retries", "0"]
    if not generate:
        cmd.append("--dry-run")
    print("Scene", item, sid, "attempt", number, "reference", ref, "output", raw, flush=True)
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("dry-run", "generate"):
        raise SystemExit("usage: _p2_prompts.py dry-run|generate ITEM SCENE")
    run(sys.argv[2], sys.argv[3], sys.argv[1] == "generate")
