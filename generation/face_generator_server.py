import threading
import uuid
from pathlib import Path

import torch
from diffusers import AutoPipelineForText2Image, LCMScheduler
from flask import Flask, request, send_from_directory
from flask_cors import CORS


MODEL_ID = "Lykon/dreamshaper-8-lcm"
DEFAULT_PROMPT = (
    "Ultra close-up portrait of a male, South Indian, light brown skin, short black hair, "
    "detailed eyes, realistic skin texture, high-resolution, trimmed around the face, "
    "no torso, clean background, studio lighting"
)
DEFAULT_NEGATIVE_PROMPT = (
    "blurry, low quality, deformed face, extra eyes, extra nose, extra mouth, bad anatomy, "
    "cropped, duplicate, disfigured, unrealistic skin, painting, cartoon, illustration"
)
DEFAULT_HEIGHT = 512
DEFAULT_WIDTH = 512
DEFAULT_STEPS = 8
DEFAULT_GUIDANCE_SCALE = 2.0

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "generated"
OUTPUT_DIR.mkdir(exist_ok=True)

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
DTYPE = torch.float16 if DEVICE == "cuda" else torch.float32

print(f"Loading {MODEL_ID} on {DEVICE} with dtype={DTYPE}...")
pipe = AutoPipelineForText2Image.from_pretrained(
    MODEL_ID,
    torch_dtype=DTYPE,
    use_safetensors=True,
)
pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
pipe = pipe.to(DEVICE)

if DEVICE == "cuda":
    pipe.enable_attention_slicing()

generation_lock = threading.Lock()

app = Flask(__name__)
CORS(app)


def clamp_int(value: int, low: int, high: int) -> int:
    return max(low, min(high, value))


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model": MODEL_ID,
        "device": DEVICE,
        "output_dir": str(OUTPUT_DIR),
    }, 200


@app.post("/generate")
def generate():
    data = request.get_json(silent=True) or {}
    prompt = str(data.get("prompt", "")).strip() or DEFAULT_PROMPT
    negative_prompt = str(data.get("negative_prompt", "")).strip() or DEFAULT_NEGATIVE_PROMPT
    steps = clamp_int(int(data.get("steps", DEFAULT_STEPS)), 4, 12)
    guidance_scale = float(data.get("guidance_scale", DEFAULT_GUIDANCE_SCALE))
    height = clamp_int(int(data.get("height", DEFAULT_HEIGHT)), 256, 768)
    width = clamp_int(int(data.get("width", DEFAULT_WIDTH)), 256, 768)
    seed = int(data.get("seed", torch.randint(0, 2**31 - 1, (1,)).item()))

    if not generation_lock.acquire(blocking=False):
        return {"error": "Server busy. Try again in a few seconds."}, 429

    try:
        generator = torch.Generator(device=DEVICE).manual_seed(seed)

        with torch.inference_mode():
            if DEVICE == "cuda":
                with torch.autocast(device_type="cuda", dtype=torch.float16):
                    result = pipe(
                        prompt=prompt,
                        negative_prompt=negative_prompt,
                        num_inference_steps=steps,
                        guidance_scale=guidance_scale,
                        height=height,
                        width=width,
                        generator=generator,
                    )
            else:
                result = pipe(
                    prompt=prompt,
                    negative_prompt=negative_prompt,
                    num_inference_steps=steps,
                    guidance_scale=guidance_scale,
                    height=height,
                    width=width,
                    generator=generator,
                )

        image = result.images[0]
        filename = f"{uuid.uuid4()}.png"
        output_path = OUTPUT_DIR / filename
        image.save(output_path)

        return {
            "message": "Image generated successfully.",
            "prompt": prompt,
            "seed": seed,
            "steps": steps,
            "guidance_scale": guidance_scale,
            "file_name": filename,
            "file_path": str(output_path),
            "image_url": f"http://127.0.0.1:8000/images/{filename}",
        }, 200
    except Exception as exc:
        return {"error": str(exc)}, 500
    finally:
        generation_lock.release()


@app.get("/images/<path:filename>")
def serve_image(filename: str):
    return send_from_directory(OUTPUT_DIR, filename)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
