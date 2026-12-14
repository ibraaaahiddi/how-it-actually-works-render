# How It Actually Works Render Pipeline

Remotion source and media for the channel's deterministic vertical explainers.

## GitHub Actions render

1. Open **Actions -> Render Short -> Run workflow**.
2. Choose `DamExplainV2` for the finished cinematic dam short or `Dam3DTest` for the 3D pipeline test, or `BlackHole` for the 30-second narrated 3D black hole short.
3. Choose the larger runner available in the repository. `ubuntu-latest-16core` is the default; larger runners must be enabled for the account/org first.
4. Download the `final-master` artifact after the workflow completes.

The workflow renders frame ranges in parallel, concatenates them, and applies final audio loudness normalization. The Fish Audio narration is already included as generated MP3 media; API credentials are not stored in this repository.

## Local use

```bash
npm ci
npx remotion studio src/index.ts
```

The public repository is intentionally limited to assets needed by the dam compositions and the 3D test.

## Black hole short

`BlackHole` is a 30-second, 1080 × 1920 Remotion composition with six procedural 3D shots, narration, captions, music and sound effects. It is an artist’s impression rather than a scale simulation. Scientific context: [NASA’s tidal disruption illustration](https://www.nasa.gov/image-article/tidal-disruption/) and [NASA’s Swift visualizations](https://svs.gsfc.nasa.gov/12499/). Select it in **Actions → Render Short**, or render it locally with `npx remotion render src/index.ts BlackHole out/black-hole.mp4 --gl=swangle`. The workflow defaults to 900 frames for this composition. On a standard GitHub-hosted runner, select `ubuntu-latest` and consider lowering concurrency (for example, to `2`); larger runners require account setup and may incur charges.
