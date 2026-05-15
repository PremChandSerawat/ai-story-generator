# AI Story Assistant Frontend Figma Handoff

This document is the production design brief for creating the Figma Make / Figma Design source of truth before frontend implementation. It should be transferred into Figma as frames, components, variants, and tokens.

## Design Project

- External design project created: `projects/8576985742310929056`
- Title: `AI Story Assistant Frontend Design`
- Current design theme: dark creative-tool workspace, Inter typography, charcoal/graphite surfaces, amber primary accent
- Actual Figma file creation is pending because no Figma MCP/write tool is available in this session.

## Product Position

The frontend is a professional creative production workspace for generating stories, scripts, and image assets. It should feel closer to a writing room, film pre-production tool, or editing suite than a SaaS landing page.

Do not design a marketing homepage. The first approved screen should be the actual working app.

## Required Frames

### Desktop

1. Project Dashboard
2. Story Assistant Workspace
3. Creative Brief Panel
4. Generation Progress Timeline
5. Story Bible View
6. Character Bible View
7. Script Editor
8. Image Asset Gallery
9. Character Image Approval View
10. Storyboard Board
11. Export Panel

### Responsive

1. Tablet workspace with right inspector collapsed into a drawer
2. Mobile focus mode with bottom navigation and assistant drawer

## Primary Desktop Frame: Story Assistant Workspace

Frame size: `1440 x 1024`

### Layout

- Top app bar, 56px high
- Left navigation rail, 72px wide
- Secondary left scene/project rail, 280px wide
- Central script editor, flexible width
- Right inspector, 360px wide
- Bottom generation timeline or dock, 96px high

### Top App Bar

Visible content:

- Product: `StoryForge AI`
- Project title: `The Last Signal`
- Status: `Awaiting character approval`
- Compact controls:
  - `Run QA`
  - `Export`
  - `Share`

### Left Navigation Rail

Items:

- Projects
- Brief
- Story
- Characters
- Script
- Images
- Storyboard
- Exports

Use line icons similar to lucide. Active item should use amber accent and a subtle graphite highlight.

### Scene Rail

Header: `Scenes`

Rows:

- `01 The Signal` — Generated
- `02 The Choice` — Draft
- `03 The Reveal` — Needs Review
- `04 Character Closeup` — Approved
- `05 Final Beat` — Draft

Each row should show duration, status chip, and a small overflow/action icon.

### Script Editor

The center canvas should show screenplay-style blocks:

- Scene heading
- Action
- Dialogue
- Voiceover
- Camera note
- Visual prompt

Example copy:

```text
INT. LUNAR RELAY STATION - NIGHT

Blue emergency light flickers across broken glass.

ASHA steps forward, her breath catching as the signal repeats.

ASHA
That mark was not here yesterday.

VOICEOVER
Some truths do not arrive late. They wait until we are ready to see them.

CAMERA
Slow push-in from a wide silhouette to the reflection in her visor.
```

### Right Inspector

Tabs:

- Assistant
- Assets
- Review

Assistant tab selected.

Chat thread:

- Assistant: `I found a continuity risk: the signal appears before the relay is powered.`
- User: `Make it intentional. The station should be waiting for her.`
- Assistant: `Good. I can update Scene 1 and the final reveal to make that payoff explicit.`

Action buttons:

- Regenerate Scene
- Create Character Sheet
- Run Continuity Check

### Image Approval Cards

Show three compact image cards:

- Character portrait
- Storyboard frame
- Thumbnail concept

Each card includes:

- Preview area
- Asset type
- Linked entity
- Consistency score
- Approve
- Reject
- Regenerate

### Generation Timeline

Nodes:

- Brief
- Concepts
- Characters
- Visual Style
- Script
- Images
- QA
- Export

States:

- Complete
- Active
- Awaiting approval
- Pending
- Failed

## Visual Tokens

### Colors

- Background: `#131313`
- Canvas: `#0E0E0E`
- Panel: `#1C1B1B`
- Elevated panel: `#201F1F`
- High panel: `#2A2A2A`
- Border: `#2D2D2D`
- Primary text: `#E5E2E1`
- Secondary text: `#B9C8DE`
- Muted text: `#8E8E8E`
- Primary accent: `#F59E0B`
- Primary accent light: `#FFC174`
- Success: `#7BC99A`
- Warning: `#E4A84B`
- Error: `#FFB4AB`

### Typography

- App font: Inter
- Mono font: JetBrains Mono
- Headline: 24px / 32px / 600
- Section title: 18px / 24px / 500
- Body: 14px / 20px / 400
- Editor text: 16px / 26px / 400
- Label: 12px / 16px / 500
- Small label: 11px / 14px / 600

### Shape and Spacing

- Radius: 4px default, 8px max for panels/cards
- Border: 1px solid cool gray
- Base spacing: 4px
- Small gap: 8px
- Medium gap: 16px
- Large gap: 24px
- No decorative shadows as primary separation; use tonal layering and borders

## Component Set

Create variants for:

- Button: primary, secondary, ghost, icon-only
- Input: default, focused, error, disabled
- Tabs: default, active
- Status chip: draft, generated, needs-review, approved, stale, failed
- Script block: heading, action, dialogue, voiceover, camera, prompt
- Scene row: default, hover, selected, stale
- Image card: generated, approved, rejected, stale, failed
- Approval controls: approve, reject, regenerate
- Assistant message: assistant, user, system
- Timeline node: pending, active, complete, blocked

## Design Constraints

- No landing-page hero section
- No decorative orbs, bokeh, abstract blobs, or purple gradients
- No nested cards
- No oversized rounded wrappers
- No placeholder-only UI
- Text must fit in all controls
- Use real workflow copy
- Design should remain dense enough for repeated professional use

## Approval Checklist

Before frontend implementation begins:

- Desktop primary workspace approved
- Tablet and mobile responsive states approved
- Design tokens approved
- Component variants approved
- Assistant chat UX approved
- Script editor UX approved
- Image approval UX approved
- Export UX approved
