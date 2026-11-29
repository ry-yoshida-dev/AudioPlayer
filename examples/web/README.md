# examples/web

## Overview

Demo page listing the tracks of the [AudioPlayer server](../../servers/python) and playing the chosen one with
`AudioPlayer`. The Vite dev server proxies `/api` to `http://localhost:8000`, or to `AUDIO_PLAYER_SERVER` when set.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src) | Page source |
| [index.html](index.html) | HTML shell |
| [vite.config.ts](vite.config.ts) | Vite build, `@/` alias and `/api` proxy |
