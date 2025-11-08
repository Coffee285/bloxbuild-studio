# BloxBuild Studio - Product Requirements Document

A production-grade, LLM-orchestrated system that builds complete, polished Roblox games end-to-end across three genres with optional creative co-creation.

**Experience Qualities:**
1. **Effortless** - Zero-code path from concept to playable Roblox game with intelligent defaults that work beautifully
2. **Creative** - Optional deep ideation mode where LLM generates novel mechanics and themes, then implements them flawlessly
3. **Professional** - Production-quality output with verification, packaging, and seamless Roblox Studio integration

**Complexity Level**: Complex Application (advanced functionality, accounts)
This is a sophisticated build orchestration system with multi-agent LLM coordination, real-time progress tracking, version control, and deep genre-specific customization.

## Essential Features

### Feature 1: Quick Build Path
- **Functionality**: Single-screen genre selection with high-signal toggles, one-click build execution
- **Purpose**: Enable users to generate production-ready Roblox games in under 2 minutes without any coding
- **Trigger**: User selects genre (Obby/Clickers/Zombies) and optional preset
- **Progression**: Select Genre → Configure 6-10 toggles (theme, difficulty, session length, mobile priority, monetization, accessibility, solo/coop, age rating, visual style) → Click Build → Watch real-time progress → Download/Import complete game
- **Success criteria**: User can import generated .rbxl into Roblox Studio and play immediately with all systems functional

### Feature 2: Idea Lab (Creative Co-Creation)
- **Functionality**: Three-pass LLM brainstorming sprint that generates novel game concepts with feasibility scoring
- **Purpose**: Unlock creative potential beyond presets while maintaining technical feasibility
- **Trigger**: User clicks "Idea Lab" instead of Quick Build
- **Progression**: Pass 1 (Diverge): LLM generates 7-12 concept pitches with novelty/feasibility scores → User selects or tweaks → Pass 2 (Converge): LLM creates GDD + JSON spec with pillars/guardrails → Pass 3 (Elaborate): Deep customizer with theme, mechanics, economy, pacing controls → Build executes
- **Success criteria**: User can explore creative concepts, see clear feasibility trade-offs, and generate games with novel mechanics that actually work

### Feature 3: Multi-Agent Build Pipeline
- **Functionality**: Coordinated LLM agents (Planner, Generator, Verifier, Packager, Integrator) with Ollama/OpenAI support
- **Purpose**: Orchestrate complex game generation with quality gates and automatic error correction
- **Trigger**: User clicks Build button from any path
- **Progression**: Planner locks spec → Generator emits Luau modules + UI + wiring → Verifier runs checks + auto-repair → Packager creates .rbxl/.rbxm/Rojo project/plugin → Success or detailed fix report
- **Success criteria**: All three genres pass verification rubrics; auto-repair fixes common issues; user sees clear progress and can intervene if needed

### Feature 4: Live Customization & Syncing
- **Functionality**: Natural language adjustments post-build with safe diffs and rollback
- **Purpose**: Enable iterative refinement without rebuilding from scratch
- **Trigger**: User types change request in "What do you want changed?" box
- **Progression**: User describes change → LLM analyzes impact → Shows diff preview → User confirms → Applies minimal changes → Syncs to Roblox Studio
- **Success criteria**: Changes apply within 10-30 seconds; only affected modules update; rollback available; no regression in unrelated systems

### Feature 5: Roblox Studio Integration
- **Functionality**: BloxBuild Studio Plugin (.rbxmx) with one-click import, sync, diff, and rollback UI
- **Purpose**: Seamless bridge between web builder and Roblox Studio workspace
- **Trigger**: User clicks "Generate Plugin" or "Import to Studio"
- **Progression**: Download plugin → Install in Studio → Click Import → Select BloxBuild project → Review diff (if existing) → Sync → Play
- **Success criteria**: Plugin installs cleanly; import completes without errors; changes merge correctly with existing work; user can test in Studio immediately

## Edge Case Handling

