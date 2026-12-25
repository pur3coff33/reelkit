# At most three picture jobs at a time on the graphics card: source this, then `gpu <command>`. A slot older than 8 minutes is stale.
gpu() { local L k s; while :; do for k in 1 2 3; do L=.state/moto/gpu.lock$k; mkdir $L 2>/dev/null && break 2; [ -n "$(find $L -maxdepth 0 -mmin +8 2>/dev/null)" ] && rmdir $L 2>/dev/null; done; sleep 0.7; done; trap "rmdir $L 2>/dev/null; exit 1" TERM INT; "$@"; s=$?; rmdir $L 2>/dev/null; trap - TERM INT; return $s; }
# One bundler at a time: they share a cache folder.
packing() { local L=.state/moto/pack.lock s; while ! mkdir $L 2>/dev/null; do [ -n "$(find $L -maxdepth 0 -mmin +3 2>/dev/null)" ] && rmdir $L 2>/dev/null; sleep 0.4; done; trap "rmdir $L 2>/dev/null; exit 1" TERM INT; "$@"; s=$?; rmdir $L 2>/dev/null; trap - TERM INT; return $s; }
