"""Build the offline app with the Python standard library."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8").strip()


def encode(data):
    return json.dumps(data, ensure_ascii=False).replace("</", "<\\/")


def build():
    cards = []
    for line in read("vocabulary.txt").splitlines():
        group, *entries = line.split("|")
        for entry in entries:
            word, meaning = entry.split("=", 1)
            if not word or not meaning:
                raise ValueError(f"Incomplete card in {group}")
            cards.append([word, meaning, group, "", False])

    grammar = [line.split("|") for line in read("grammar.txt").splitlines()]
    if len(grammar) != 38 or any(len(row) != 11 for row in grammar):
        raise ValueError("Expected 38 grammar pairs with 11 fields each")

    data = f"const C={encode(cards)}, G={encode(grammar)};"
    page = read("shell.html").replace("/*DATA*/", data).replace("/*CODE*/", read("app.js"))
    (ROOT / "Lexora.html").write_bytes((page + "\n").encode("utf-8"))
    print(f"Built {len(cards)} cards and {len(grammar)} grammar pairs")


if __name__ == "__main__":
    build()
