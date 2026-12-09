#!/usr/bin/env bash
# Installs the 7 motion / video / 3D tools for Claude Code on YOUR machine (macOS / Linux).
# Run from this folder:  bash install.sh
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
ok()   { printf "\033[32m✔ %s\033[0m\n" "$1"; }
warn() { printf "\033[33m! %s\033[0m\n" "$1"; }

command -v claude >/dev/null || { echo "Claude Code (claude) is not installed. See https://code.claude.com"; exit 1; }
command -v ffmpeg >/dev/null || warn "ffmpeg not found: install it (brew install ffmpeg / apt install ffmpeg) for video output."

# 1. Lemo Opuscar – 99 film styles (official plugin)
claude plugin marketplace add lemomo-ai/lemo-opuscar && claude plugin install lemo-opuscar@lemolab && ok "Lemo Opuscar"

# 3. pixelfx – 244 pixel-art effects (official plugin)
claude plugin marketplace add patch-gg/pixelfx && claude plugin install pixelfx@pixelfx && ok "pixelfx"

# 5. Video ShotCraft (official plugin; already enabled in your claude.ai account)
claude plugin marketplace add Vincentwei1021/video-shotcraft 2>/dev/null && ok "Video ShotCraft marketplace added (install it from /plugin if not listed)" \
  || warn "Video ShotCraft: already enabled on claude.ai, nothing to do"

# 2, 4, 7. Our skills: Manim, librosa beat-sync, React Three Rapier
mkdir -p "$HOME/.claude/skills"
cp -R "$HERE/skills/"* "$HOME/.claude/skills/" && ok "Skills copied: manim-explainer, audio-beat-sync, r3f-physics-motion"

# Python libraries for those skills (in a venv, avoids system-pip errors)
python3 -m venv "$HOME/.venvs/manim" && "$HOME/.venvs/manim/bin/pip" install -q manim librosa soundfile \
  && ok "Manim + librosa installed in ~/.venvs/manim" \
  || warn "Manim needs cairo + pango: brew install cairo pango pkg-config  /  apt install libcairo2-dev libpango1.0-dev pkg-config, then rerun"

# 6. Blender MCP (needs Blender installed on this machine)
if command -v uvx >/dev/null; then
  uvx mcp-for-blender setup && ok "Blender MCP set up (open Blender, sidebar > BlenderMCP > Connect)"
else
  warn "Blender MCP: install uv first (https://docs.astral.sh/uv/), then run: uvx mcp-for-blender setup"
fi

echo; echo "Done. React Three Rapier is installed per project: npm install three @react-three/fiber @react-three/rapier"
