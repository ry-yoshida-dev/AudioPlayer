# src

## Overview

Source of `@audio-player/web`. The top-level directories are framework-independent browser code; [react](react) holds the React DOM player built on them.

## Components

| Component | Responsibility |
|-----------|----------------|
| [engine](engine) | `PlaybackEngine` implementation over `HTMLAudioElement` |
| [react](react) | React DOM player and its controls |
| [source](source) | Audio sources the player opens |
