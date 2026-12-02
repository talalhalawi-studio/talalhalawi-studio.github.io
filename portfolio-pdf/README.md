# Talal Halawi — PDF portfolio

A separate 31-page, 16:9 editorial portfolio. Website code and original media are unchanged.

## Deliverables

- `output/Talal-Halawi-Portfolio-2026-presentation.pdf` — presentation-quality export using full-resolution selected source frames.
- `output/Talal-Halawi-Portfolio-2026-email.pdf` — smaller export for applications; same layout and selectable text.
- `portfolio.html` and `portfolio-email.html` — editable generated print layouts.
- `print.css` — page dimensions, typography, grid and compositions.
- `generate.mjs` — editable page order and content. Reads existing portfolio data directly.
- `assets/` — selected video frames, tightly cropped title artwork, the existing IBM Plex Mono font and its licence. Original assets remain untouched.
- `review/` — individual page renders and contact sheets for visual review.

## Regenerate

Requires Node.js, Python 3, FFmpeg/FFprobe and Google Chrome. Run the following from the **website project root**:

```sh
npm install --prefix portfolio-pdf
python3 portfolio-pdf/extract-frames.py
python3 portfolio-pdf/prepare-titles.py
# Only needed if the website cover layout changes (run Vite first):
node portfolio-pdf/measure-covers.mjs
node portfolio-pdf/generate.mjs
python3 portfolio-pdf/compress-images.py
python3 -m http.server 8766 --bind 127.0.0.1
```

Leave that server running. In another terminal, from the website project root:

```sh
node portfolio-pdf/export.mjs
```

Chrome defaults to `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. Set `CHROME_PATH` to use another Chromium installation. Set `PORTFOLIO_PRINT_ORIGIN` if serving from a different port. `PLAYWRIGHT_MODULE` can optionally point to an existing Playwright Core installation.

On macOS, independently render the **actual PDF pages** and check selectable text and URL annotations with:

```sh
swift portfolio-pdf/review-pdf.swift
```

The export checks for missing images and layout overflow before writing PDFs. All images are fully decoded and fonts are ready before printing. Font embedding and URL annotations are handled by Chromium.

## Editorial decisions

Project order matches the website: The Pale → Hidden Infrastructure → VESSEL → synthbody.exe. The profile, background, statements, skills and contact details come from existing website content. Pending dates, role placeholders and unfinished website copy are omitted. The document year is 2026; project completion dates are not invented.

Moving-image frames are extracted directly from the existing high-quality media, without screenshots of the website or colour alterations. Paired gameplay and parallel-system frames use matching times from the website's already aligned trio videos. Eight Lab studies share one four-by-two page, omitting Glitch Study 02. Their existing names and software tags are retained. Project opening pages use frames from their actual website cover videos, with title artwork and project-number typography positioned from measured website cover geometry. VIEW PROJECT links are omitted on those four opening pages. Each project statement occupies a standalone centred, justified page, followed by a full-page still from that project’s own title/introduction loop. The opening note directs readers to the website, the profile and background share one page, behavioural capture shares one page, and Synthbody environments form two continuous strips. Other pages use balanced columns and evenly sized sequences. The email export resamples image copies to a maximum width of 1800 px; presentation originals remain unchanged.

This is an application portfolio, not a CV. It includes clickable links to the project pages, VESSEL trailer, Lab, email, website and Instagram.
