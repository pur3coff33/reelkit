#!/usr/bin/env bash
# Mock: the base renders for both shots (~3.5 min a still on this PC), then every finish (seconds).
cd "$(dirname "$0")/../../.."
B=.state/tools/blender/blender.exe
for shot in close wide; do
  for style in shadow clay ink color; do
    $B -b --python apps/oddifiles/style/mock.py -- $style $shot 100 32 2>&1 | grep -iE "error|traceback|wrote"
  done
  $B -b --python apps/oddifiles/style/ink.py -- $shot 2>&1 | grep -iE "error|traceback|wrote"
  $B -b --python apps/oddifiles/style/looks.py -- $shot 2>&1 | grep -iE "error|traceback|wrote|line [0-9]"
done
