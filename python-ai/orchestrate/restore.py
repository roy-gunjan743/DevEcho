import subprocess
import tempfile
import json
import os

def call_rust_restore(workstate: dict):
    with tempfile.NamedTemporaryFile(delete=False, suffix='.json', mode='w', encoding='utf-8') as f:
        json.dump(workstate, f)
        temp_path = f.name
    rust_bin = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../rust-agent/target/debug/rust-agent.exe'))
    try:
        result = subprocess.run([rust_bin, temp_path], capture_output=True, text=True)
        print('Rust restore output:', result.stdout)
        if result.stderr:
            print('Rust restore error:', result.stderr)
        return result.returncode == 0
    finally:
        os.remove(temp_path)
