# PBots theme parity and automatic Demo publishing

Status: ready-for-agent

## Problem Statement

Live and Demo share an appearance picker, but fixed blue accents remain on surfaces such as the header logo, the Live file-drop overlay, and the photo viewer backdrop. Demo offers Follow model even though it runs a scripted scenario and the option always uses PBots Default. The public Demo can also lag behind changes on main because publishing currently requires a manual workflow run.

## Solution

Apply the active palette to the full PBots interface in Live and Demo. The four manual palettes are PBots Default, OpenAI, Claude, and Gemini. Live also offers Follow model. Keep the Demo scenario and sample attachments usable under every palette. Build and test the Demo on pull requests, then publish the public Demo automatically after a successful build and test run on every push to main.

## User Stories

1. As a Live user, I want to choose a manual palette for the whole interface, so that the sidebar, composer, menus, and dialogs look consistent.
2. As a Demo visitor, I want the same manual palettes as Live, so that I can try the appearance options in the sample conversation.
3. As a PBots user, I want the in-app logo to use the active palette, so that it matches the rest of the interface and remains recognizable.
4. As a Live user, I want the file-drop overlay to follow the selected palette, so that dragging a photo into the app feels consistent with the composer.
5. As a Live user, I want the photo attachment and preview controls to match the theme, so that I can inspect an uploaded image in a consistent interface.
6. As a Demo visitor, I want the sample screenshot to open in the same themed viewer, so that I can see how previewing an attachment works.
7. As a PBots user, I want viewer controls to follow the palette and the media to retain its original colors, so that I can interpret photos, screenshots, and diagrams accurately.
8. As a PBots user, I want the send button and the robots’ loading and selection accents to follow the theme, so that I can recognize the current palette while an evaluation runs.
9. As a PBots user, I want to switch themes during a conversation or an evaluation, so that I can change the appearance and continue from the same point.
10. As a PBots user who prefers reduced motion, I want palette changes to apply immediately, so that appearance changes respect my browser setting.
11. As a Live user, I want Follow model to reflect the provider selected for the next question, so that the appearance tracks my model choices.
12. As a Demo visitor, I want appearance choices to describe the palettes I can actually use, so that every option has a visible effect.
13. As a PBots maintainer, I want pull requests to build and test the Demo, so that regressions can be caught before merge.
14. As a PBots maintainer, I want every push to main to trigger Demo publishing, so that the public site picks up shared UI, asset, and build changes automatically.

## Implementation Decisions

- Use the shared appearance styles in both builds. Apply the palette to the header and in-app PBots logo, sidebar, empty screen, Settings and add menus, composer, send button, loading and selection accents, attachment surfaces, and photo and diagram viewer chrome. Keep intentional semantic status colors and ensure text, controls, and focus states remain legible across palettes.
- Recolor the existing PBots logo shape. Preserve the artwork of the Planner and Expert robots, the browser tab icon, and the original colors of photos, screenshots, and rendered diagram content.
- Keep the existing short appearance transition and honor reduced-motion preferences. Theme changes preserve the active conversation, draft, attachments, scroll position, and in-progress evaluation.
- Preserve the existing browser preference for manual themes. PBots Default is the initial palette and the fallback if Demo encounters a previously stored Follow model preference. Live retains Follow model and uses the next question’s provider, with PBots Default when no provider is available. A manual palette applies independently of Live’s provider selection.
- Apply the palette to the Live file-drop overlay and share themed preview controls with Demo. Live continues to accept attachments through its existing upload and drag-and-drop paths. Demo continues to use the scripted scenario, sample screenshot and CSV, and generic model label.
- Run the Demo build and tests on pull requests and every push to main. Publish the build from main to GitHub Pages after checks pass, without path filters or a manual dispatch requirement. Keep the existing manual run available for main when needed.

## Testing Decisions

Use the shared Workspace in the normal Live and Demo builds as the primary test seam. Assert visible appearance and behavior through the interface. Use the existing rendered HTML checks for the appearance controls and the existing Demo build and workflow checks for packaging. Verify these acceptance criteria:

1. In both builds, switch through all four manual palettes. Compare the header logo, sidebar, empty screen, menus, composer, send button, loading and selection accents, and dialog controls. Confirm the same palette produces consistent styling across builds and controls remain legible.
2. Switch themes during a Live evaluation and a scripted Demo turn, then continue the conversation. Confirm the draft where editable, attachments, scroll position, and in-progress evaluation are retained. Repeat with reduced motion and verify that the palette changes immediately.
3. Reload each build with a manual palette selected and confirm the preference is restored. In Live, select Follow model, change the next question’s provider, and verify that the palette follows. In Demo, confirm Follow model is absent and a previously stored Follow model value displays PBots Default.
4. In Live, drag a supported photo over the app under each palette and verify that the overlay follows the palette. Drop the photo, open the preview, and verify that the viewer controls follow the theme and the photo keeps its original colors. In Demo, open the prepared screenshot and verify the same viewer styling without an upload path.
5. Finish the Demo scenario across theme changes. Verify the prepared turns, sample attachment previews, CSV download, diagrams, and generic model label. Check that the diagram content, robot artwork, and browser tab icon retain their original colors.
6. Verify that a pull request runs the Demo build and tests without publishing. After an authorized merge, verify that the push to main triggers a successful GitHub Pages deployment without manual dispatch, then confirm the published Demo reflects the deployed build.

## Out of Scope

- New palettes or provider logos.
- Changes to inference providers, model behavior, evaluation orchestration, or attachment formats.
- Visitor uploads or model calls in Demo.
- Changes to Live deployment or release procedures.

## Further Notes

This spec extends the existing PBots providers and animated themes spec. The shared UI remains the source of appearance behavior for Live and Demo.
