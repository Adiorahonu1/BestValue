#!/usr/bin/env python3
"""Generate conversion-focused lifestyle/action nurse photos."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import generate_images as g

NEW_JOBS = [
    {
        "name": "benefit_schedule",
        "filename": "benefit-schedule.jpg",
        "size": "3:2",
        "prompt": (
            "A candid lifestyle photo of a smiling Latina female nurse in clean teal scrubs "
            "checking her smartphone in a bright modern hospital hallway. "
            "She is mid-scroll, looking at a shift schedule. "
            "Soft warm daylight from windows behind her, slightly out of focus background. "
            "Hopeful confident energy, premium healthcare brand photography. "
            "Shallow depth of field, shot on a Sony A7 with a 50mm prime. "
            "No text on the phone, no logos, no watermarks."
        ),
    },
    {
        "name": "benefit_pay",
        "filename": "benefit-pay.jpg",
        "size": "3:2",
        "prompt": (
            "A candid lifestyle photo of a happy African American male nurse in navy blue scrubs, "
            "looking at his smartphone with a relieved satisfied smile, "
            "as if he just saw a payment notification. "
            "Outside a clean modern healthcare building, soft golden hour natural light. "
            "Aspirational, warm, premium healthcare brand photography. "
            "Shallow depth of field, blurred warm background. "
            "No text visible on phone, no logos, no watermarks."
        ),
    },
    {
        "name": "benefit_alerts",
        "filename": "benefit-alerts.jpg",
        "size": "3:2",
        "prompt": (
            "A candid lifestyle photo of a focused young white female nurse in teal scrubs "
            "holding her smartphone, reacting with a small excited smile to a push notification. "
            "Bright modern hospital break room background, slightly out of focus. "
            "Soft natural daylight, warm clean color grading. "
            "Energetic, fresh, premium healthcare brand photography. "
            "No text on phone, no logos, no watermarks."
        ),
    },
    {
        "name": "life_patient",
        "filename": "life-patient.jpg",
        "size": "3:2",
        "prompt": (
            "A warm candid documentary photo of an Asian female nurse in teal scrubs "
            "kneeling next to an elderly patient seated in a cream armchair, "
            "smiling gently and talking with the patient. "
            "Bright sunlit senior care facility common room, soft warm window light. "
            "Tender hopeful caring moment, premium healthcare brand photography. "
            "Shallow depth of field, no text, no logos, no watermarks."
        ),
    },
    {
        "name": "life_team",
        "filename": "life-team.jpg",
        "size": "3:2",
        "prompt": (
            "A candid documentary photo of two diverse nurses, one Black male and one Latina female, "
            "both in matching teal scrubs, laughing together in a bright modern hospital break room. "
            "Genuine joy, real connection, casual leaning against a counter. "
            "Soft natural daylight from large windows, warm clean color grading. "
            "Community and camaraderie, premium healthcare brand photography. "
            "Shallow depth of field, no text, no logos, no watermarks."
        ),
    },
    {
        "name": "life_action",
        "filename": "life-action.jpg",
        "size": "3:2",
        "prompt": (
            "A confident documentary photo of a mid 30s male nurse with short dark hair "
            "in navy blue scrubs with a stethoscope, walking briskly through a bright modern "
            "healthcare facility hallway, looking forward with a focused calm expression. "
            "Soft motion blur in the background, warm natural daylight from windows. "
            "Capable trustworthy energy, premium healthcare brand photography. "
            "Cinematic shallow depth of field, no text, no logos, no watermarks."
        ),
    },
]

def main():
    out_dir = Path(__file__).parent / "images"
    out_dir.mkdir(exist_ok=True)
    print(f"Submitting {len(NEW_JOBS)} new lifestyle/action jobs to GPT-4o Image API...\n")
    results = []
    with ThreadPoolExecutor(max_workers=len(NEW_JOBS)) as ex:
        futures = {ex.submit(g.run_job, j, out_dir): j["name"] for j in NEW_JOBS}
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

if __name__ == "__main__":
    main()
