# Steering Behaviours and Flocking

Steering behaviours as data for agents in a 3D world or on a 2D one: an agent is a position, a velocity and a list of behaviours, and each fixed
step it blends them into one force, so a bird flocks, a guard follows a route around a pillar, a fish shoal scatters
from a shark and a horde pours along a flow field. It is headless: bind an agent to a render handle and it moves it,
or read `agent.pos` and do what you like with it.

## When to use it

Anything that decides where to go on its own: birds, fish, insects, wandering animals, patrolling guards, a crowd
heading for an exit, a missile chasing a target. In a 3D world (Y up) ground walkers steer in the X/Z plane with their
height glued to the ground (`ground`), and flyers and swimmers steer in all three axes. In a 2D world, `spawn2d` makes
an agent that steers in the world's own x and y (y down) and drives a 2D handle (see "A 2D game" below). For the arcade
movement of a 2D shooter (seek, flee, orbit, home, patrol, wander as one call per frame) `actors`' chips are lighter. Pair it with `nav` or `nav-mesh` for planned routes (`navigate`), and
with `nav`'s flow field or its weighted `FlowGrid` for hordes (`flow`). `nav-mesh`'s crowd is a second,
navmesh-bound local-avoidance system; use one or the other for a given crowd.

<!-- shared: which-path -->
### Which pathfinder?

| For | Compose | What it is |
|---|---|---|
| A few agents each going somewhere different, in 2D or over 3D terrain | `nav`, `grid.path` | A* over a grid (`grid2d` for a tile map in X/Y, `grid` for a height function in X/Z), string-pulled, planning for a body's radius |
| Many walkers of a given size heading for one place: a horde, a crowd at a door | `nav`, `game.nav.flow` | one flood from the goal leaves a direction in every cell, and floods only the cells the body fits |
| Tower defence and crowd flow on a flat grid: weighted cells, several goals, "would this wall cut the last route?" | `nav`, `game.nav.flowGrid` | a weighted Dijkstra field (`FlowGrid`) with `canBuild` and smooth `steer`; its walkers are points |
| 3D routes a height grid cannot hold: bridges, arches, ramps, a floor above a floor | `nav-mesh` | a Detour navmesh baked from the level's geometry, with the same `path(start, goal)` as `nav`'s grid |
| Moving a body along any of these, with avoidance, flocking and arrival | `steering` | agents on a 2D world's plane or a 3D world's ground: `navigate` plans over a `nav` grid (2D or 3D) or a `nav-mesh`, `flow` follows any flow field |
| Authored routes rather than searched ones: rails, a circuit, a branching track | `track` | a graph of nodes and edges in path notation, whose walkers choose at junctions |
| Movement locked to a grid: a maze chase, a digger | `grid-move`, `grid-walker` | lanes for a handle steered by the keys in pixels (`grid-move`), or the pure walker in tiles that rules packs move their actors with, with turn buffering, arcade cornering and portals (`grid-walker`) |
<!-- /shared: which-path -->

## Requires

Nothing beyond the kernel. Pure and headless: it holds no roster objects and draws nothing, so it runs in a worker or
a test exactly as it does in a frame. The pack steps its agent system in the kernel's simulate step, at the game's
fixed step. `nav`, `nav-mesh` and `path-3d` supply the planners, fields and paths some behaviours take; compose them
when you use those behaviours.

## API

### The pack

| call | what it does |
|---|---|
| `game.steering.spawn(config)` | one agent; `config.preset` starts from a named preset |
| `game.steering.flock(config, n \| handles)` | `n` agents sharing a config, or one bound to each handle |
| `game.steering.agents` | the `Agents3d` system: fields, obstacles, `clear()`, `count` |
| `game.steering.all` | every live agent |
| `game.steering.presets` | the preset names: `firefly`, `fish`, `shoal`, `hunter`, `bird`, `patrol` |

```ts
// `gullMesh` and `fishMeshes` are 3D render handles (x, y, z, yaw, pitch, roll) the game spawned.
const gull = game.steering.spawn({ preset: 'bird', pos: { x: 0, y: 12, z: 0 }, handle: gullMesh });
const shoal = game.steering.flock({ preset: 'shoal', pos: { x: 0, y: -4, z: 0 } }, fishMeshes);
const scout = game.steering.spawn({ seed: 7, behaviors: [{ kind: 'wander' }] });   // the same walk in every game
```

