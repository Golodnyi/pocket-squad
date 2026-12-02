# Pocket Squad

Steer a formation of four tiny mechs through an alien fortress, room by room. The squad's shape is your health and your reach: stretch it wide to grab treasure chests, tuck it tight to slip between bolts, and keep your team intact to beat the Vault Boss in the deepest vault.

## The game

- **Platform:** Mobile.
- **Screen:** A tall portrait screen, scaled to fit any phone.
- **Graphics:** 2D pixel art, seen from directly above.
- **Audience:** Everyone. Nothing that isn't fine for a child. This only sets limits; nothing is added because of it.
- **Length:** A long game. It is a multi-session campaign with save slots, saving and loading.
- **Sound:** Music and sound effects.
- **Language:** English. Every word a player reads or hears is in English: the title, menus, buttons, HUD labels, tutorials, messages and the names of characters, items and places. Text reads left to right. The brief names no font.

## Decisions

1. **Level names.** The Places list and the Levels table name levels 2 to 7 differently. The Levels table wins because it carries the detail:
   - Entry Gate
   - Guardroom Crossfire
   - Patrol Corridor
   - Coolant Chamber
   - Twin Conduits
   - Core Gauntlet
   - Vault Antechamber
   - The Deep Vault
2. **Losing all mechs.** The brief's rule says the run ends. Its own "Decided" answer says retry the current level, and that answer wins. The Game Over Screen offers an immediate retry of the level.
3. **What a retry restores.** The level restarts from the beginning with a fresh, full squad of four. Treasure grabbed during the failed attempt is not kept. Treasure, lasting upgrades and progress from earlier levels are kept.
4. **The surviving-mech bonus.** One page gives it only when a level is cleared. The brief wins: every level ends with a bonus for each surviving mech. The level-clear bonus comes only after every wave is defeated.
5. **Treasure as score and as money.** Score counts all treasure ever collected. Spending treasure in the Fortress Upgrade Shop lowers the treasure you can spend, never the score.
6. **What upgrades last.**
   - Shop-bought faster firing is a lasting upgrade, saved with the run.
   - The protective bubble lasts for the next level only. It absorbs the next hit that would knock out a mech, then pops.
   - Rapid-fire and extra-shot pickups last only for the current level and reset when the next level starts.
7. **The between-levels screen.** The screen list has no screen for the bonuses, shop and saving between levels that the pages describe. It is written in as the Between Levels Screen.
8. **Saving.** One page says "save whenever you like"; another says saving is automatic between rooms.
   - The game saves automatically between rooms.
   - The player can also save by hand from the Between Levels Screen and the Pause Screen.
   - A save made in the middle of a room resumes at the start of that room.
9. **Bonus Chest position.** The pages say "near the center or exit". It appears near the Exit Door.
10. **The boss's small guards.** The pages don't say what the Vault Boss spawns. It spawns small Roller Guards.
11. **Polish versus core feedback.**
    - Core, because it is needed to read the game:
      - A hit mech pops into sparks and the screen shakes.
      - A struck guard flashes white.
      - A defeated guard bursts into stars.
    - The rest of the brief's optional polish stays optional (see the polish list under The design).
12. **Desktop keys.** The controls table only lists dragging. The brief's view text also gives arrow keys and WASD on desktop, so both are kept.

## The design

### What it is

This is a top-down, real-time fortress raid.
- Each room is a scrolling level made of successive combat sections.
- The camera follows the squad as the player steers freely forward or backward through the sections.
- Enemy waves and pickups stay in their world positions; defeating a wave never moves the squad or camera.
- Each level spans 5–15 forward sections. An open Exit Door is present at the far end from the start.
- You only steer. The mechs fire by themselves.

### Core loop

1. Enter a level and fight the first wave; the Exit Door is visible at the far end.
2. Drag to steer the squad. Stretch it wide to reach chests, or tuck it tight to slip between shots.
3. The Tinybots auto-blast nearby guards while you dodge their bolts.
4. Run over chests, Spare Mech bubbles and combat upgrades. Any mech that is hit drops out of the squad.
5. Clear the guards in a section, then choose when and where to move next. The camera follows the squad; cleared areas do not move or reset.
6. Collect rapid-fire and extra-shot bonuses to strengthen the squad until this level ends; any uncollected or active level bonuses reset at the next level.
7. Reach the Exit Door at the far end and enter it whenever you choose, even if guards remain. Chests are optional.
8. Defeating guards earns extra points; defeating every guard also earns the full-clear bonus and reveals a Bonus Chest.
9. Enter the door to reach the Between Levels Screen, shop and save, then enter the next level.
10. Keep going until the Vault Boss falls or the final Exit Door is reached.

