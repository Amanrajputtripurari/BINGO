# Graph Report - BINGO  (2026-06-17)

## Corpus Check
- 65 files · ~15,809 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 440 nodes · 502 edges · 40 communities (28 shown, 12 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 19 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fdc4db87`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 39|Community 39]]

## God Nodes (most connected - your core abstractions)
1. `InternalRoom` - 30 edges
2. `compilerOptions` - 23 edges
3. `compilerOptions` - 16 edges
4. `RoomStore` - 15 edges
5. `scripts` - 12 edges
6. `compilerOptions` - 11 edges
7. `TurnManager` - 10 edges
8. `GameService` - 9 edges
9. `BINGO - Real-Time Multiplayer` - 9 edges
10. `RoomService` - 8 edges

## Surprising Connections (you probably didn't know these)
- `getSocket()` --calls--> `io`  [INFERRED]
  client/src/services/socket.ts → server/src/index.ts
- `EmojiLayer()` --calls--> `useGameContext()`  [INFERRED]
  client/src/App.tsx → client/src/contexts/GameProvider.tsx
- `BingoLetter()` --calls--> `cn()`  [INFERRED]
  client/src/components/BingoLogo.tsx → client/src/utils/cn.ts
- `BingoLogo()` --calls--> `cn()`  [INFERRED]
  client/src/components/BingoLogo.tsx → client/src/utils/cn.ts
- `EmojiPicker()` --calls--> `cn()`  [INFERRED]
  client/src/components/EmojiPicker.tsx → client/src/utils/cn.ts

## Import Cycles
- None detected.

## Communities (40 total, 12 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.10
Nodes (14): GameService, IoServer, countCompletedLines(), isNumberOnBoard(), LINE_INDICES, assignRank(), finalizeHeadToHead(), getActivePlayerIds() (+6 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (25): compilerOptions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, ignoreDeprecations, jsx, lib, module (+17 more)

### Community 2 - "Community 2"
Cohesion: 0.08
Nodes (14): ReconnectGuard(), ReconnectGuardProps, GameContext, GameContextValue, useGameContext(), useGame(), useRoom(), GamePage() (+6 more)

### Community 3 - "Community 3"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, @types/canvas-confetti, @types/node (+6 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (22): IoServer, IoSocket, createEmptyRoom(), createPlayer(), RoomService, ActivityEntry, ClientToServerEvents, EmojiReactionEvent (+14 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (14): BingoLetter(), BingoLetterProps, BingoLogo(), BingoLogoProps, LETTERS, EmojiPicker(), EmojiPickerProps, PanelPosition (+6 more)

### Community 6 - "Community 6"
Cohesion: 0.10
Nodes (19): dependencies, cors, express, socket.io, uuid, devDependencies, tsx, @types/cors (+11 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (29): dependencies, canvas-confetti, class-variance-authority, clsx, lucide-react, @radix-ui/react-dialog, @radix-ui/react-scroll-area, @radix-ui/react-slot (+21 more)

### Community 8 - "Community 8"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+9 more)

### Community 9 - "Community 9"
Cohesion: 0.14
Nodes (10): ThemeToggle(), getSystemTheme(), ResolvedTheme, resolveTheme(), Theme, ThemeContext, ThemeContextValue, ThemeProvider() (+2 more)

### Community 10 - "Community 10"
Cohesion: 0.16
Nodes (13): Action, actionTypes, dispatch(), genId(), listeners, memoryState, reducer(), State (+5 more)

### Community 11 - "Community 11"
Cohesion: 0.11
Nodes (17): devDependencies, concurrently, name, private, scripts, build, build:prod, dev (+9 more)

### Community 12 - "Community 12"
Cohesion: 0.14
Nodes (13): ActivityEntry, ClientToServerEvents, EmojiReactionEvent, ErrorCode, GAME_CONSTANTS, Player, PlayerStatus, QuickEmojiName (+5 more)

### Community 13 - "Community 13"
Cohesion: 0.11
Nodes (17): BINGO - Real-Time Multiplayer, Build, Development, Development, Environment Variables, Environment variables (production), Features, Getting Started (+9 more)

### Community 14 - "Community 14"
Cohesion: 0.15
Nodes (12): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, outDir, resolveJsonModule, rootDir (+4 more)

### Community 15 - "Community 15"
Cohesion: 0.18
Nodes (9): registerSocketHandlers(), connectSocket(), getSocket(), app, CLIENT_DIST, __dirname, __filename, httpServer (+1 more)

### Community 16 - "Community 16"
Cohesion: 0.29
Nodes (3): BingoBoardProps, cellCenter(), lineEndpoints()

### Community 17 - "Community 17"
Cohesion: 0.25
Nodes (7): Toast, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, ToastViewport

### Community 18 - "Community 18"
Cohesion: 0.29
Nodes (3): EMOJI_SCALE, QUICK_EMOJI_LABELS, QuickEmojiName

### Community 20 - "Community 20"
Cohesion: 0.50
Nodes (3): EmojiReactionOverlayProps, FloatingEmoji(), useMemoOffset()

### Community 21 - "Community 21"
Cohesion: 0.40
Nodes (3): medalColors, rankBg, RankingsPanelProps

### Community 22 - "Community 22"
Cohesion: 0.40
Nodes (4): Card, CardContent, CardHeader, CardTitle

### Community 23 - "Community 23"
Cohesion: 0.40
Nodes (3): BoardLine, LINE_STROKE_COLORS, LineKind

### Community 28 - "Community 28"
Cohesion: 0.83
Nodes (3): connect(), delay(), run()

### Community 29 - "Community 29"
Cohesion: 0.50
Nodes (3): Button, ButtonProps, buttonVariants

### Community 39 - "Community 39"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + TypeScript + Vite

## Knowledge Gaps
- **238 isolated node(s):** `name`, `private`, `version`, `type`, `dev` (+233 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `InternalRoom` connect `Community 0` to `Community 4`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Why does `RoomStore` connect `Community 0` to `Community 4`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **What connects `name`, `private`, `version` to the rest of the system?**
  _238 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07977207977207977 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._