### Agents

`AgentConfig` (every field optional) and the `Agent3d` it makes:

| field | default | what it is |
|---|---|---|
| `pos`, `vel` | origin, zero | start position (world units) and velocity (units/s) |
| `maxSpeed` | 6 | top speed, units/s |
| `maxForce` | 20 | the steering force budget each step; behaviours claim it in priority order |
| `mass` | 1 | the force divides by it |
| `behaviors` | `[]` | the behaviour list (below), sorted by priority on spawn |
| `handle` | none | an object with `x`, `y`, `z` (and optional `yaw`, `pitch`, `roll`) the agent writes its pose onto each step |
| `seed` | the game's | pins the agent's own random stream (wander, body phase) |
| `ground` | none | `{ at(x, z), offset = 0, slope = false }`: after each step `y = at(x, z) + offset`; `slope` pitches the body to the surface |
| `tickEvery` | 1 | solve steering every Nth step (level of detail); velocity still integrates every step |
| `turnRate` | 6 | radians/s the body's yaw and pitch damp toward the velocity |
| `maxPitch` | π/2 | pitch clamp, radians |
| `bank` | 0 | roll into turns in proportion to the lateral force; 0 is none |
| `panicSpeed` | 2.5 | multiplier on `maxSpeed` while panicking after a strong repulsor push; 1 keeps the top speed |

An agent's live state is public: `pos`, `prev`, `vel`, `speed`, `force` (last step's), `yaw`, `pitch`, `roll`,
`panic` (seconds left), `rng`, `id`, `dead`, and per-behaviour state (`followD`, `navPath`, `avoidSide`…).
`agent.kill()` removes it on the next tick.

### Behaviours

Each is `{ kind, ...tuning, weight?, priority? }`. `weight` (default 1) scales the force; `priority` orders the claim
on `maxForce`, highest first: 4 for `avoid`, `terrain`, `ceiling`, `contain`, `edge`; 2 for `flock`, `leader`; 1 for
the rest. Once the budget is spent, lower priorities get nothing, which is what stops a flock steering into a wall.
A `TargetLike` is a point, an agent (tracked live) or a function returning a point.

| kind | tuning (defaults) | what it does |
|---|---|---|
| `seek` | `target` | full speed toward the target |
| `flee` | `target`, `radius` (∞) | full speed away while within `radius` |
| `arrive` | `target`, `slowRadius` (6), `tolerance` (0.3) | slows inside `slowRadius`, brakes to a stop within `tolerance` |
| `pursue` | `target` (an agent), `maxPredict` (1 s) | seeks where the target will be |
| `evade` | `target` (an agent), `maxPredict` (1 s), `radius` (∞) | flees where the target will be, while within `radius` |
| `wander` | `radius` (1.2), `distance` (2), `jitter` (0.6), `vertical` (0) | a smooth random walk on a sphere projected ahead; `vertical` 0 keeps it level |
| `follow` | `path` (a `Path3d`), `lookAhead` (2), `loop` (false), `speed` (`maxSpeed`) | seeks a point `lookAhead` ahead of its progress along the path |
| `flock` | `separation` (1.5), `alignment` (1), `cohesion` (1), `radius` (6), `neighbors` (7), `separationRadius` (radius/2) | boids over the nearest `neighbors` within `radius` |
| `avoid` | `lookAhead` (2), `radius` (0.8), `hold` (0.5 s) | casts the heading in X/Z against the system's obstacles and arcs round the nearest on one side, held for `hold` seconds after the threat |
| `terrain` | `clearance`, `groundAt(x, z)`, `lookAhead` (1 s) | pushes up when below the ground ahead plus `clearance` |
| `ceiling` | `below` (a height or `(x, z) => height`), `margin` (0) | pushes down when above `below - margin` |
| `contain` | `box` or `sphere`, `soft` (2) | pushes back in within `soft` of the boundary |
| `edge` | `walkable(x, z)`, `lookAhead` (2.5) | whisker-samples ahead and to the sides, turning back from any edge |
| `leader` | `leader` (an agent), `behind` (2), `slowRadius` (3) | arrives at a point `behind` the leader's heading |
| `navigate` | `grid`, `target`, `repathEvery` (0.6 s), `arrive`, `tolerance` (3), `radius`, `reach` | steers along a route planned by any `PathPlanner` (below) |
| `flow` | `field` (a `FlowSource`) | full speed along a flow field's direction |
| `custom` | `fn(agent, out, dt)` | adds your own force into `out` |

