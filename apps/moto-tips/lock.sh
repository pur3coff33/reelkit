# Picture jobs share the graphics card: source this, then `gpu <command>`. GPU_SLOTS sets how many run at once.
# A lock holds its owner's process id, so one left by a job that was stopped is cleared at once by whoever waits next.
_free() { local p; p=$(cat $1/pid 2>/dev/null); if [ -n "$p" ]; then kill -0 $p 2>/dev/null || rm -rf $1; else [ -n "$(find $1 -maxdepth 0 -mmin +1 2>/dev/null)" ] && rm -rf $1; fi; }
_hold() { local L=$1 s; shift; echo $BASHPID > $L/pid; trap "rm -rf $L; exit 1" TERM INT; "$@"; s=$?; rm -rf $L; trap - TERM INT; return $s; }
gpu() { local L k; while :; do for k in $(seq ${GPU_SLOTS:-3}); do L=.state/moto/gpu.lock$k; mkdir $L 2>/dev/null && break 2; _free $L; done; sleep 0.4; done; _hold $L "$@"; }
# One bundler at a time: they share a cache folder.
packing() { local L=.state/moto/pack.lock; while ! mkdir $L 2>/dev/null; do _free $L; sleep 0.4; done; _hold $L "$@"; }