### Rules

**Movement and formation**
- Drag the finger or pointer, and the Squad Leader Marker glides toward it. The surviving Tinybots follow in a loose diamond.
- A fast, far drag stretches the formation wide, so the outer mechs can snatch chests.
- Moving slowly or holding still tucks the formation tight around the marker.
- If the lead Tinybot is knocked out, the marker moves at once to the next surviving mech, so steering never stalls.
- Tinybots slide smoothly along Fortress Walls and Fortress Pillars without snagging.

**Combat and hazards**
- When a guard is in a Tinybot's range with a clear line of sight, that Tinybot auto-fires Mech Blaster Bolts at the nearest guard.
- A Mech Blaster Bolt that hits a guard makes it flash white and take damage. When a guard is defeated, it bursts into cartoon stars.
- An Alien Bolt that hits a Tinybot knocks that mech out. It pops into sparks, the screen shakes and the mech leaves the squad. A protective bubble, if present, takes the hit instead and pops.
- A Tinybot that touches a Roller Guard is knocked out at once.
- Any bolt that hits a Fortress Wall or Fortress Pillar vanishes into sparks.

**Treasure, spares and upgrades**
- A Tinybot that touches a Treasure Chest or Bonus Chest pops it open in a shower of coins, and its treasure is added. Chests give treasure only.
- A Tinybot that touches a Spare Mech bubble while the squad has fewer than four mechs adds a replacement Tinybot to the formation.
- Rapid-fire pickups reduce the firing interval; extra-shot pickups add projectiles to each automatic volley. Both bonuses last for the current level only and reset on entry to the next level.
- Between levels, treasure can be spent in the Fortress Upgrade Shop on lasting faster firing or a protective bubble for the next level.

**Level end**
- The player may freely move forward and backward; the camera follows vertical movement without moving the squad automatically.
- Waves and pickups remain at fixed positions, so surviving enemies can be revisited.
- The Exit Door is always open at the far end and can be entered while guards remain.
- Each defeated guard adds enemy points. Defeating every guard grants the full-clear bonus and spawns a Bonus Chest by the door.
- Entering the Exit Door advances the level regardless of remaining guards. Treasure chests are optional.
- Every level's end awards a bonus for each surviving mech.

### Win, lose, score

- **Win:** enter the Exit Door at the far end, or defeat the Vault Boss in The Deep Vault.
- **Lose a level:** all four mechs are knocked out. The Game Over Screen offers an immediate retry of that level with a fresh squad of four. The raid is never wiped.
- **Score:** made of four parts:
  - all treasure collected from chests,
  - points for each defeated guard,
  - a bonus for each surviving mech at the end of every level,
  - a full-clear bonus for defeating every guard in a level.
- **A good run:** brings three or four mechs to the vault with most chests collected.

### Entities

**The squad**
- **Tinybot Red, Tinybot Yellow, Tinybot Green, Tinybot Blue:** four small, round, chunky mechs, one in each colour so each is easy to tell apart. They auto-fire at the nearest guard and pop into cartoon sparks when hit.
- **Squad Leader Marker:** a glowing ring under the lead Tinybot that shows where steering is anchored. It moves to the next mech if the leader falls and vanishes when the squad is empty.
- **Mech Blaster Bolt:** a small, bright cyan shot. It vanishes on hitting a guard, wall or pillar.

**Guards and hazards**
- **Blinker Guard:** a stationary orange-and-lime alien with big, friendly eyes. It blinks, then fires a straight Alien Bolt along a line. It takes several blasts to defeat.
- **Roller Guard:** a ball-shaped orange alien with big eyes. It rolls back and forth along a lane across the room and knocks out any Tinybot it touches. It is defeated when blasted.
- **Spitter Guard:** a lime-green alien with big eyes. It telegraphs, then spits a tight three-bolt fan toward the squad's middle. It is defeated when blasted.
- **Vault Boss:** a huge armored alien with a bright glowing core.
  - It alternates between firing sweeping fans of Alien Bolts and spawning small Roller Guards, exposing its core.
  - It flashes red when the core is hit.
  - It falls once the core is blasted enough.
- **Alien Bolt:** a bright glowing pink dot. It pops into tiny pink sparks on hitting a mech, wall or pillar.