```ts
const guard = game.steering.spawn({
    pos: { x: -20, y: 0, z: 0 }, maxSpeed: 4, ground: { at: (x, z) => terrain.heightAt(x, z) },
    behaviors: [
        { kind: 'avoid', lookAhead: 6, radius: 1.2 },
        { kind: 'navigate', grid: game.nav.grid({ heightAt: terrain.heightAt, size: 100, res: 50 }), target: player, radius: 0.6 },
    ],
});
const tail = game.steering.spawn({ behaviors: [{ kind: 'leader', leader: guard, behind: 3 }] });
```

**`navigate`** takes `grid` (any planner with a `path(start, goal, {radius})` method: a `nav` grid, or `nav-mesh`'s
mesh) and re-plans on its timer or when the target drifts more than `tolerance`. Give `radius`, the agent's body
radius, whenever it has a size: the route is planned for `radius + reach`, so a body that turns for the next waypoint
`reach` early still clears every wall by `radius`, and with a planner that can test a straight line (`nav`'s grids
can) the agent turns for the next waypoint as soon as its body can reach it directly. `reach` is how near a waypoint
counts as reached: by default `max(maxSpeed × 0.2, 1)`, and with a radius at most a quarter of it. `arrive` is the
slow radius at the last waypoint.

**`flow`** takes a `FlowSource`: an object with `dirAt(x, z)` returning `{ x, z }` (`nav`'s 3D `FlowField` as it is),
or a function `(x, z) => ({ x, z })` that adapts any other field.

```ts
const field = game.nav.flow(grid, { x: 20, y: 0, z: 0 });
game.steering.flock({ maxSpeed: 5, behaviors: [{ kind: 'flow', field }, { kind: 'flock', separation: 2, alignment: 0, cohesion: 0 }] }, 200);
// nav's weighted FlowGrid, laid on the ground plane
const viaGrid = (x: number, z: number) => { const s = towerGrid.steer(x, z, 1); return { x: s.x, z: s.y }; };
game.steering.spawn({ behaviors: [{ kind: 'flow', field: viaGrid }] });
```

### Fields and obstacles

```ts
const A = game.steering.agents;
const lamp = A.attractor({ pos: { x: 0, y: 5, z: 0 }, radius: 10, strength: 8 });
const shark = A.repulsor({ follow: sharkMesh, radius: 6, strength: 40, panic: 2 });   // scatters the shoal
A.obstacle({ sphere: { center: { x: 4, y: 0, z: 0 }, radius: 1.5 } });
A.obstacle({ box: { min: { x: -2, y: 0, z: 8 }, max: { x: 2, y: 3, z: 12 } } });
shark.kill();
A.clear();                                        // every agent, field and obstacle; numbering restarts
```

| call | options |
|---|---|
| `attractor(o)` / `repulsor(o)` | `pos` (origin) or `follow` (a live object), `radius`, `strength`, `falloff` (`'invsq'` default, or `'linear'`), and for a repulsor `panic` (2 s): a push past half its strength makes the agent panic that long, running at `panicSpeed`; 0 never panics |
| `obstacle(o)` | `sphere: { center, radius }` or `box: { min, max }`, read in X/Z by `avoid` (a box wins when both are given) |

Fields act before every behaviour, at full priority. Every handle has `kill()`, removed on the next tick.

### Randomness and replay

Wander, and the phase of an agent's body, draw from the agent's own stream, a kernel `Rng` on `agent.rng`. With no
`seed` that stream is a fork of the game's own, labelled with the agent's number (the order it was spawned in, from
1), so the game's seed decides every wander: a replay wanders as the first run did, a second game in the same page
starts from the same place, and one agent's draws never change another's. `agents.clear()` restarts the numbering, so
a scene torn down and rebuilt with the same spawns wanders as it did the first time. A `seed` pins an agent's walk in
every game; `flock(config, n)` with a `seed` seeds member `i` with `seed + i`, and without one gives each member its
own stream. `agent.rng.snapshot()` and `restore(state)` save and rewind the stream; the agent's position, velocity and
wander heading are yours to save with it.

### Without the pack

`new Agents3d({ rng, fixedStep = 1/60, hashCell = 8, flat })` makes a system for a worker or a test (`new Agents2d({
rng, fixedStep })` a 2D one). `tick(dt)` runs whole `fixedStep` steps (at most three a call) and writes each pose
interpolated by the remainder; `step(dt, stepIdx)` runs exactly one. Past 40 agents flocking uses a spatial hash, whose
cell grows to the widest flock radius asked for; `flat` hashes the ground plane only. Give it a stream: a fork of `game.rng`, or `createRng(seed)` from the kernel when there is no game.

### A 2D game

`game.steering.spawn2d(config)` and `flock2d(config, n | handles)` make 2D agents in the world's own units and axes
(x right, y down). An agent drives its `handle`'s `x`, `y` and `rot` (radians, 0 facing +x), interpolated as a 3D one
is; `turn: false` leaves `rot` alone for a side-view sprite. The behaviours are the 3D ones in 2D coordinates: `seek`,
`flee`, `arrive` (a point, a 2D agent or a function), `pursue`, `evade` and `leader` (another 2D agent), `wander`,
`flock`, `avoid`, `follow` (a path of points, `closed` for a loop), `contain` (a `rect` or a `circle`), `edge`
(`walkable(x, y)`), `navigate` over `nav`'s `NavGrid2d` (or any `PathPlanner2d`), `flow` (a 2D field) and `custom`.

```ts
const grid = game.nav.grid2d({ cols: 20, rows: 12, cell: 32, walkable });
const guard = game.steering.spawn2d({
    handle: guardSprite, pos: { x: 48, y: 48 }, maxSpeed: 140, maxForce: 700,
    behaviors: [{ kind: 'avoid' }, { kind: 'navigate', grid, target: () => ({ x: hero.x, y: hero.y }), radius: 10 }],
});
const fish = game.steering.flock2d({ maxSpeed: 90, maxForce: 300, behaviors: [{ kind: 'flock', radius: 48 }, { kind: 'wander', weight: 0.4 }] }, fishSprites);
game.steering.agents2d.repulsor({ follow: shark, radius: 120, strength: 2000 });
game.steering.agents2d.obstacle({ circle: { x: 300, y: 200, r: 40 } });
```

The numbers are the world's units: a pixel world wants `maxSpeed` in hundreds and `maxForce` several times it (a
steering force is the speed an agent wants less the speed it has, so it closes on its top speed in about a second at
`maxForce` equal to `maxSpeed`). The presets' numbers are in the 3D presets' units, so a pixel world gives its own
speeds and flock radius. 2D agents are their own system (`game.steering.agents2d`): they never flock with 3D ones.
Underneath, each is a 3D agent on the ground plane (`agent.core`), which is how every behaviour is the same code.

