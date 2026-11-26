# Vaultbound — Game Design Document (GDD)

**Studio:** Latchforge Games  
**Document version:** 1.0  
**Course:** Video Game Industry | Universidad Anáhuac  
**Language:** English  
**Status:** Academic project documentation

---

## 1. Overview

| Field | Detail |
|---|---|
| **Title** | Vaultbound |
| **Studio** | Latchforge Games |
| **Logline** | A top-down pixel-art twin-stick roguelike where you clear sealed vault chambers, draft a relic, and open the next door—or die trying. |
| **Tagline** | *Survive the vault. Claim the relic. Open the next door.* |
| **Genre** | Top-down 2D twin-stick roguelike shooter |
| **Art style** | Pixel art (cool stone/teal vaults, warm relic highlights) |
| **Demo platform** | Browser (Vercel or Netlify) — playable via link, no install |
| **Full-game platform (vision)** | PC (Steam) primary; browser demo remains a discovery funnel |

### Elevator pitch

Vaultbound traps you inside a shifting underground archive. Each chamber is a combat arena: survive the enemy wave, choose one of three relics, then step through the next sealed door as the vault grows deadlier. Short runs. Hard choices. One more chamber.

---

## 2. Concept

### Setting

Deep beneath a forgotten city lies the **Latch Archive**—a labyrinth of locked vaults that rearrange themselves. Relics of unknown origin pulse inside stone chambers. Something in the dark wants them back.

### Premise

You are a **vault runner**: a scavenger hired (or cursed) to descend the archive, clear each sealed room, and claim relics before the vault seals you in forever.

### Player fantasy

Feel like a clever, desperate runner: dodge, shoot, greed for power, and gamble on the next relic knowing every upgrade also invites a harder chamber.

### Tone

Tense, mysterious, lightly dark—arcade clarity with occult archive flavor. Readable combat first; lore second.

---

## 3. Unique Selling Point (USP)

Compared with exploration-heavy room crawlers like *The Binding of Isaac*, Vaultbound’s identity is:

1. **Wave-clear arenas** — each room is a survival test, not a mini-map to explore.
2. **Post-wave relic draft** — after every clear, pick **1 of 3** relics; the draft *is* the progression beat.
3. **Door-forward structure** — clear → reward → next vault. No branching map crawl in the demo.
4. **Short, readable runs** — designed for 2–5 minute demo sessions and “one more run” loops.
5. **Pixel vault aesthetic** — teal stone chambers + glowing relic UI as a recognizable brand.

---

## 4. Target Audience

| Segment | Why they care |
|---|---|
| Casual–midcore roguelike fans | Short runs, clear fail state, item identity |
| Fans of *Isaac*-style twin-stick combat | Familiar move+shoot fantasy without full dungeon complexity |
| *Vampire Survivors*-adjacent players | Wave pressure and power fantasy, but with active aiming |
| Browser / Steam short-session players | Quick launch, replayable loops, shareable demo link |

**Age band (estimate):** 13+ (stylized combat, no graphic gore required for demo).  
**Primary motivation:** mastery, collection/synergy curiosity, tension relief after a clear.

---

## 5. Core Gameplay Loop

```text
[Enter chamber]
      ↓
[Survive wave — move, shoot, dodge]
      ↓
[Wave cleared — feedback / relief]
      ↓
[Draft 1 of 3 relics]
      ↓
[Next door opens — difficulty escalates]
      ↓
[Die → Game Over + Restart]  OR  [Continue deeper]
```

### Beat sheet (action → challenge → feedback → reward → escalation)

| Beat | Player action | System response |
|---|---|---|
| Action | Move and shoot | Projectiles hit enemies; enemies chase / contact damage |
| Challenge | Survive escalating wave density/speed | HP loss, screen pressure |
| Feedback | Enemy death FX, wave clear banner | Audio/visual confirmation |
| Reward | Choose a relic | Stat or behavior change applied |
| Escalation | Enter next room | Harder spawn rules |

---

## 6. Mechanics (Demo)

### Player

- **Movement:** WASD / arrow keys (or on-screen equivalent if added later).
- **Shooting:** Aim toward cursor or fixed cardinal/aim direction; fire projectiles on input.
- **Health:** Limited HP; contact with enemies (and enemy projectiles if present) deals damage.
- **Death:** HP ≤ 0 → Game Over screen with **Restart**.

### Enemies

- At least **one** enemy archetype in the demo (e.g. **Ashling Walker**: seeks player, contact damage).
- Wave spawner increases count and/or speed per room depth.

### Waves & rooms

- Each chamber starts a wave (or short multi-burst wave).
- Clear all required enemies → wave complete.
- Room index displayed in HUD (Room 1, Room 2, …).

### Relic draft

- After clear: present **three** relic choices.
- Player picks one; others are discarded for that opportunity.
- Demo relic pool (examples):
  - **Surge Bolt** — +projectile speed / damage
  - **Iron Latch** — +max HP or damage reduction
  - **Quickstep Seal** — +move speed
  - **Split Sigil** — chance to fire an extra shot (if time allows)