**Pickups**
- **Treasure Chest:** a chunky gold-and-blue box, often placed across firing lanes to tempt the player.
- **Bonus Chest:** a gleaming gold-and-purple chest that appears near the Exit Door when every guard is defeated.
- **Spare Mech:** a tiny mech floating in a glowing bubble.

**The room**
- **Exit Door:** an open glowing door at the far end of every level, available even while guards remain.
- **Metal Floor Tile:** the walkable floor grid. Its colour depends on the sector:
  - pale blue-grey in the Outer Barracks,
  - darker steel-blue in the Reactor Halls,
  - purple-and-gold in The Deep Vault.
- **Fortress Wall:** chunky purple walls lining every level. They block movement and bolts.
- **Fortress Pillar:** chunky purple-and-steel cover inside rooms. Pillars block movement and bolts and create cover and flanking lanes.
- **Floor Grate Prop and Wall Pipe Prop:** decoration only. They block nothing.

**HUD**
- **HUD Mech Icon:** four small mech icons in the top bar showing the surviving squad.
- **HUD Treasure Icon:** sits in the top bar with the treasure total beside it.
- **HUD Pause Icon:** a one-tap pause button in the top bar.

### Places

The fortress has eight named levels in three sectors. Each level contains 5–15 forward sections with fixed enemy waves and pickups; the camera scrolls only as the squad moves. An open Exit Door is always present at the far end.

**Outer Barracks:** pale blue-grey tiles, chunky purple walls, bright hangar light and open space. It teaches stretching, tightening and dodging.

| Room | Guards | Chests and spares |
| --- | --- | --- |
| 1. Entry Gate | Stationary Blinker Guards firing straight bolts down clear lanes, keeping their distance. | Safe side chests teach fast drags to stretch and slow movement to tuck. |
| 2. Guardroom Crossfire | Overlapping Blinker Guards plus the first Roller Guard sweeping the center. | Chests sit near the Roller's path. |
| 3. Patrol Corridor | Flanking Blinkers with sweeping Rollers in a tighter corridor. | A guaranteed Spare Mech waits in a side pocket after the gauntlet. |

**Reactor Halls:** darker steel-blue tiles, glowing cyan conduits along purple walls, and cover pillars that split sightlines.

| Room | Guards | Chests and spares |
| --- | --- | --- |
| 4. Coolant Chamber | Introduces Spitter Guards and a lower-lane Roller Guard, with cover pillars. | Chests along the outer walls reward wide, sweeping drags. |
| 5. Twin Conduits | Rear Spitters plus Blinkers locking down the side lanes. | Risky chests sit right in front of Blinker lines. |
| 6. Core Gauntlet | All three types: Rollers through the middle, Blinkers on the flanks, Spitters tracking the squad. | A guaranteed Spare Mech sits in a sheltered corner. |

**The Deep Vault:** purple-and-gold tiles, gold-trimmed purple walls, heavy vault plating and a warm glow.

| Room | Guards | Chests and spares |
| --- | --- | --- |
| 7. Vault Antechamber | Dense pillars, sweeping Rollers, overlapping Spitter and Blinker volleys. | A final Spare Mech, plus guarded chests to fund last upgrades. |
| 8. The Deep Vault | The Vault Boss with bolt fans and spawned small Roller Guards. | Tuck tight through the fans and keep firing at the core. |

### Screens and flow

- **Title Screen:** shows "Pocket Squad". Leads to Save & Sector Select.
- **Save & Sector Select:**
  - Choose one of several save slots.
  - Load a saved raid, or start from any sector already reached.
  - Leads to a Gameplay Room.
- **Gameplay Room:** the room being played, with the HUD top bar.
  - The camera follows squad movement in either vertical direction; clearing enemies does not move the camera or squad.
  - The Exit Door is available at the far end from the start; entering it advances even if guards remain.
  - Defeating every guard grants enemy points and a full-clear bonus, and spawns a Bonus Chest.
  - Losing all mechs goes to the Game Over Screen.
  - Beating the Vault Boss goes to the Victory Screen.
- **Between Levels Screen:**
  - Shows how many mechs are still in the squad.
  - Awards the surviving-mech bonus and the level-clear bonus.
  - Opens the Fortress Upgrade Shop.
  - Lets the player save.
  - Then goes on to the next level. Temporary fire-rate and extra-shot bonuses reset on entry. The game also autosaves here.
- **Pause Screen:**
  - Resume.
  - Retry room.
  - Save.
  - A one-press Mute toggle, remembered next time.
- **Game Over Screen:** a soft, quick message with an immediate retry of the current level.
- **Victory Screen:**
  - Shows total treasure and levels cleared.
  - Offers to save.
  - Invites another raid.

