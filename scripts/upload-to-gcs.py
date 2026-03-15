"""
Upload telegram-data media to Google Cloud Storage and update telegram-media.json paths.
Usage: python3 scripts/upload-to-gcs.py
"""

import os
import json
import sys
from pathlib import Path
from google.cloud import storage

BUCKET_NAME = "pinterest-temporary-bucket"
GCS_PREFIX = "telegram-data"
LOCAL_DIR = Path(__file__).parent.parent / "public" / "telegram-data"
MEDIA_JSON = Path(__file__).parent.parent / "data" / "telegram-media.json"
PUBLIC_URL_BASE = f"https://storage.googleapis.com/{BUCKET_NAME}/{GCS_PREFIX}"

def upload_all():
    client = storage.Client(project="amazon-beauty-review")
    bucket = client.bucket(BUCKET_NAME)

    # Collect all files to upload
    all_files = list(LOCAL_DIR.rglob("*"))
    media_files = [f for f in all_files if f.is_file() and not f.name.endswith("result.json")]

    print(f"Uploading {len(media_files)} files to gs://{BUCKET_NAME}/{GCS_PREFIX}/...")

    for i, local_path in enumerate(media_files):
        rel_path = local_path.relative_to(LOCAL_DIR)
        blob_name = f"{GCS_PREFIX}/{rel_path.as_posix()}"
        blob = bucket.blob(blob_name)

        if blob.exists():
            if (i + 1) % 50 == 0:
                print(f"  [{i+1}/{len(media_files)}] skipping {rel_path} (already exists)")
            continue

        # Set content type
        suffix = local_path.suffix.lower()
        content_type = (
            "image/jpeg" if suffix in (".jpg", ".jpeg") else
            "image/webp" if suffix == ".webp" else
            "video/mp4" if suffix == ".mp4" else
            "image/jpeg"
        )

        blob.upload_from_filename(str(local_path), content_type=content_type)

        if (i + 1) % 20 == 0 or (i + 1) == len(media_files):
            print(f"  [{i+1}/{len(media_files)}] uploaded {rel_path}")

    print("\nUpload complete. Updating telegram-media.json paths...")

    # Update paths in telegram-media.json
    with open(MEDIA_JSON, encoding="utf-8") as f:
        data = json.load(f)

    def replace_path(p: str) -> str:
        # /telegram-data/feast-main/photos/photo_1@... → GCS URL
        if p.startswith("/telegram-data/"):
            rel = p[len("/telegram-data/"):]
            return f"{PUBLIC_URL_BASE}/{rel}"
        return p

    for feast_data in data.values():
        for station in feast_data["stations"].values():
            station["photos"] = [replace_path(p) for p in station["photos"]]
            station["videos"] = [replace_path(v) for v in station["videos"]]

    with open(MEDIA_JSON, "w") as f:
        json.dump(data, f, indent=2)

    print(f"Updated {MEDIA_JSON}")
    print(f"\nAll done! Media is live at {PUBLIC_URL_BASE}/...")
    print("\nNext steps:")
    print("  1. Make bucket public: go to GCS console → Permissions → add allUsers as Storage Object Viewer")
    print("  2. Remove local media: rm -rf public/telegram-data")
    print("  3. Deploy to Vercel: vercel --prod")

if __name__ == "__main__":
    upload_all()
