# Campus Raft Rally

Campus Raft Rally is an original Campus Crush mini-game inspired by the shared-raft cooperation and charge/release controls explored in the FartTogether custom engine.

## Current build

- Mobile-first React and SVG game scene, using Campus Crush's existing mini-game shell.
- Port and starboard hold controls, keyboard controls, fuel management, lane steering and short boost bursts.
- A synchronized two-side release creates one crew surge.
- River obstacles, three checkpoints, collision penalties, score, timer and result screen.
- Uses original Campus Crush illustration and interface assets. It does not copy the source game's extracted Steam meshes, textures, characters or audio.

## Controls

- Touch: hold Port or Starboard, then release to burst.
- Keyboard: A / Left Arrow for Port, D / Right Arrow for Starboard.
- Hold both sides (or Space) together and release for a synchronized surge.

## Scope and multiplayer status

This branch is a playable single-player web prototype with an AI crew. It is not yet online multiplayer. The source engine's networking implementation uses LAN UDP room discovery, which is not a safe drop-in for Campus Crush's authenticated internet sessions. Online squad rooms need a server-authoritative match service, verified-student identity, room membership checks, state replication, reconnect handling and abuse/rate limits before they can be called complete.

## Source relationship

The FartTogether repository documents a native C++17 / Raylib / OpenGL desktop engine. This browser mini-game reimplements the cooperative raft-control idea in the existing Campus Crush web game stack rather than attempting to embed the Windows executable in the mobile app.