### Controls

| Action | Touch | Desktop | Gamepad |
| --- | --- | --- | --- |
| Steer the squad | Drag anywhere | Hold the mouse button and move, or arrow keys / WASD | Left stick |
| Select in menus | Tap | Left click | A |
| Pause | HUD Pause Icon | Escape or P (or click the HUD Pause Icon) | Start |

Shooting is always automatic. On touch, steering is a finger drag anywhere on the screen.

### How a new player learns

There is no reading. The Entry Gate is the short first go. Its Blinkers keep their distance and its chests sit safely to the sides, so the player feels by doing that:
- fast drags spread the squad,
- slow movement tucks it,
- the mechs shoot on their own.

### Optional polish (only once everything above works)

- Tinybots squash and bounce as they scurry across the tiles.
- Alien Bolts leave a glowing trail.
- Chests chime as they shower coins.
- The Exit Door glows brighter when the last guard falls.
- The Vault Boss trembles when its core is hit.

## Difficulty & Feel

### Targets

- **Early rooms:** a new player can learn to stretch and tighten without losing a mech.
- **Middle rooms:** a greedy grab for a chest in front of guard fire, without watching bolt lanes, costs a mech.
- **Careless players:**
  - A player who rushes blindly or ignores Roller lanes loses mechs quickly in crossfire.
  - A player who stands still in an active room is soon clipped by Spitter fire.
- **Skipping the shop:** a player who never uses the Fortress Upgrade Shop feels real pressure in the later rooms and needs sharp dodging.
- **Good runs:** a skilled player who weaves, shops and rescues spares reaches the Vault Boss with three or four mechs and most chests.
- **Failure:** losing always feels soft. It costs one room, never the raid.

### What gets harder

- **Guards:** early rooms use only Blinkers. Rollers arrive in the Outer Barracks, and Spitters arrive in the Reactor Halls. By the Core Gauntlet all three work together. The vault adds bolt fans and spawned guards.
- **Chests:** they move from safe corners to the edges of Roller lanes, then directly into Blinker sightlines.
- **Cover:** rooms get tighter and denser with pillars, which split sightlines and demand careful positioning.
- **Recovery:** after tough rooms, guaranteed Spare Mechs and the shop between rooms give the player ways to recover.

### Feel

- Steering responds instantly, with no sluggishness or drift.
- Stretching and tightening the squad gives a clear risk and reward.
- Pink bolts stand out sharply against the floor and walls.
- Each Tinybot's colour, its spark pop and the screen shake make it always clear which mech was hit.
- Bolt paths and enemy tells stay readable even when several guards fire. Every hit should feel like the player's own mistake, never clutter or an ambush.
- Level transitions are brisk, and the Between Levels Screen is a calm breather.

## The look

- **Style:** bright, friendly, toy-box pixel art seen from above.
- **Fortress colours:** pale blue-grey metal floor tiles and chunky purple walls. The Reactor Halls have steel-blue tiles with cyan conduits, and The Deep Vault has purple-and-gold tiles with a warm glow.
- **Squad:** red, yellow, green and blue Tinybots firing cyan blaster bolts.
- **Guards:** friendly-ugly orange and lime aliens with big eyes, never scary.
- **Bolts and loot:** glowing pink Alien Bolts, gold chests and a glowing Exit Door.
- **Key words:** toy-box, chunky, friendly, bright, readable.
- **Title text:** "Pocket Squad".

---

## A prototype

This build is a prototype: the design's whole game, playable from the title to the win and lose screens, made quickly to find out whether it is fun. No art, sounds or music were made for it. `assets.json` loads nothing and the contact sheet is blank: everything the game shows and plays is made in code, with the engine, by this build. Wherever the briefs speak of the art, the art is what you draw.

