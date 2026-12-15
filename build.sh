#!/bin/sh
set -eu
cd "$(dirname "$0")"
flags="-Wall -Wextra -Werror -Os -s -static"
x86_64-w64-mingw32-g++-posix $flags -shared telemetry.cpp -o CabFocus.dll
x86_64-w64-mingw32-gcc-posix $flags -municode -mwindows cockpit.c -o CabFocus.exe -lgdi32 -lwinmm
