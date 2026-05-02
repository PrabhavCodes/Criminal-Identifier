import os
import json
import shutil

from flask import Flask, request, jsonify
from flask_cors import CORS

# ---- Face similarity imports ----
import torch
from facenet_pytorch import MTCNN, InceptionResnetV1
from PIL import Image
import numpy as np
from scipy.spatial.distance import cosine

# ==========================
# CONFIG PATHS
# ==========================

METADATA_PATH = (
    r"C:\Users\prabh\code\CrimeSuspect\ComparisonModel\extract_and_gen"
    r"\images_metadata_keys_fixed_with_area.json"
)

IMAGES_DIR = (
    r"C:\Users\prabh\code\CrimeSuspect\ComparisonModel\extract_and_gen\aligned_faces_subset"
)

STORAGE_ROOT = r"C:\Users\prabh\code\CrimeSuspect\storage"
os.makedirs(STORAGE_ROOT, exist_ok=True)

SIMILARITY_THRESHOLD = 0.5 # user can override via request

# ==========================
# FACE SIMILARITY MODEL
# ==========================

device = "cuda" if torch.cuda.is_available() else "cpu"
print("Using device:", device)

mtcnn = MTCNN(image_size=160, margin=20, device=device)
facenet_model = InceptionResnetV1(pretrained="vggface2").eval().to(device)


def get_embedding(path: str):
    try:
        img = Image.open(path).convert("RGB")
    except Exception as e:
        print(f"❌ Failed to open image {path}: {e}")
        return None

    face = mtcnn(img)

    if face is None:
        print(f"⚠ No face detected → {path}")
        return None

    face = face.unsqueeze(0).to(device)
    with torch.no_grad():
        emb = facenet_model(face).detach().cpu().numpy()[0]

    emb = emb / np.linalg.norm(emb)
    return emb


def compare_paths(img1: str, img2: str):
    e1 = get_embedding(img1)
    e2 = get_embedding(img2)
    if e1 is None or e2 is None:
        return None
    return 1 - cosine(e1, e2)

# ==========================
# HELPERS: METADATA / FILTERING
# ==========================

def load_metadata():
    print("Loading metadata:", METADATA_PATH)
    if not os.path.exists(METADATA_PATH):
        raise FileNotFoundError(f"Metadata file missing → {METADATA_PATH}")

    with open(METADATA_PATH, "r", encoding="utf-8") as f:
        records = json.load(f)
    return records if isinstance(records, list) else [records]


def make_area_dir(state: str, region: str, pincode: str) -> str:
    safe_state = state.replace(" ", "_")
    safe_region = region.replace(" ", "_")
    pincode_norm = str(pincode).strip()
    dest_dir = os.path.join(STORAGE_ROOT, f"{safe_state}_{safe_region}_{pincode_norm}")
    os.makedirs(dest_dir, exist_ok=True)
    return dest_dir


def filter_and_move_images(state: str, region: str, pincode: str):
    all_records = load_metadata()

    state_norm = state.strip().lower()
    region_norm = region.strip().lower()
    pincode_norm = str(pincode).strip()

    matched_files = []
    dest_dir = make_area_dir(state, region, pincode)

    for rec in all_records:
        rec_state = str(rec.get("state", "")).strip().lower()
        rec_region = str(rec.get("region", "")).strip().lower()
        rec_pincode = str(rec.get("pincode", "")).strip()

        if rec_state == state_norm and rec_region == region_norm and rec_pincode == pincode_norm:
            filename = rec.get("filename")
            if not filename:
                continue

            src_path = os.path.join(IMAGES_DIR, filename)
            dst_path = os.path.join(dest_dir, filename)

            if not os.path.isfile(src_path):
                print(f"⚠ Missing src file {src_path}")
                continue

            shutil.copy2(src_path, dst_path)  # KEEP original image

            matched_files.append(
                {
                    "image_no": rec.get("image_no"),
                    "filename": filename,
                    "stored_in": dst_path,
                }
            )

    return dest_dir, matched_files


def ensure_area_images(state: str, region: str, pincode: str):
    dest_dir = make_area_dir(state, region, pincode)

    files = [f for f in os.listdir(dest_dir) if f.lower().endswith(("png", "jpg", "jpeg"))]

    if not files:
        dest_dir, _ = filter_and_move_images(state, region, pincode)
        files = [f for f in os.listdir(dest_dir) if f.lower().endswith(("png", "jpg", "jpeg"))]

    return dest_dir, files