- **LLM Unavailable** - Detect Ollama offline; prompt install instructions; fallback to OpenAI if configured; queue builds for retry
- **Verification Failures** - Show Pass Report with specific failures; offer "Apply Fix" button; limit auto-repair to 3 attempts; provide clear manual fix guidance
- **Partial Specifications** - Fill missing fields with sensible defaults; never block on incomplete input; show what was auto-filled
- **Large Token Usage** - Display quota for OpenAI; warn at 80%; offer model downgrade; batch operations efficiently
- **Conflicting Changes** - Detect user Studio edits; show 3-way merge UI; preserve user regions; maintain rollback points
- **Invalid Game State** - Validate economy curves (no soft-locks); check spawn/respawn logic; ensure RemoteEvents paired; test first win path
- **Performance Budgets** - Enforce part count limits; warn on excessive scripts; optimize loop frequencies; test mobile frame rates

## Design Direction

The design should feel **professional, technical, and empowering**—like a cutting-edge game development IDE with AI superpowers. Think dark-themed code editors (VS Code, Linear) meets creative tools (Figma, Spline) with **Apple-level polish and motion**. The interface should inspire confidence that complex systems are under control while feeling surprisingly approachable. Minimal but rich: every pixel serves the workflow, with purposeful animation that guides attention through multi-step processes.

## Color Selection

**Complementary (opposite colors)** - Deep blue-purple (tech/trust) paired with warm amber (creativity/action), creating visual separation between analytical views (specs, logs, code) and creative views (Idea Lab, themes, previews).

- **Primary Color**: Deep Electric Blue `oklch(0.45 0.19 250)` - Represents the LLM engine, trust, and technical precision; used for CTAs and active agent indicators
- **Secondary Colors**: Rich Purple `oklch(0.35 0.15 290)` for passive/container elements; Slate Gray `oklch(0.25 0.01 250)` for surfaces
- **Accent Color**: Warm Amber `oklch(0.68 0.16 60)` - Highlights creative moments (Idea Lab, novel concepts, success states); draws eye to "Build" and completion
- **Foreground/Background Pairings**:
  - Background (Deep Slate `oklch(0.12 0.01 250)`): White text `oklch(0.98 0 0)` - Ratio 14.2:1 ✓
  - Card (Slightly Lighter Slate `oklch(0.16 0.01 250)`): White text `oklch(0.98 0 0)` - Ratio 11.8:1 ✓
  - Primary (Electric Blue `oklch(0.45 0.19 250)`): White text `oklch(0.98 0 0)` - Ratio 4.9:1 ✓
  - Secondary (Rich Purple `oklch(0.35 0.15 290)`): White text `oklch(0.98 0 0)` - Ratio 6.8:1 ✓
  - Accent (Warm Amber `oklch(0.68 0.16 60)`): Dark text `oklch(0.12 0.01 250)` - Ratio 9.1:1 ✓
  - Muted (Medium Slate `oklch(0.22 0.01 250)`): Light gray text `oklch(0.75 0 0)` - Ratio 4.6:1 ✓

## Font Selection

Typefaces should convey **technical precision with modern clarity**—monospace for code/specs, clean sans-serif for UI, with distinct hierarchy that guides through complex workflows.

- **Typographic Hierarchy**:
  - H1 (Section Headers - Projects, Build, Idea Lab): Inter Bold / 24px / -0.02em tracking / 1.2 line height
  - H2 (Genre Names, Agent Status): Inter Semibold / 20px / -0.01em tracking / 1.3 line height
  - H3 (Feature Labels, Pass Names): Inter Medium / 16px / normal tracking / 1.4 line height
  - Body (Descriptions, Help): Inter Regular / 14px / normal tracking / 1.5 line height
  - Small (Metadata, Scores): Inter Medium / 12px / 0.01em tracking / 1.4 line height
  - Code (Specs, Logs, Diffs): JetBrains Mono Regular / 13px / normal tracking / 1.6 line height
  - Buttons: Inter Semibold / 14px / 0.005em tracking

## Animations

Animations should be **purposeful and fast**, communicating system state transitions (idle → thinking → generating → verifying → done) and guiding attention through multi-step flows without delaying action.

