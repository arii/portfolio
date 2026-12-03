# Development & Media Asset Guidelines

## Authorized Scope
- `arii/portfolio`: Personal engineering portfolio, research case studies, static assets, and automated CI/CD workflows.

## Web Media Asset Optimization

To ensure optimal performance and low page load latency across all case studies and research tools:

1. **Image Assets & WebP Optimization**:
   - Original PNG, JPG/JPEG, and animated GIF files must be placed under `public/assets/`, `public/images/`, or `src/assets/`.
   - Run `pnpm run build:media` (or `pnpm run build`) to automatically generate optimized `.webp` variants for all image and animated media via `scripts/optimize-media.js`.
   - Never commit raw animated GIF files directly when WebP animations can be used instead (which typically save 70–90% in disk and bandwidth).
   - Use `SafeImage` (`src/components/ui/SafeImage.tsx`) for rendering images. `SafeImage` automatically wraps images in `<picture>` elements with WebP sources while maintaining fallback support, base URL normalization, loading pulse skeletons, and error handling.

2. **Video Representations (`OptimizedVideo`) & Git LFS**:
   - For UI animations or short demonstration clips, prefer WebM or MP4 videos over heavy animated GIFs.
   - Use `OptimizedVideo` (`src/components/ui/OptimizedVideo.tsx`), which renders a `<video autoPlay loop muted playsInline>` tag with appropriate accessibility attributes (`aria-label`, `title`), loading pulse skeletons, and fallback states.
   - Any binary videos (`.mp4`, `.mov`, `.webm`) or serialized model fixtures (`.onnx`, `.bin`, `.parquet`) must be tracked in Git LFS via `.gitattributes`.

# Agent Guidelines & Tool Hierarchy

## Tool Hierarchy

Agents working in this workspace must strictly adhere to the following tool hierarchy:

1. **Tier 1 (MCP Protocol - Primary Interface)**:
   - When agents run in MCP-compliant hosts (e.g. Claude Code, Cursor), connect to `boomtick-mcp` via `npx @arii/boomtick-mcp` or stdio configuration.
   - Use strongly typed MCP tools for all codebase auditing, PR analysis, and review workflows.

2. **Tier 2 (CLI Entrypoint - `td`)**:
   - Install `boomtick-cli` via `pip install --upgrade boomtick-cli` into your virtual environment (or run `./setup-agent.sh`).
   - `td` is the sole, definitive CLI binary entrypoint for terminal execution and fallback automation, invoked directly without wrappers or shims.
   - Core structured commands:
     - `td doctor`: Workspace health check & diagnostic checks.
     - `td pr detect-conflicts`: Detect and analyze pull request merge conflicts.
     - `td audit`: Comprehensive code quality and integrity audit.
   - Agents must never drop down to raw git/bash commands (Tier 3) when a `td` command is available.

3. **Tier 3 (Raw Shell / Git Operations - Fallback Only)**:
   - Standard bash or git commands should only be used when no higher-tier MCP tool or `td` CLI command exists for the target operation.

# Project-Specific Agent Instructions

For manual commands that expect workspace-installed executables on `PATH`,
use `scripts/resolve-cli.sh <command> [args...]`. This wrapper is not part of
the application or CI; use normal `pnpm run` for package scripts.

This file contains rules and instructions for AI agents working on this portfolio codebase.

## YouTube Video Embedding Guidelines

`scripts/youtube-to-gif.py` is a manual capture tool for clipping a YouTube
video to a research-page preview. Run it with `--help` for its options; the
conversion requires ffmpeg and downloads the source video.

When referencing YouTube videos in markdown files (under `src/content/`):

1. **GIF and Video Thumbnail Deduplication**:
   - If a project showcases a GIF animation and also links to the full YouTube video, do not display both the GIF and an embedded YouTube video player (iframe) on the same page.
   - To show only the GIF and prevent the YouTube link from automatically embedding as an iframe player, append `#no-embed` to the YouTube URL (e.g., `https://www.youtube.com/watch?v=XXXXXX#no-embed`).
   - The custom markdown link renderer in `ResearchDetailPage.tsx` will parse `#no-embed`, strip the hash suffix from the actual link target so that user clicks work correctly, and skip generating the video iframe embed.

2. **Making GIFs Clickable**:
   - Wrap the GIF image syntax in a markdown link pointing to the YouTube video with the `#no-embed` suffix:
     ```markdown
     [![Alt Text](/path/to/image.gif)](https://www.youtube.com/watch?v=XXXXXX#no-embed)
     ```

## Deployment Impact Analysis & Code Reviews

This portfolio workspace contains self-contained scripts to perform local deployment impact analyses, visual diff reviews, and AI code reviews using the Gemini API.

To run these tools locally:

1. **Deployment Impact Analysis**:
   - Run `pnpm run impact:analysis` to generate a dependency blast-radius analysis report under `artifacts/impact-analysis/`. This identifies which user-facing routes are affected by the changes.

2. **Baseline Main Branch Preparation**:
   - Run `pnpm run impact:build-main` to checkout a baseline worktree of the latest main branch under `.tmp-main/` and build it.

3. **Visual Diff Comparison**:
   - Run `pnpm run impact:visual-diff` to spin up local previews of both the baseline and current head, capture screenshots of the impacted routes, perform visual pixel diffs, and save them to `artifacts/visual-review/`.

4. **DOM Diff Generation**:
   - Run `pnpm run impact:dom-diff` to compare the normalized DOM trees of baseline vs head, output detailed analysis results to `artifacts/dom-review/`, and generate a main markdown review summary at `artifacts/deployment-review.md`.

5. **AI Reviews**:
   - Run `pnpm run impact:gemini-review` to trigger visual UX audits of layout shifts or issues using the Gemini API.
   - Run `pnpm run impact:gemini-code-review` to trigger regular code reviews.

All changes must be verified through functional integration tests. Unit tests are deprecated and should not be added.
