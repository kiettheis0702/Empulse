"""Manually run in a Windows terminal. Saves a key locally; never calls an API."""
import getpass
import sys
import warnings


def main():
    if sys.platform != 'win32' or not sys.stdin.isatty():
        raise RuntimeError('Run this helper yourself in an interactive Windows terminal.')
    import winreg
    print('Enter your OpenAI API key below. Input is hidden; do not paste it into chat.')
    print('This stores OPENAI_API_KEY in your Windows user environment (HKCU/Environment).')
    print('It does not send requests, test the key, or authorize paid generation.')
    with warnings.catch_warnings():
        warnings.simplefilter('error', getpass.GetPassWarning)
        key = getpass.getpass('OpenAI API key (hidden): ').strip()
    if not key.startswith('sk-') or len(key) < 20 or any(c.isspace() for c in key):
        raise RuntimeError('Key format is invalid. Nothing saved.')
    with winreg.CreateKeyEx(winreg.HKEY_CURRENT_USER, 'Environment', 0, winreg.KEY_SET_VALUE) as env:
        winreg.SetValueEx(env, 'OPENAI_API_KEY', 0, winreg.REG_SZ, key)
    key = None
    print('Saved locally. The project can read it without restarting Codex. No API request sent.')


if __name__ == '__main__':
    try:
        main()
    except (Exception, KeyboardInterrupt) as exc:
        print(str(exc) if isinstance(exc, RuntimeError) else 'Key setup stopped; no API request sent.', file=sys.stderr)
        sys.exit(1)
