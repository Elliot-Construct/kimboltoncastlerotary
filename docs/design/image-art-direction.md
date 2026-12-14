# Image art direction (W6 §7)

Rules applied in `PhotoTile` / `BentoGrid`:

- Per-image focal points via `focal` / `focalSm` props (CSS vars `--focal`, `--focal-sm`,
  utility `.kcrc-focal` with responsive object-position). Faces stay in frame at every
  breakpoint; verified for Sam & Joy (About member feature), Burns Night (About + Get Involved),
  Request Support climber (helmet/upper body, was trousers).
- Aspect chosen per photograph (`16/9`, `4/3`, `1/1`, `3/4`, `21/9`); portrait images never
  forced into landscape tiles; `imageAspect="fill"` lets feature cells absorb height.
- Captions: restrained sans, `text-xs`, charcoal (contrast-checked), credits preserved.
- Hero: full-region overlay architecture (image layer + full-width directional gradient +
  constrained content); fayre-volunteers.jpg chosen for subject placement and resolution.
- Carousel/gallery crops checked at 390/768/1024/1440/1920; no subject clipping.
