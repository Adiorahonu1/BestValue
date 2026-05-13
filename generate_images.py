#!/usr/bin/env python3
"""
Generate landing page images for Best Value Healthcare via KIE.ai GPT-4o Image API.
Endpoints:
  POST /api/v1/gpt4o-image/generate
  GET  /api/v1/gpt4o-image/record-info
"""

import json, time, requests
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

API_BASE = "https://api.kie.ai/api/v1"
SUBMIT_URL = f"{API_BASE}/gpt4o-image/generate"
POLL_URL = f"{API_BASE}/gpt4o-image/record-info"

def load_key():
    env_path = "/Users/macbook/Documents/new workflows/.env"
    with open(env_path) as f:
        for line in f:
            if line.startswith("KIE_AI_API_KEY="):
                return line.strip().split("=", 1)[1].strip("'\"")
    raise RuntimeError("KIE_AI_API_KEY not found in .env")

API_KEY = load_key()
HEADERS = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}

def submit(name, prompt, size):
    payload = {
        "prompt": prompt,
        "size": size,
        "isEnhance": False,
        "enableFallback": True,
        "fallbackModel": "GPT_IMAGE_1",
    }
    r = requests.post(SUBMIT_URL, headers=HEADERS, json=payload).json()
    if r.get("code") != 200:
        raise RuntimeError(f"[{name}] submit failed: {r}")
    task_id = r["data"]["taskId"]
    print(f"[{name}] submitted: {task_id}")
    return task_id

def poll(name, task_id, max_attempts=90, interval=5):
    for attempt in range(max_attempts):
        time.sleep(interval)
        r = requests.get(POLL_URL, headers=HEADERS, params={"taskId": task_id}).json()
        data = r.get("data") or {}
        status = data.get("status", "").upper()
        progress = data.get("progress", "0")
        if status == "SUCCESS":
            urls = (data.get("response") or {}).get("resultUrls", [])
            if urls:
                print(f"[{name}] ✓ done: {urls[0]}")
                return urls[0]
            raise RuntimeError(f"[{name}] success but no urls: {data}")
        if status in ("CREATE_TASK_FAILED", "GENERATE_FAILED"):
            raise RuntimeError(f"[{name}] failed: {data}")
        if attempt % 4 == 0:
            print(f"[{name}] poll {attempt+1}: {status or 'INIT'} ({progress})")
    raise TimeoutError(f"[{name}] timed out")

def download(url, dest):
    r = requests.get(url, timeout=60)
    r.raise_for_status()
    dest.write_bytes(r.content)
    print(f"  saved → {dest.name} ({len(r.content)//1024} KB)")

JOBS = [
    {
        "name": "facility_hero",
        "filename": "facility-hero.jpg",
        "size": "4:3",
        "prompt": (
            "A warm, candid documentary-style photo inside a modern senior care facility. "
            "A diverse team of three credentialed nurses in clean teal and white scrubs "
            "stand together in a bright, sunlit common room with large windows. "
            "One nurse is reviewing a tablet, another is mid-conversation, a third is smiling at the camera. "
            "Soft natural light, warm cream walls, hints of soft teal accents. "
            "Hopeful, professional, premium healthcare brand aesthetic. "
            "Shallow depth of field, shot on a Sony A7 with a 50mm prime, color graded warm and clean. "
            "Absolutely no text, no logos, no watermarks."
        ),
    },
    {
        "name": "nurse_maria",
        "filename": "nurse-maria.jpg",
        "size": "1:1",
        "prompt": (
            "A professional studio headshot of a 30 year old Latina female CNA nurse, "
            "warm friendly genuine smile, dark hair pulled back, wearing clean teal scrubs. "
            "Soft natural light from the left, blurred neutral cream studio background. "
            "Eyes connecting confidently with the camera. "
            "Premium editorial healthcare photography. "
            "No text, no logos, no watermarks."
        ),
    },
    {
        "name": "nurse_denise",
        "filename": "nurse-denise.jpg",
        "size": "1:1",
        "prompt": (
            "A professional studio headshot of a 35 year old African American female LVN nurse, "
            "kind confident smile, short natural curly hair, wearing navy blue scrubs. "
            "Soft window light, slightly out of focus warm off-white background. "
            "Direct eye contact, calm professional energy. "
            "Premium editorial healthcare photography. "
            "No text, no logos, no watermarks."
        ),
    },
    {
        "name": "nurse_james",
        "filename": "nurse-james.jpg",
        "size": "1:1",
        "prompt": (
            "A professional studio headshot of a 40 year old Asian American male RN nurse, "
            "warm trustworthy smile, short well groomed black hair, wearing teal scrubs with a stethoscope. "
            "Even soft studio lighting, blurred neutral light gray background. "
            "Direct eye contact, kind and reassuring expression. "
            "Premium editorial healthcare photography. "
            "No text, no logos, no watermarks."
        ),
    },
]

def run_job(job, out_dir):
    task_id = submit(job["name"], job["prompt"], job["size"])
    url = poll(job["name"], task_id)
    dest = out_dir / job["filename"]
    download(url, dest)
    return job["name"], dest.name, url

def main():
    out_dir = Path(__file__).parent / "images"
    out_dir.mkdir(exist_ok=True)

    print(f"Submitting {len(JOBS)} jobs to GPT-4o Image API...\n")
    results = []
    with ThreadPoolExecutor(max_workers=len(JOBS)) as ex:
        futures = {ex.submit(run_job, j, out_dir): j["name"] for j in JOBS}
        for fut in as_completed(futures):
            name = futures[fut]
            try:
                results.append(fut.result())
            except Exception as e:
                print(f"ERROR [{name}]: {e}")
                results.append((name, None, str(e)))

    print("\n── Summary ──")
    for name, file, url in results:
        print(f"  {name}: {file or 'FAILED'}")
    return results

if __name__ == "__main__":
    main()