- **The look.** Draw the game the way The look describes: its palette, its shapes, its mood. Keep one style throughout. Give every entity a clear silhouette and a color of its own, so a player tells everything apart at a glance, at phone size.
- **Pictures.** Paint each entity, tile, background, button and panel once, as the game starts, with `game.paint(name, width, height, ctx => …)` and the Canvas 2D API (an animation is `{ frames }`, drawn with `(ctx, i)`); a sprite shows it with `texture: name`, at its size. Name each picture for what it is (`player`, `enemy-bat`, `tile-grass`, `button-play`), as a full build's Assets section names its files: when real art is made later, it replaces your pictures by those names. `game.background` gives a scene its color, gradient or stars; `game.graphics()` draws what changes while the game runs (trails, glows, meters).
- **Words.** The title and every word on screen are `game.text`, with a stroke or shadow where they sit over the scene. The title screen is the game's name over a scene drawn like the rest of the game.
- **Effects.** `game.particles` (its shapes are `particle:spark`, `particle:soft` and more, or your own pictures), `game.tween` and `game.feel` add the juice the guides ask for.
- **Sound.** Define every sound effect by name as a synthesized sound with `game.sound.defineAll`, and play it by name. Where the design has music, it is a short chiptune in the audio pack's notation, played with `game.sound.loop`.
- **What stays whole.** Everything in the design above: every rule, entity, level, screen and control. A prototype is plain in its art, never in its game.

---

## Debug controls

These let the team and the designer reach any room, item or ending of Pocket Squad at once, without playing through the raid to get there.

| Control | Takes | Does |
| --- | --- | --- |
| room | n: 1 to 8 | Jumps to room n (1 Entry Gate to 8 The Deep Vault). The game starts as a player would find it there: every earlier room counts as cleared, with the treasure, score, upgrades and a full squad of four a player would have at that point. |
| victory | nothing | Jumps to the Victory Screen, showing the total treasure and levels cleared a player would have after beating the Vault Boss. |
| game-over | nothing | Jumps to the Game Over Screen for the current level, with its immediate retry offered. |
| give | item: faster-firing, bubble, spare-mech | Gives the item at once. Faster firing is added as a lasting upgrade. The bubble is set for the current level and absorbs the next hit that would knock out a mech. Spare-mech adds a replacement Tinybot if the squad has fewer than four. |
| give-treasure | amount: a whole number, 1 or more | Adds that much treasure to the total, which counts toward both score and spendable treasure. |
| infinite-mechs | on or off | While on, no Tinybot is ever knocked out, so the squad stays at four. |
| invincible | on or off | While on, Alien Bolts, bubbles and Roller Guards cannot hurt the squad. No mech is lost and no bubble is used up. |
| one-hit-guards | on or off | While on, every guard, and the Vault Boss's core, falls to a single Mech Blaster Bolt. |
| slow-motion | on or off | While on, the game runs at reduced speed so bolt paths and guard tells can be checked. |
| win-room | nothing | Defeats the nearby wave through the game's own path without moving the squad or camera. The Exit Door stays available regardless of remaining guards. In level 8, defeating the Vault Boss goes to the Victory Screen. |
| lose-mech | nothing | Knocks out one Tinybot the way a hit would, with sparks and screen shake. The Squad Leader Marker moves on if the leader falls. If it was the last mech, the game goes to the Game Over Screen. |
| lose-room | nothing | Knocks out every remaining Tinybot through the game's own path, ending in the Game Over Screen with its retry. |

In the engine each is added once at boot with `game.cheats.add({ name, does, args, run })` (the kernel manual says how); `bake play` lists them with `cheat` and runs one with `cheat <name> [args]`; a person opens them in a panel with the backquote key (`), or with `?cheats` in the address.

---

## Recommended packs

| Pack | For | Notes |
| --- | --- | --- |
| `room-run` | The core: room-based guard encounters and the Vault Boss. | Use only as a reference for guard encounters. The game instead follows the freely moving squad through fixed waves along a scrolling corridor, hides the Exit Door until the far end, and keeps the mechs auto-firing. |
| `steering` | The three other mechs following the Squad Leader Marker in a loose diamond. Also the Spitter Guards tracking the squad. | Use seek and follow for the stretch and tuck. Our code sets the formation spread from drag speed. |
| `fps-bosses` | The Vault Boss: sweeping fans of Alien Bolts, summoned Roller Guards, and an exposed core. | It is meant for first-person games, so check that the volleys, summons and phases work in 2D. Our code draws the core, the red flash and the win. |

Nothing returned fits the save slots, the Fortress Upgrade Shop or the Between Levels Screen. `party` and `inventory` are built for RPG parties, so I left them out. The builder should write those parts on the existing `save` and `ui` packs.

From a search of the pack library for this design, made before the build: recommendations for the lead, who checks each (`packs.mjs get <id>`), chooses, and adds what fits. A pack that doesn't fit the game is left out. `core-2d` and the packs it brings (maths, color, typography, audio, ui, tween, save, backdrops, backdrop-sky, backdrop-stars, feel, render-auto, world-screen, world-side, rig-follow, render-texture, particle-textures, particles-2d, collision, pointer) are in the game already.