def run_similarity_search(query_image_path: str, state: str, region: str, pincode: str, threshold: float):
    if not os.path.isfile(query_image_path):
        return {"error": f"Query image missing → {query_image_path}", "matches": []}

    query_emb = get_embedding(query_image_path)
    if query_emb is None:
        return {"error": "No face in query image", "matches": []}

    dest_dir, file_names = ensure_area_images(state, region, pincode)

    matches = []

    for fname in file_names:
        suspect_path = os.path.join(dest_dir, fname)
        emb = get_embedding(suspect_path)
        if emb is None:
            continue

        score = float(1 - cosine(query_emb, emb))

        # 🔍 Debug Print
        print(f"Comparing → {fname} | Similarity: {score:.4f} | Threshold: {threshold}")

        if score >= threshold:
            matches.append(
                {
                    "filename": fname,
                    "full_path": suspect_path,
                    "similarity": score,
                    "threshold_used": threshold
                }
            )

    matches.sort(key=lambda x: x["similarity"], reverse=True)
    return {"error": None, "matches": matches, "dest_dir": dest_dir}

# ==========================
# FLASK SERVER
# ==========================

app = Flask(__name__)
CORS(app)


@app.route("/ping", methods=["GET"])
def ping():
    return jsonify({"status": "ok"})


@app.route("/filter_images_by_area", methods=["POST"])
def filter_images_by_area():
    data = request.get_json() or {}
    state = data.get("state", "").strip()
    region = data.get("region", "").strip()
    pincode = data.get("pincode", "").strip()

    if not (state and region and pincode):
        return jsonify({"error": "State, region, pincode required"}), 400

    dest_dir, moved = filter_and_move_images(state, region, pincode)
    return jsonify({"destination_directory": dest_dir, "stored_count": len(moved), "files": moved})


@app.route("/match_by_area", methods=["POST"])
def match_by_area():
    try:
        data = request.get_json() or {}

        state = data.get("state", "").strip()
        region = data.get("region", "").strip()
        pincode = data.get("pincode", "").strip()
        query_image_path = data.get("query_image_path", "").strip()
        threshold = SIMILARITY_THRESHOLD

        if not (state and region and pincode and query_image_path):
            return jsonify({"error": "Missing required fields"}), 400

        result = run_similarity_search(query_image_path, state, region, pincode, threshold)

        if result["error"]:
            return jsonify({**result, "threshold": threshold}), 400

        return jsonify({
            "error": None,
            "destination_directory": result["dest_dir"],
            "threshold": threshold,
            "match_count": len(result["matches"]),
            "matches": result["matches"],
        }), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Server error: {e}", "matches": []}), 500
from flask import send_file

from flask import send_file, make_response

from flask import send_file, make_response, request, jsonify
import os

@app.route("/get_image", methods=["GET", "OPTIONS"])
def get_image():
    # Handle CORS preflight
    if request.method == "OPTIONS":
        response = make_response()
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Methods'] = 'GET, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
        return response
    
    try:
        # Get the full path from query parameter
        full_path = request.args.get('path', '').strip()
        
        print(f"🔍 Requested path: {full_path}")
        
        if not full_path:
            return jsonify({"error": "Path parameter missing"}), 400
        
        # Normalize path for Windows
        full_path = os.path.normpath(full_path)
        print(f"🔍 Normalized path: {full_path}")
        
        if not os.path.exists(full_path):
            print(f"❌ File not found: {full_path}")
            return jsonify({"error": f"Image not found: {full_path}"}), 404
        
        # Security: Ensure path is within STORAGE_ROOT
        abs_path = os.path.abspath(full_path)
        abs_storage = os.path.abspath(STORAGE_ROOT)
        
        if not abs_path.startswith(abs_storage):
            print(f"⚠️ Security violation: {abs_path} not in {abs_storage}")
            return jsonify({"error": "Invalid path"}), 403
        
        print(f"✅ Serving file: {abs_path}")
        
        # Determine mimetype
        ext = os.path.splitext(full_path)[1].lower()
        mimetype = 'image/jpeg' if ext in ['.jpg', '.jpeg'] else 'image/png'
        
        response = make_response(send_file(abs_path, mimetype=mimetype))
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Cache-Control'] = 'public, max-age=3600'
        
        return response
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"❌ Error serving image: {e}")
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("🚀 Similarity server running → http://127.0.0.1:8001")
    app.run(host="127.0.0.1", port=8001, debug=False)
