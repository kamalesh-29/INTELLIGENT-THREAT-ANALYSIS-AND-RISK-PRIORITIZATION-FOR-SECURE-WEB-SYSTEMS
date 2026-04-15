import requests
import threading
import time

API_BASE = 'http://127.0.0.1:8000'


def listen_sse():
    print('Connecting to /stream (SSE)')
    try:
        with requests.get(API_BASE + '/stream', stream=True, timeout=30) as r:
            r.raise_for_status()
            for line in r.iter_lines(decode_unicode=True):
                if line:
                    print('SSE:', line)
                    # read one event then exit
                    break
    except Exception as e:
        print('SSE listen error:', e)


def main():
    # start SSE listener
    t = threading.Thread(target=listen_sse, daemon=True)
    t.start()

    time.sleep(0.2)

    payload = {
        'request_length': 123,
        'num_special_chars': 5,
        'num_params': 2,
        'failed_logins': 0,
        'ip': '127.0.0.1',
        'dry_run': False
    }

    print('Posting /predict (persisted) payload...')
    try:
        r = requests.post(API_BASE + '/predict', json=payload, timeout=10)
        print('POST /predict status:', r.status_code, 'body:', r.text)
    except Exception as e:
        print('POST /predict error:', e)

    time.sleep(0.5)

    try:
        r = requests.get(API_BASE + '/logs', timeout=10)
        print('/logs status:', r.status_code)
        logs = r.json()
        print('Recent logs count:', len(logs))
        if logs:
            print('Most recent log:', logs[0])
    except Exception as e:
        print('/logs error:', e)

    # allow SSE thread to finish
    time.sleep(1)


if __name__ == '__main__':
    main()
