# tracks

## Overview

Listing and choosing the tracks of the served directory.

## Components

| Component | Responsibility |
|-----------|----------------|
| [TrackList.tsx](TrackList.tsx) | Tracks with loading, empty and error states |
| [TrackListProps.ts](TrackListProps.ts) | Props of `TrackList` |
| [TrackListState.ts](TrackListState.ts) | Progress of fetching the track list |
| [useTrackList.ts](useTrackList.ts) | Fetches the track list, cancelling on unmount or retry |
