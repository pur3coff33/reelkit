# House style: how TrageDiaries tells a story

The user's benchmark for TheOddiFiles is **TrageDiaries** (Filipino YouTube channel: SAF 44 7.8M views, Manila casino
attack 3.9M, Manila hostage crisis 2.6M, MV Princess of the Stars 1.3M). This guide comes from studying those four films
(2026-12-03: beat outlines with timestamps, frames every 2 minutes, top comments). It replaces an earlier generic
"investigative documentary" sketch (neutral archivist, diagrams, restrained ambient score) that made *Ozone* read as
"boring… no way near how tragediaries does it" (the user, 2026-12-03).

**Guidance, not targets** (2026-12-11): the reworked Ozone followed this guide to the letter (night 52%, three 65–75 s
silent re-enactments, a dramatic score with hits) and was dropped on quality. Take the storytelling; the percentages
below describe TrageDiaries, they are not quotas, and nothing here is checked by tests. The finished sample decides
(SKILL.md, "Quality first").

## 1. The event is the film

| | Setup | The event, minute by minute | Aftermath and blame |
|---|---|---|---|
| TrageDiaries (their films, not a quota) | 15–25% | **50–85%** | 5–20% |

- Setup is only what the event needs: who these people are, the place, and the decisions that set the trap. No company
  histories, no paperwork montages. A fact that doesn't change what happens on the night goes in the description.
- The incident gets most of the runtime, told in order, on big on-screen clock times ("11 PM", "12:05 AM"), hedged
  where sources disagree.
- Aftermath is short: the toll, who was blamed, the verdict or both sides, then the close.

## 2. A chain of decisions by named people

Every beat is someone choosing, and the next beat is what that choice caused: the captain sails anyway; the Coast Guard
clears the ship because it's big; police arrest the brother on live TV. Name the person, give the choice, show the cost.
Viewers' top comments are always about these mistakes. Institutions are people too: "the city engineer signed",
not "permits were issued".

## 3. Suspense in the narration

- **Cold open** with a place, date and time, slow and eerie on the event itself (see §8, event first); then the title.
- **Foreshadowing:** "This trip would be different." "It would become one of the worst…"
- **Reversals:** "The triumph was short-lived."
- **Withheld why:** show the turning point, ask "But why?", then flash back to the cause.
- **A late twist:** hold back the fact that reframes the night (the casino's dead died of smoke, not bullets).
- **A mystery prologue** is allowed: a linked event before the main one (the car shooting before the casino).
- Short, plain sentences. Few numbers, each where it hits hardest. One English narrator; real voices only from archive.

## 4. Silence

TrageDiaries has two or three **silent re-enactments of 45 s to 1.5 min** at the climaxes (about 16% of SAF 44 and
Princess). Their animation can carry that; ours couldn't (Ozone). Use long silences only where the sample showed the
picture holds up that long, and prefer real footage or photos for them. Short holds (2–4 s) after key lines always work.

## 5. The cast

- The viewer follows a few named people from before the danger: survivors, the person who made the fatal call, the
  villain with nuance ("once commended as one of the best policemen").
- Real people appear only as real photos with a small name card (name, a few words of role), the first time only. In
  re-enactment they are faceless figures who never speak.

## 6. Picture

- **Re-enactment** shows what no camera caught: faceless figures moving through the event. Theirs is professional
  animation. Ours (CPU-drawn clay, motion in code) is the weakest element: keep it to short shots in a style the
  sample passed, and let real material carry the screen wherever it exists.
- **Maps** with pins and route lines for logistics; **big on-screen times** at the few moments that matter.
- **Real news footage, CCTV and photos** are saved for the climax and the aftermath.
- Chapter cards ("Chapter 3: The Disaster"); dark palette; one accent colour (red) for the threat.
- Boards and diagrams only where a re-enactment can't show it, and briefly.

## 7. Text on screen: as little as possible

Text pulls the eye off the picture (the user, 2026-12-03: "reduce some extra texts to avoid unnecessary attention").

- **No burned-in captions of the narration.** Export an `.srt` for YouTube's CC button instead.
- **Subtitles only for translation:** a Tagalog quote or archive voice gets one English line.
- **Allowed:** chapter titles, clock times at key moments, a name card the first time a real person appears, one
  "Dramatised reconstruction based on news reports" line at the start.
- **Not on screen:** photo tags and source lines (credits go in the description and `post.md`), typed-out quotes (the
  narrator reads them), key-word stamps, running labels, place headers.

## 8. Facts

Sourcing stays (it's what makes the channel trustworthy), but it lives in `sources.ts`, the description and the post
notes, not in the rhythm of the narration. The narration tells the story; numbers are few.

**Dramatised detail is allowed** (the user, 2026-12-04: "its ok to add stuff just to make the story more interesting"):
invented texture and unnamed people (a group of friends walking to the club, cigarettes, laughter, a toast). Never
invented: what a named person did, said or thought, the toll, the causes, the blame. Such lines carry the `dramatised`
source; one disclaimer at the start; post.md lists what is dramatised.

**Event first** (the user, 2026-12-04): the cold open starts slow and eerie on the night itself, calm before the storm
(the fun on screen, the dread underneath in camera and sound), with no facts but the date and the toll. Background and
paperwork come after the event, as the answer to "But why?"

## 9. Sound

- An underscore that follows the action (TrageDiaries uses library cinematic tracks): tension under the setup, a
  pulse into the event, a drop to silence or a single held note at the turn, mournful strings in the aftermath. Written
  in code (`music/studio.ts`, the `reel-score` skill) or licensed; the user hears it in the sample.
- **Few effects**, real recordings, each for something on screen that matters (a door, a siren, the fire). No trailer
  hits (timpani, bass-drum hits, crashes, reverse swells, heartbeats), no footsteps placed from the animation, no looped
  laughter: on Ozone they sounded "weird" (the user, 2026-12-11).
- Real broadcast audio where it exists and is used fairly.

## 10. Ending

A short verdict or both sides, then rhetorical questions ("Would it have ended differently if…?"), then the memorial
(names or portraits). No call to action, no clickbait.

## 11. Thumbnail

One clear image of the event (the ship, the building at night, the red door), dark, 0–3 words. No faces, arrows or gore.
