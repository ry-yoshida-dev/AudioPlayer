# api

## Overview

Types and calls of the AudioPlayer server's HTTP API.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ApiResponseError.ts](ApiResponseError.ts) | Raised when the server answers with an error status or an unexpected body |
| [Track.ts](Track.ts) | Audio file listed by the server |
| [TrackApi.ts](TrackApi.ts) | Lists the tracks and builds their streaming URLs |
| [TrackListParser.ts](TrackListParser.ts) | Parses the track list body into `Track` values |
| [TrackListParser.test.ts](TrackListParser.test.ts) | Tests of the track list parsing |
