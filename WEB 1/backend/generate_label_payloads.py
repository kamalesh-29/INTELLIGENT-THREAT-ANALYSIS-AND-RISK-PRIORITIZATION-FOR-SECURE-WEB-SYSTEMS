"""
Safe label discovery and sender generator for the attack prediction API.

This script probes the `/predict` endpoint with only numeric feature vectors
to discover up to N distinct model labels (no attack strings or payloads).
When it finds a label it saves the example payload and emits a small
helper module `label_attack_senders.py` containing functions that send
those example payloads to `/predict`.

Run while the backend is running (python generate_label_payloads.py).
"""
import itertools
import json
import time
from pathlib import Path

import requests

API = "http://127.0.0.1:8000/predict"
OUT_JSON = Path("label_payloads.json")
OUT_MODULE = Path("label_attack_senders.py")


def send_sample(payload):
    try:
        r = requests.post(API, json=payload, timeout=5)
        return r.json()
    except Exception as e:
        return {"error": str(e)}


def sanitize_name(name: str) -> str:
    # make a safe python identifier for the label
    s = name.lower().strip()
    s = ''.join(c if c.isalnum() else '_' for c in s)
    if s and s[0].isdigit():
        s = '_' + s
    return s or 'label'


def main():
    # numeric ranges only (safe)
    request_lengths = [50, 200, 800, 2000, 5000]
    num_special_chars = [0, 2, 8, 20, 40]
    num_params = [0, 1, 3, 8, 15]
    failed_logins = [0, 1, 3, 8, 20]
    ips = ["127.0.0.1", "192.168.1.101", "10.0.0.5"]

    combos = list(itertools.product(request_lengths, num_special_chars, num_params, failed_logins, ips))

    print(f"Probing {len(combos)} numeric combinations (safe)...")

    found = {}

    for i, (rl, sc, np_, fl, ip) in enumerate(combos, 1):
        payload = {
            "request_length": rl,
            "num_special_chars": sc,
            "num_params": np_,
            "failed_logins": fl,
            "ip": ip,
        }

        resp = send_sample(payload)
        label = resp.get("prediction") if isinstance(resp, dict) else None

        if label and label not in found:
            print(f"Discovered label: {label} (example index {i})")
            found[label] = payload

        if len(found) >= 7:
            break

        if i % 50 == 0:
            print(f"Checked {i}/{len(combos)} combos — found {len(found)} labels so far")

        time.sleep(0.02)

    if not found:
        print("No labels discovered — check that the backend is running and reachable at", API)
        return

    # save mapping
    OUT_JSON.write_text(json.dumps(found, indent=2))
    print(f"Saved {len(found)} label examples to {OUT_JSON}")

    # generate helper module
    lines = [
        '"""Auto-generated helper to send example payloads to /predict.',
        'Do NOT use this to send exploit strings — these are numeric examples only.',
        '"""',
        'import requests',
        '',
        f'API = "{API}"',
        '',
    ]

    for label, payload in found.items():
        fn_name = f"send_for_{sanitize_name(label)}"
        lines.append(f'def {fn_name}(timeout=5):')
        lines.append(f'    """Send example payload for label: {label} and return response.json()"""')
        lines.append(f'    payload = {json.dumps(payload)}')
        lines.append('    try:')
        lines.append('        r = requests.post(API, json=payload, timeout=timeout)')
        lines.append('        return r.json()')
        lines.append('    except Exception as e:')
        lines.append('        return {"error": str(e)}')
        lines.append('')

    OUT_MODULE.write_text('\n'.join(lines))
    print(f"Generated helper module: {OUT_MODULE}")

    print("Done. You can import label_attack_senders and call the send functions.")


if __name__ == '__main__':
    main()