### Success / failure

| Condition | Outcome |
|---|---|
| **Success (room)** | Wave cleared → relic draft → next chamber |
| **Success (demo run)** | Survive a target number of rooms (e.g. 5) or play until death—either is valid if the loop is clear |
| **Failure** | Player dies → Game Over → restart from Room 1 (run resets; relics lost) |

### Start / restart

- **Title screen** shows game name (and studio optional).
- **Start** begins Room 1.
- **Restart** from Game Over (and optionally from a pause/title return).

---

## 7. MDA Framework

| Layer | Vaultbound mapping |
|---|---|
| **Mechanics** | Twin-stick move/shoot, HP, wave spawner, room index, 3-option relic draft, restart |
| **Dynamics** | Kiting under pressure; greed vs safety in relic picks; snowball power vs escalating rooms; short retry cycles |
| **Aesthetics** | *Challenge* (survive), *Sensation* (pixel hits/FX), *Submission/Fantasy* (vault runner), *Discovery* (what does this relic do?), *Drama* (almost-cleared rooms) |

---

## 8. Player Experience Goals

Desired emotions and reactions:

- **Tension** while the wave fills the chamber
- **Relief** on wave clear
- **Greedy curiosity** during relic draft
- **Risk awareness** (“this relic is strong but the next room will hurt”)
- **“One more run”** after death

Avoid: confusion about objective, unreadable damage, or softlocks without restart.

---

## 9. Demo Scope vs Full Vision

### Demo (MVP) — must ship

- Title / intro with game name
- Move + shoot
- ≥1 enemy type + scaling waves
- Relic draft UI (3 choices)
- Room advance
- Death + restart
- Basic HUD and readable pixel presentation
- ~2–5 minutes of demonstrable play
- Public browser link (Vercel or Netlify)

### Full game (post-campaign vision)

- Multiple enemy archetypes and elite variants
- Boss vaults every N rooms
- Large relic pool with synergies / builds
- Meta progression (unlocks between runs)
- More chamber biomes / visual themes
- Full soundtrack and SFX pack
- Steam build, polish, accessibility options

---

## 10. UI / UX

| Screen / element | Purpose |
|---|---|
| **Title** | Game name, Start |
| **HUD** | HP, current wave/room, optional kill count |
| **Relic panel** | Three cards/icons + short names; click/key to select |
| **Wave clear** | Brief success feedback before draft |
| **Game Over** | Failure messaging + Restart (and return to title) |

UI priorities: high contrast, short text, instant readability at pixel scale.

---

## 11. Art & Audio Direction

### Visual

- Pixel art characters and projectiles
- Palette: cool **stone / teal** environments; **amber/gold** relic highlights
- Clear silhouettes for player vs enemies
- Muzzle flashes / hit sparks for feedback

### Audio (intent)

- Low, tense chamber ambience or short loop
- Punchy shoot / hit / death SFX
- Distinct “relic select” and “door open” cues
- Optional stinger on wave clear

*(Demo may ship with minimal or placeholder audio if needed; full mix is a campaign stretch.)*

---

## 12. Industry & Cultural Context

Vaultbound sits in a clear historical and design lineage:

1. **Twin-stick arcade tradition** (e.g. *Robotron: 2084* lineage) — readability, movement vs aim, survival under swarm pressure.
2. **The Binding of Isaac** — room-based combat identity and collectible item fantasy that defines modern indie roguelikes.
3. **Wave-survival design** popularized for short sessions (including design ideas adjacent to *Vampire Survivors*) — pressure over time, power fantasy, retryability.

Vaultbound’s creative identity is **not** a clone of those titles: it replaces dungeon crawling with **arena wave clears + structured relic drafts between doors**.

---

## 13. Prototype Classification

**This demo is primarily an MVP (Minimum Viable Product).**

**Justification:** It delivers the smallest complete package that proves the commercial fantasy—move/shoot, survive a wave, draft a relic, advance, die/retry—enough for playtesting and pitch validation. It is more than a throwaway prototype (the loop is complete and publishable), but it is not a full **vertical slice** of the commercial campaign (missing bosses, deep synergies, meta progression, and production audio/art breadth).

---

## 14. AI Tools Used (to be updated during production)

| Tool | Intended / actual use |
|---|---|
| Cursor / Composer | Code assistance, documentation drafting |
| ChatGPT / Claude / Gemini (as used) | Ideation, copy refinement, troubleshooting |
| *[Add image / SFX / music tools as adopted]* | Asset generation under original / licensed constraints |

**Policy:** Team reviews, playtests, and edits all AI-assisted output. No copyrighted game assets or characters. Meaningful design decisions remain human-owned.

---

## 15. Open placeholders for production

- `[DEMO LINK]` — public Vercel/Netlify URL  
- `[PLAYTEST DATA]` — three external testers, feedback, ≥2 improvements  
- Final relic names/stats balance pass  
- Exact win condition for “demo complete” if a fixed room count is preferred  

---

*Latchforge Games — Vaultbound GDD — Academic use*
