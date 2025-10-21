# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HumanifyJS is a JavaScript deobfuscation tool that uses Large Language Models (OpenAI, Gemini, or local LLMs) to rename variables and functions in minified/obfuscated code. The tool performs AST-level transformations using Babel to ensure code remains 1-1 equivalent while becoming human-readable.

**Critical principle**: LLMs only provide renaming suggestions. All structural transformations happen at the Babel AST level to guarantee functional equivalence.

## Development Commands

### Build and Run
```bash
npm run build              # Build using pkgroll
npm start                  # Run with tsx
npm run debug              # Run with Node.js debugger
```

### Testing
```bash
npm test                   # Run all tests (unit, e2e, llm)
npm run test:unit          # Run unit tests (*.test.ts)
npm run test:e2e           # Run e2e tests (*.e2etest.ts)
npm run test:llm           # Run LLM tests (*.llmtest.ts)
npm run test:openai        # OpenAI-specific tests
npm run test:gemini        # Gemini-specific tests
```

**Test file naming conventions**:
- `*.test.ts` - Unit tests (fast, no external dependencies)
- `*.e2etest.ts` - End-to-end tests (require build, run sequentially)
- `*.llmtest.ts` - LLM-dependent tests (require API keys or local models)

### Run Single Test
```bash
tsx --test src/path/to/file.test.ts
```

### Linting
```bash
npm run lint               # Run all linters
npm run lint:prettier      # Check code formatting
npm run lint:eslint        # Run ESLint
```

### CLI Usage (for testing)
```bash
# After building
node dist/index.mjs openai input.js
node dist/index.mjs openrouter input.js
node dist/index.mjs gemini input.js
node dist/index.mjs local input.js
node dist/index.mjs download 2b
```

## Architecture

### Core Pipeline Flow

```
Input File → Webcrack (unbundle) → Plugin Chain → Output
```

**Key file**: `src/unminify.ts` - Main orchestrator that:
1. Reads input file
2. Runs Webcrack to unbundle webpack bundles
3. Applies plugin chain to each extracted file
4. Writes output

### Plugin System

All plugins implement the interface: `(code: string) => Promise<string>`

**Standard plugin chain**:
1. **Babel plugins** (`src/plugins/babel/babel.ts`) - AST transformations
   - Convert `void 0` → `undefined`
   - Flip comparisons (literals on right side)
   - Expand exponential notation (`5e3` → `5000`)
   - Beautification

2. **Rename plugin** (one of):
   - `openai-rename.ts` - Uses OpenAI API
   - `openai-rename.ts` (reused) - OpenRouter (OpenAI-compatible API)
   - `gemini-rename.ts` - Uses Google Gemini API
   - `local-llm-rename.ts` - Uses local LLM via node-llama-cpp

3. **Prettier** (`src/plugins/prettier.ts`) - Final formatting

### Rename Plugin Architecture

Both OpenAI and local LLM renaming share the same core logic via `visitAllIdentifiers()`:

**File**: `src/plugins/local-llm-rename/visit-all-identifiers.ts`

**Process**:
1. Parse code to AST
2. Find all binding identifiers (variables/functions)
3. Sort by scope size (largest first - process globals first)
4. For each identifier:
   - Extract surrounding code context (windowed by `contextWindowSize`)
   - Call LLM with identifier name + context
   - Rename using Babel's `scope.rename()` (handles all references)
   - Prevent naming collisions by prefixing with `_` if needed
5. Transform AST back to code

**Critical invariant**: Uses Babel's `scope.rename()` to ensure all references to a binding are renamed atomically and correctly, preventing broken references.

### Command Structure

Each command lives in `src/commands/`:
- `openai.ts` - OpenAI mode
- `openrouter.ts` - OpenRouter mode (reuses openai-rename plugin)
- `gemini.ts` - Gemini mode
- `local.ts` - Local LLM mode
- `download.ts` - Download local models

Commands are registered in `src/index.ts` using Commander.js.

**Note**: OpenRouter command reuses the `openai-rename` plugin since OpenRouter provides an OpenAI-compatible API. Only the base URL and default model differ.

### Local LLM Details

**Files**:
- `src/plugins/local-llm-rename/llama.ts` - Initialize node-llama-cpp model
- `src/plugins/local-llm-rename/gbnf.ts` - Grammar-based constrained generation
- `src/plugins/local-llm-rename/define-filename.ts` - Infer file purpose
- `src/plugins/local-llm-rename/unminify-variable-name.ts` - Generate variable names

**Key concept**: Uses GBNF (Grammar-Based Notation Format) to constrain LLM output to valid JavaScript identifiers, ensuring reliability.

### Babel Utilities

**File**: `src/babel-utils.ts`

Helper function `transformWithPlugins()` wraps Babel's transform API with consistent configuration (no minification, no source maps, no comments).

### Module System

- **Type**: ESM (ES Modules)
- **TypeScript config**: `moduleResolution: "NodeNext"`, `module: "NodeNext"`
- **Important**: All imports must use `.js` extensions (not `.ts`) for ESM compatibility
- **Build tool**: pkgroll (outputs `dist/index.mjs`)

## Code Patterns

### Adding a New Babel Plugin

1. Create plugin object in `src/plugins/babel/babel.ts`:
```typescript
const myPlugin: PluginItem = {
  visitor: {
    NodeType(path) {
      // Transform logic
    }
  }
};
```

2. Add to plugin array in the default export

### Adding a New LLM Provider

1. Create `src/commands/yourprovider.ts` following the pattern in `openai.ts`
2. Create `src/plugins/yourprovider-rename.ts` - implement rename logic using `visitAllIdentifiers()`
3. Register in `src/index.ts`

### Working with AST Nodes

Always use `@babel/types` for type-safe AST manipulation:
```typescript
import * as t from "@babel/types";

if (t.isLiteral(node.left)) {
  // Type-safe access
}
```

## Important Notes

- **Never break functional equivalence**: All transformations must preserve runtime behavior
- **Context window size**: Configurable via `--contextSize` (default in `src/commands/default-args.ts`)
- **Progress tracking**: Use `src/progress.ts` for user feedback during long operations
- **Verbose mode**: Enable via `--verbose` flag, controlled by `src/verbose.ts`
- **Error handling**: Custom CLI errors use `src/cli-error.ts`
- **Environment variables**: Loaded via `src/env.ts` (supports `.env` files)

## Gotchas

1. **Babel traverse import**: `src/plugins/local-llm-rename/visit-all-identifiers.ts:5-9` contains a hack for pkgroll's ESM/CJS interop issues

2. **Test concurrency**: E2E and LLM tests run with `--test-concurrency=1` to avoid API rate limits and resource contention

3. **Model downloads**: Local models are large (GBs). Download once with `humanify download 2b`

4. **GPU support**: Local mode automatically detects GPU (Metal on macOS, CUDA on Linux) and falls back to CPU
