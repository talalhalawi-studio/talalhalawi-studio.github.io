# Portfolio performance audit — 2 December 2026

## Scope and findings

The production media allowlist contains 47 MP4s (~633.5 MiB of video; the full selected deployment is 645.7 MiB including stills and other assets). This is the entire archive, **not an initial page download**. `media.json` records every file's size, dimensions, codec, pixel format, frame rate, duration, bitrate, audio presence and MP4 atom ordering.

All 47 MP4s already have `moov` before `mdat` (fast-start). All use H.264 with 4:2:0 pixels; two use full-range `yuvj420p`. There is no evidence that converting the archive again or reducing every video's resolution would solve the loading strategy problems.

Video pools by route, excluding each project's home-page cover:

| Route | Available local video payload |
| --- | ---: |
| Homepage, all five backgrounds across the entire page | 199.6 MiB |
| The Pale | 124.3 MiB |
| Hidden Infrastructure | 7.3 MiB |
| VESSEL | 160.3 MiB |
| Synthbody | 5.5 MiB |
| Lab | 136.3 MiB |

These are full-file upper bounds, excluding Vimeo's separate adaptive streams. Published image pools add approximately 4.63 MiB for The Pale, 0.78 MiB for Hidden Infrastructure, 1.44 MiB for VESSEL, 2.84 MiB for Synthbody and 2.24 MiB for Lab; these pools also contain cover stills/title artwork. Actual downloads depend on scrolling, byte-range buffering and caching. About has a 0.17 MiB portrait; Contact has no local video. Shared production JS is ~111 KB gzip and CSS ~20 KB gzip.

### Confirmed implementation problems

* Synthbody immediately attached sources to **25 video elements / 17 distinct files**, including distant horizontal scenes and repeated scrolling actors. `preload="metadata"` is only a hint, not deferred resource selection.
* The Pale's title and installation loops had eager sources and autoplay before the visibility observer paused them. Installation media competed with the opening even without being visited.
* Hidden Infrastructure attached all four sources at entry, despite starting with the trailer.
* Several players used geometric intersection alone. In overlapping scroll compositions, geometry does not indicate whether an actor's opacity is zero. Accessibility `aria-hidden` also does **not** mean visually invisible: faded neighbours deliberately remain visible and should animate.
* VESSEL removed its source 900 ms after leaving the preparation window. This discarded playback position, decoded surfaces and media-element buffers, creating repeated resource selection on reverse scrolling. Browser/HTTP cache might save bytes, but does not prevent that reset.
* Enlarging an animation could leave its background preview decoding behind the modal.
* The scrolling actor optimisation already used by VESSEL was disabled for other sequences, causing repeated identical DOM writes and compositor hints on distant actors.

### Independent bandwidth constraints

VESSEL studies are 24 fps / 1920 × 1080 at approximately **25–43 Mbps**. Several simultaneous visible studies can exceed a slower connection's capacity regardless of loading code. Lab includes a 3840 × 2160 clip. Hardware decoding support and memory differ across computers. No implementation can guarantee uninterrupted original-quality streaming when aggregate media bitrate exceeds available bandwidth.

A temporary CRF-16 H.264 test on `study-03-hq.mp4` reduced its size from ~27.4 MB to 15.6 MB, but SSIM against the existing source was only 0.98777. It was **rejected**, not adopted. No published or original media file was re-encoded or modified.

## Changes

* Added `useViewportVideo`: attach a source only near the viewport, prepare metadata first, request playback only while actually visible, pause invisible actors and hidden tabs, and respect reduced motion. Sources/buffers remain attached after pausing to preserve time and permit browser cache reuse; unmount releases them.
* Horizontal Synthbody windows prepare adjacent scenes within their own clipped window, gated by the window's vertical proximity. They no longer load all twelve scenes on entry.
* Lab and Synthbody receive sequence proximity information, including the wrapped neighbouring preview, preserving the existing moving/faded composition. Transparent actors pause; visible neighbours retain motion.
* The Pale title/installation and Hidden Infrastructure loops use the same deferred lifecycle. Existing poster frames and dimensions are retained.
* VESSEL pauses rather than repeatedly detaching loaded sources during reverse scrolling. Existing original/copy preparation rules remain.
* Zoom dialogs announce their state so covered managed previews pause and resume after closing. The zoom video still takes the preview's current time, and the existing return transition is retained.
* Enabled the existing guarded scroll updates and removed compositor hints from distant invisible actors. No animation timings, geometry, typography, cursor design or content changed.
* Added connection hints for the existing Google font origins. No new fonts or services.
* The homepage already prioritised its own background. It still loads one local video initially. There is **no loading-screen component in this checkout**; the previously removed loader was not reintroduced, and nothing waits for the full archive.
* The Pale's paired-video synchronisation logic was preserved rather than replaced with independent play/pause hooks.

