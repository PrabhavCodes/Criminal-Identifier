import argparse
from pathlib import Path

import torch
from diffusers import AutoPipelineForText2Image, LCMScheduler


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


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Fast face generation with DreamShaper 8 LCM.")
    parser.add_argument("--prompt", default=DEFAULT_PROMPT, help="Text prompt for the face image.")
    parser.add_argument(
        "--negative-prompt",
        default=DEFAULT_NEGATIVE_PROMPT,
        help="Negative prompt to reduce artifacts.",
    )
    parser.add_argument("--steps", type=int, default=10, help="Inference steps. Recommended: 6-12.")
    parser.add_argument("--guidance-scale", type=float, default=2.0, help="CFG guidance scale.")
    parser.add_argument("--height", type=int, default=512, help="Output height in pixels.")
    parser.add_argument("--width", type=int, default=512, help="Output width in pixels.")
    parser.add_argument("--seed", type=int, default=42, help="Random seed for reproducibility.")
    parser.add_argument(
        "--output",
        default="generated_fast.png",
        help="Output image path. Defaults to generated_fast.png in the project folder.",
    )
    return parser


def main() -> None:
    args = build_parser().parse_args()
    device = "cuda" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device == "cuda" else torch.float32

    print(f"Loading {MODEL_ID} on {device} with dtype={dtype}...")
    pipe = AutoPipelineForText2Image.from_pretrained(
        MODEL_ID,
        torch_dtype=dtype,
        use_safetensors=True,
    )
    pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
    pipe = pipe.to(device)

    if device == "cuda":
        pipe.enable_attention_slicing()

    generator = torch.Generator(device=device).manual_seed(args.seed)

    print("Generating image...")
    image = pipe(
        prompt=args.prompt,
        negative_prompt=args.negative_prompt,
        num_inference_steps=args.steps,
        guidance_scale=args.guidance_scale,
        height=args.height,
        width=args.width,
        generator=generator,
    ).images[0]

    output_path = Path(args.output).expanduser().resolve()
    image.save(output_path)
    print(f"Saved image to {output_path}")


if __name__ == "__main__":
    main()
