# ⚔️ ArenaRush — Game Rules & Mechanics Guide

Welcome to **ArenaRush**, a fast-paced 2D top-down real-time multiplayer battle arena! This document contains the official game rules, combat mechanics, scoring formulas, power-up effects, and progression system.

---

## 🎯 1. Match Objective & Win Condition

- **Match Duration**: Each match lasts approximately **5 minutes (300 seconds)**.
- **Player Capacity**: 2 to 8 players per match room.
- **Objective**: Accumulate the highest total **score** before the match timer reaches `00:00`.
- **Victory**: When the timer expires, the player with the highest server-verified score is declared the winner (1st Place Victory).

---

## 🎮 2. Player Controls & Movement

| Action | Controls | Description & Cooldown |
| :--- | :--- | :--- |
| **8-Way Movement** | `W`, `A`, `S`, `D` or `Arrow Keys` | Moves character in 8 directions at base speed (`240 px/s`). Cannot clip through walls or obstacles. |
| **Cyber Dash** | `Spacebar` | High-speed dash burst (`650 px/s`) along movement vector. **Cooldown: 3.0s**. |
| **Plasma Attack** | **Left Mouse Click** or `K` | Fires a projectile toward mouse crosshair. **Cooldown: 0.4s**. |

---

## 💯 3. Scoring System

Points are awarded dynamically during the match and verified by the server engine:

| Action | Score Granted |
| :--- | :--- |
| **Dealing Damage** | **+1 Point** per 1 HP of damage dealt to opponents |
| **Elimination (Kill)** | **+100 Points** per rival eliminated |
| **Power-up Collection** | **+15 Points** per power-up collected |
| **1st Place Victory Bonus** | **+200 XP** post-match reward |
| **2nd Place Runner-up** | **+100 XP** post-match reward |

---

## ⚡ 4. Power-Ups & Buffs

Power-ups spawn at random designated spots around the arena map every 12 seconds (up to 4 active power-ups max):

| Icon | Name | Visual Aura | Effect & Duration |
| :---: | :--- | :---: | :--- |
| ❤️ | **Health Boost** | Red Ring | Instantly restores **+40 Health** (up to max 100 HP). |
| ⚡ | **Speed Boost** | Yellow Aura | Increases movement speed by **+40%** for **6 seconds**. |
| 💥 | **Damage Boost** | Orange Flare | Increases projectile damage from 20 to **35 Damage** for **6 seconds**. |
| 🛡️ | **Shield** | Blue Barrier | Absorbs **50% of incoming damage** for **6 seconds**. |

---

## 🩸 5. Combat, Health & Respawn System

- **Maximum Health**: `100 HP`
- **Base Damage**: `20 Damage` per hit
- **Shield Reduction**: Incoming damage is reduced by 50% when the Shield buff is active.
- **Elimination**: When your HP reaches `0`, you enter an elimination state. The attacker earns +100 Points.
- **Respawn Countdown**: A **3.0-second timer** counts down on screen. Upon completion, you respawn at a safe spawn point with **100 HP fully restored**.

---

## 📈 6. Progression & Leveling System

- **XP Formula**: Level \(N\) requires \(N \times 250\) total XP.
- **Persistent Statistics**: All match records (Wins, Losses, Win Rate %, Kills, Deaths, Damage) are saved in MySQL and cached in Redis.
- **Global Leaderboard**: Players are ranked globally by total Wins, Level, and Highest Score.
