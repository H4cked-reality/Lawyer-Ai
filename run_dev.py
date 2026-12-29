"""Start the Django API and Expo client together for local development."""
from __future__ import annotations

import os
import signal
import socket
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent
APP_DIR = ROOT / 'apps'


def local_ip() -> str:
    """Return the LAN address that physical Expo devices can reach."""
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        probe.connect(('8.8.8.8', 80))
        return probe.getsockname()[0]
    except OSError:
        return '127.0.0.1'
    finally:
        probe.close()


def main() -> None:
    host = os.environ.get('LAWYER_AI_HOST', local_ip())
    api_url = f'http://{host}:8000'
    (APP_DIR / '.env.local').write_text(
        f'EXPO_PUBLIC_API_BASE_URL={api_url}\n', encoding='utf-8'
    )
    print(f'Django API:  {api_url}')
    print(f'Health check: {api_url}/')
    print('Expo will open with the same LAN address for web, Android, and iOS.')

    django_env = os.environ.copy()
    configured_hosts = django_env.get('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1')
    allowed_hosts = [entry.strip() for entry in configured_hosts.split(',') if entry.strip()]
    if host not in allowed_hosts:
        allowed_hosts.append(host)
    django_env['DJANGO_ALLOWED_HOSTS'] = ','.join(allowed_hosts)
    django = subprocess.Popen(
        [sys.executable, 'manage.py', 'runserver', '0.0.0.0:8000'],
        cwd=ROOT,
        env=django_env,
    )
    expo_command = 'npm.cmd' if os.name == 'nt' else 'npm'
    # Expo's default startup checks fetch the current native-module version
    # map. This project already has its lockfile and node_modules installed, so
    # skip that optional network lookup when starting the local dev servers.
    expo_env = os.environ.copy()
    expo_env['EXPO_OFFLINE'] = '1'
    expo = subprocess.Popen(
        [expo_command, 'start', '--', '--offline', '--clear'],
        cwd=APP_DIR,
        env=expo_env,
    )
    try:
        django.wait()
    except KeyboardInterrupt:
        pass
    finally:
        for process in (django, expo):
            if process.poll() is None:
                process.send_signal(signal.SIGINT)
        for process in (django, expo):
            try:
                process.wait(timeout=8)
            except subprocess.TimeoutExpired:
                process.kill()


if __name__ == '__main__':
    main()