- **Purposeful Meaning**: Agent status indicators pulse subtly when active; progress bars with elastic easing communicate LLM "thinking"; success states bloom with warm accent color; failures flash brief red then settle to muted state
- **Hierarchy of Movement**:
  - Critical: Build button press (haptic-style scale + glow), agent handoffs (slide + fade), Pass Report appearance (slide up from bottom)
  - Important: Idea Lab pitch selection (card lift + shadow), toggle changes (smooth color transition), tab switches (content crossfade)
  - Subtle: Hover states (gentle scale 1.02), focus rings (fade in), list items (stagger 40ms), token quota (count-up animation)

## Component Selection

- **Components**:
  - `Tabs` - Main navigation (Projects · Quick Build · Idea Lab · Build · Import · Adjust · Export)
  - `Card` - Genre cards, Idea Lab pitches, Pass Reports, Project tiles; customize with gradient borders for active states
  - `Button` - Primary (Build, Apply, Sync), Secondary (Cancel, Back), Ghost (auxiliary actions); add pulse animation to Build button when ready
  - `Dialog` - Agent error reports, confirmation prompts, plugin install instructions
  - `Progress` - Build pipeline stages with custom segments for each agent
  - `Switch` - High-signal toggles (mobile priority, monetization, co-op)
  - `Slider` - Numeric parameters (difficulty, session length, novelty/feasibility, complexity budget)
  - `Select` - Dropdowns for presets, LLM model selection, age rating
  - `Textarea` - Natural language change requests, inspiration drop-box
  - `Badge` - Genre tags, novelty/feasibility scores, agent status
  - `Separator` - Divide Idea Lab passes, separate toggle groups
  - `ScrollArea` - Code previews, logs, concept lists
  - `Accordion` - Deep customizer sections (Theme, Mechanics, Economy, Pacing)
  - `Tooltip` - Explain toggles, show full agent status, display token usage
  - `Alert` - Ollama detection, OpenAI key warnings, quota alerts
  - `Collapsible` - Optional sections in Pass 3 (Innovation Boosters, Content Safety)
- **Customizations**:
  - Custom `AgentPipeline` component showing Planner → Generator → Verifier → Packager with animated connectors
  - Custom `ConceptPitchCard` with novelty/feasibility radar chart and "Select/Tweak/Surprise" actions
  - Custom `DiffViewer` using JetBrains Mono with syntax highlighting for Luau code changes
  - Custom `PassReportCard` with collapsible rubric checklist and severity indicators
- **States**:
  - Buttons: Rest (subtle gradient), Hover (lift + glow), Active (scale down + brightness), Disabled (low opacity + no interaction), Loading (spinner overlay)
  - Cards: Rest (border subtle), Hover (border accent + lift), Selected (border primary + shadow), Active/Building (pulse border)
  - Toggles: Clear on/off with smooth slide transition (200ms) and color shift primary/muted
- **Icon Selection**:
  - `Cube` (Obby genre), `ArrowsClockwise` (Clickers), `Skull` (Zombies)
  - `Lightbulb` (Idea Lab), `Lightning` (Quick Build), `Play` (Build action)
  - `CheckCircle` (verification pass), `WarningCircle` (failures), `XCircle` (errors)
  - `GitBranch` (A/B branches), `ClockCounterClockwise` (rollback), `ArrowsLeftRight` (sync)
  - `Code` (view code), `Package` (export), `PlugConnected` (plugin)
  - `Robot` (LLM agent), `Brain` (AI thinking), `Sparkle` (novelty boost)
- **Spacing**:
  - Section padding: `p-6` (24px)
  - Card padding: `p-4` (16px)
  - Button padding: `px-6 py-2` (24px/8px)
  - Gap between cards: `gap-4` (16px)
  - Gap in toggle groups: `gap-6` (24px)
  - Navigation tabs: `gap-1` (4px) with `px-4` per tab
- **Mobile**:
  - Tabs collapse to dropdown menu
  - Genre cards stack vertically with full width
  - Toggle groups expand to single column
  - Deep customizer uses full-screen overlay with sticky header
  - Code/diff viewers use horizontal scroll with pinch-zoom
  - Agent pipeline rotates to vertical flow
  - Bottom action bar (sticky) for Build/Apply buttons
