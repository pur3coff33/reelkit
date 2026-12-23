# kop.it specifics

- Runs kop.it from `../kopit` with wrangler, all state in `.state/kopit` (`--persist-to`), port 8790. Never edits kopit.
- `npm run seed -- kopit` rebuilds the demo household (Maya and Leo, months of spending from the 1st, four months
  back) and has the real Workers AI write yesterday's note (needs `wrangler login`; no `--local`, which would turn the
  remote AI binding off). `--note` re-rolls only the note. The seed is tied to the day it ran: seed again on a new day.
- Notes that have no tip, run long, or mention vices are rejected; two rejections store the hand-written sample.
  `requireRealNote: true` in the config makes render fail instead.
- The end card's URL is a placeholder (`kop.it`) until the real public address is known.