## Options

The pack takes no manifest options: the agent system's step is the game's fixed step and its stream a fork of
`game.rng`. Everything else is the per-agent `AgentConfig`, the behaviour tuning and the field and obstacle options
above.

## Limits

- In 3D, Y is up and the ground behaviours (`avoid`, `edge`, `navigate`, `flow`, `terrain`'s ground) work in X/Z. A 2D
  agent has no `terrain` or `ceiling`, and its `wander` stays on the plane.
- Planning lives in `nav` and `nav-mesh`. A steered body follows its route by forces, so it swings a little wide of a
  sharp turn by its own momentum (about `maxSpeed² / maxForce`); `radius` keeps the route clear, not every frame of
  the swing, so pair it with `avoid` or collision where contact matters. A baked navmesh is eroded by its own agent
  radius and ignores `navigate`'s.
- `avoid` sees only the system's obstacles, in X/Z; it does not avoid other agents (that is `flock`'s separation) or
  walls it has not been told about.
- Agents do not collide with each other: separation keeps them apart, which reads correctly for crowds but is not a
  solid-body guarantee.
- Neighbour search uses a spatial hash above 40 agents and brute force below; `flock` reads at most `neighbors`
  agents, so its cost is linear in the flock size.
- There is no animation coupling: an agent moves a handle, and what it looks like while moving is the game's
  business. `phase` advances with speed for a tail or a wing beat.
- Agent state other than `rng` is plain fields: a save or a rewind copies `pos`, `vel` and the behaviour state itself.