## Hosting and caching

Live-domain checks returned HTTP **206** for `Range: bytes=0-1023`, exactly 1,024 bytes with the correct Content-Range and `video/mp4`. The host already uses the GitHub Pages/Fastly edge network. Responses provide `Cache-Control: max-age=600`, ETag and Last-Modified. Three recorded range-header response times were 112, 14 and 13 ms, all edge hits. A separate earlier cold-edge request took about 2 seconds; this is geographic/cache-state dependent, not a global hosting benchmark.

GitHub Pages does not offer project-controlled cache headers. Adding a `_headers` file would not change that. Existing stable media paths and versioned cover paths were preserved; no service worker, paid service or hosting change was introduced. Buffered clips are no longer repeatedly cleared in VESSEL. Browser cache eviction and continued buffering of an already-started video remain browser-controlled.

## Measurements and reproduction

`before.json` and `after.json` use the same Chrome harness: a new browser context per route, disabled cache, 1440 × 900 viewport, 100 ms network latency, 500,000 bytes/s download (~4 Mbps), and 4× CPU throttling. Initial measurements are five seconds after DOMContentLoaded; later checkpoints sample specified sections. These local-app measurements exclude Vimeo byte counts and remote CDN variability. They measure requested local-video payload, not the entire page's network weight.

The `hiddenPlaying` diagnostic is intentionally broad: it counts `aria-hidden` and visual-copy ancestors as well as zero opacity. Do **not** interpret that number as a count of invisible decoder streams; faded neighbours are deliberately accessibility-hidden. `verification.json` records their actual opacity.

`playback.json` verifies the paired videos, zoom transitions and reduced motion. The paired streams were playing at 5.6352 and 5.6354 seconds (0.2 ms apart in that sample); each reported one dropped frame out of 344. A VESSEL active-clip sample reported a 16.7 ms median animation-frame interval and zero dropped video frames out of 117. These are local samples, not promises of 60 fps on all hardware or a before/after FPS improvement. Zoom showed one playing modal video and zero playing background videos; closing resumed the background; reduced motion stopped all videos in that test.

The unchanged cursor sampler took ~125 ms for 500 local samples (~0.25 ms/sample without CPU throttling). It is a small local canvas reconstruction, not full-page capture. This did not establish the cursor as the primary bottleneck, so its design/effect was left untouched. Native GPU memory and decoder memory are not included in JS heap statistics.

Chrome responsive checks covered 1440, 1024 and 390 px widths across Synthbody, VESSEL, Lab and Hidden Infrastructure, with no runtime errors or horizontal overflow in those checks. `npm run build:pages` succeeds and copies unchanged media.

Automated WebKit could not complete: the installed bundle initially failed a framework-symbol lookup; explicitly supplying its bundled frameworks allowed launch but the page process still exited. **Safari playback is not certified by these tests.** Actual Safari and integrated-GPU hardware remain manual verification requirements. CPU throttling is not an integrated-GPU emulator. No Safari security/autoplay settings were changed.

Harness scripts use the existing temporary Playwright installation under `/tmp/portfolio-browser`; they are audit utilities, not production dependencies. Run from the repository root with that installation available. `browser.mjs before|after` writes comparison JSON; `verify.mjs`, `playback.mjs`, `cursor.mjs` and `hosting.mjs` perform their named checks.


### Recorded before/after comparison

| Route | Initial distinct video requests, before → after | Video bytes in sampled journey, before → after | Change |
| --- | ---: | ---: | ---: |
| `/` | 1 → 1 | 1.72 → 1.74 MiB | -1% |
| `/project/the-pale` | 2 → 0 | 3.02 → 1.40 MiB | 54% |
| `/project/hidden-infrastructure` | 4 → 0 | 1.70 → 0.89 MiB | 48% |
| `/project/buddha-animation` | 0 → 0 | 1.84 → 1.84 MiB | -0% |
| `/project/synthbody-exe` | 17 → 0 | 2.63 → 1.69 MiB | 36% |
| `/lab` | 3 → 3 | 1.13 → 1.00 MiB | 11% |

Synthbody’s peak overlapping local-video requests fell from 25 to 10 during the scripted journey. Its initial sourced elements fell from 25 to 0. Homepage behaviour was effectively unchanged, as intended. A negative percentage means slightly more bytes were received during that fixed observation window, not a larger source file.

Recorded renderer TaskDuration was 1.205 → 1.008 seconds for Synthbody and 0.932 → 0.760 seconds for Lab. JS heap snapshots varied in both directions. These single-run development-server observations do not establish a general CPU/memory percentage improvement; the deterministic initial resource-selection changes are the stronger result.

## Deployment status

Changes and the verified Pages build are local. Nothing was committed, pushed or published during this task. The live site will retain its previous behaviour until these source changes are committed and deployed through the existing GitHub Pages workflow.
