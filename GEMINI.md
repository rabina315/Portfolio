# Rabina Portfolio — Engineering & Design Guidelines

## Core Rules
- **Strict TypeScript**: Zero `any` types anywhere in the codebase. Prefer `unknown` with explicit type guards, `readonly` interfaces, and discriminated unions.
- **Strict Decoupling**: Keep UI components in `src/components/` completely decoupled from business logic in `src/core/`.
  - `src/core/` (DSA & LLD layers) must contain zero React, DOM, or browser API imports.
  - `src/components/` may invoke `src/core/` engines and strategy contexts (e.g., `TerminalEngine`, `ProjectFilterContext`) and render their outputs, without re-implementing core algorithms or filtering logic inline in JSX.

## Design Aesthetic
- **Theme**: Dark cyberpunk bento-grid
- **Palette**:
  - Matte black canvas: `#09090b`
  - Dark bento cards: `#121215`
  - Subtle 1px borders: `#27272a` (`border-zinc-800`)
  - Emerald / mint accents: `#34d399` (`emerald-400`)
- **Typography**:
  - UI & Headings: `Plus Jakarta Sans` (`--font-plus-jakarta`)
  - Terminal, tags & monospace badges: `JetBrains Mono` (`--font-jetbrains-mono`)
