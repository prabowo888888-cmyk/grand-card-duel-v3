# grand-card-duel-v3

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/prabowo888888-cmyk/grand-card-duel-v3/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/prabowo888888-cmyk/grand-card-duel-v3/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Dragon Bakery Duel pits your little dragon baker against Madame Meringue, a rival
who wants the golden oven for herself. You spend mana to summon cake monsters onto
a three-slot counter, then send them clashing into hers. Every card belongs to one
of four suits — flame, frost, leaf or star — and each suit carries its own colour
and shape, so a glance is enough to read the table. Every card also wears one big
keyword pill: Guard must be attacked first, Pierce spills excess damage onto the
hero, Surge attacks the turn it is played, and Mend heals its hero when played.

The twist is that Madame never hides anything. Her hand lies face-up on the table
and a banner announces her exact plan — which card she will play and which of your
monsters she will strike — and she follows it unless you counter her. The counter's
three slots are zones (Ember Shelf, Frost Counter, Star Display) that grant +1
attack to a monster standing in its suit's zone, two monsters of a suit grant both
+2 attack, and a 1-2-3 run of costs heals your hero. Your Golden Oven relic gives
flame cards +1 attack while her Sugar Bell makes her first card each turn cheaper,
so every hand is a small puzzle of placement, timing and trades.

## Run it

Hand the entry in (copies `game/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Or just play: serve the `game/` folder with any static server and open it in a
desktop browser, for example `python3 -m http.server -d game 8080`, then visit
http://localhost:8080. Click a card in your hand to play it, click a ready
monster and then a target to attack, and use Space (or the END TURN button) to
pass. Keys 1–6 play hand cards directly. No network is needed.

<sub>Entered on [make.fun](https://make.fun/?ref=mb5eswkm&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
