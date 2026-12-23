#!/usr/bin/env python3
"""Build the puzzles listed in catalogue.json into games/<id>/.

Needs Emscripten (https://emscripten.org) with emcc on the PATH.

    python3 engine/build.py            build every puzzle
    python3 engine/build.py tents      build just one
"""
import html
import json
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ENGINE = Path(__file__).resolve().parent
GAMES = ENGINE.parent / "games"
WEB = ENGINE / "web"

EXPORTS = """main mouseup mousedown mousemove key timer_callback command
get_text_format free_text_format get_save_file free_save_file load_game
dlg_return_sval dlg_return_ival resize_puzzle restore_puzzle_size
rescale_puzzle prefs_load_callback malloc free
get_keys press_key game_status get_puzzle_id""".split()

COMPILE = ["-Os", "-I", str(ENGINE / "core")]
LINK = [
    "-Os",
    "-sALLOW_MEMORY_GROWTH=1",
    "-sENVIRONMENT=web",
    "-sSTRICT_JS=1",
    # Put the compiled code inside game.js, so that a game also works
    # when its index.html is opened straight from a folder.
    "-sSINGLE_FILE=1",
    "-sSINGLE_FILE_BINARY_ENCODE=0",
    "-sEXPORTED_RUNTIME_METHODS=cwrap",
    "-sEXPORTED_FUNCTIONS=" + ",".join("_" + name for name in EXPORTS),
    "--pre-js", str(WEB / "emccpre.js"),
    "--js-library", str(WEB / "emcclib.js"),
]


def emcc(*args):
    subprocess.run(["emcc", *map(str, args)], check=True)


def compile_c(source, folder):
    target = Path(folder) / (source.stem + ".o")
    emcc(*COMPILE, "-c", source, "-o", target)
    return target


def credit(game):
    line = f"{game['title']} was written by {game['author']}"
    if game["author"] == "Simon Tatham":
        return line + " for his Portable Puzzle Collection."
    return line + " for Simon Tatham's Portable Puzzle Collection."


def build_game(game, core, folder):
    out = GAMES / game["id"]
    out.mkdir(parents=True, exist_ok=True)
    emcc(*LINK, compile_c(ENGINE / game["source"], folder), *core,
         "-o", out / "game.js")
    page = (WEB / "page.html").read_text(encoding="utf-8")
    for name, value in {
        "ID": game["id"],
        "TITLE": html.escape(game["title"]),
        "TAP": html.escape(game["tap"][0]),
        "MARK": html.escape(game["tap"][1]),
        "HELP": game["help"],
        "CREDIT": html.escape(credit(game)),
    }.items():
        page = page.replace("{{" + name + "}}", value)
    (out / "index.html").write_text(page, encoding="utf-8")
    shutil.copy(ENGINE / "LICENCE", out / "LICENCE.txt")
    print("built", game["id"])


def main():
    catalogue = json.loads((ENGINE / "catalogue.json").read_text(encoding="utf-8"))
    wanted = sys.argv[1:]
    unknown = set(wanted) - {game["id"] for game in catalogue}
    if unknown:
        sys.exit("Not in catalogue.json: " + ", ".join(sorted(unknown)))
    with tempfile.TemporaryDirectory() as folder, ThreadPoolExecutor(4) as pool:
        sources = sorted((ENGINE / "core").glob("*.c")) + [WEB / "emcc.c"]
        core = list(pool.map(lambda s: compile_c(s, folder), sources))
        games = [g for g in catalogue if not wanted or g["id"] in wanted]
        list(pool.map(lambda g: build_game(g, core, folder), games))


if __name__ == "__main__":
    main()
