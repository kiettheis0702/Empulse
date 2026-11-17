"""Legacy entry point: prepare the CURRENT Realtime sample, offline."""
from openai_voice import main

if __name__ == '__main__':
    main(['prepare', '--scope', 'sample'])
