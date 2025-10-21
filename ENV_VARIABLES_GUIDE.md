# Environment Variables Guide

Complete guide to all supported environment variables in HumanifyJS.

## Quick Reference

| Variable | Purpose | Example Value |
|----------|---------|---------------|
| `OPENAI_API_KEY` | OpenAI authentication | `sk-proj-...` |
| `OPENAI_BASE_URL` | Custom OpenAI endpoint | `https://api.openai.com/v1` |
| `OPENAI_MODEL` | Default OpenAI model | `gpt-4o-mini` |
| `OPENROUTER_API_KEY` | OpenRouter authentication | `sk-or-v1-...` |
| `OPENROUTER_BASE_URL` | Custom OpenRouter endpoint | `https://openrouter.ai/api/v1` |
| `OPENROUTER_MODEL` | Default OpenRouter model | `anthropic/claude-3.5-sonnet` |
| `GEMINI_API_KEY` | Google Gemini authentication | `AIzaSy...` |
| `GEMINI_MODEL` | Default Gemini model | `gemini-1.5-flash` |

## Common .env Configurations

### Configuration 1: OpenAI Only
```bash
OPENAI_API_KEY=sk-proj-xxxxx
OPENAI_MODEL=gpt-4o-mini
```

**Usage:**
```bash
humanify openai input.js  # Uses gpt-4o-mini from .env
```

### Configuration 2: OpenRouter with Cheap Model
```bash
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=openai/gpt-4o-mini
```

**Usage:**
```bash
humanify openrouter input.js  # Uses gpt-4o-mini via OpenRouter
```

### Configuration 3: OpenRouter with Claude
```bash
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=anthropic/claude-3-haiku
```

**Usage:**
```bash
humanify openrouter input.js  # Uses Claude Haiku
```

### Configuration 4: OpenRouter with Free Tier
```bash
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=google/gemini-2.0-flash-exp:free
```

**Usage:**
```bash
humanify openrouter input.js  # Free!
```

### Configuration 5: Multiple Providers for Different Use Cases
```bash
# Development - use cheapest model
OPENAI_API_KEY=sk-proj-xxxxx
OPENAI_MODEL=gpt-4o-mini

# Production - use best model via OpenRouter
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet

# Backup - Google Gemini
GEMINI_API_KEY=AIzaSyxxxxx
GEMINI_MODEL=gemini-1.5-pro
```

**Usage:**
```bash
# Development
humanify openai input.js

# Production
humanify openrouter input.js

# Backup
humanify gemini input.js
```

### Configuration 6: Azure OpenAI
```bash
OPENAI_API_KEY=your-azure-key
OPENAI_BASE_URL=https://your-instance.openai.azure.com/v1
OPENAI_MODEL=gpt-4
```

**Usage:**
```bash
humanify openai input.js  # Uses Azure OpenAI
```

## Model Recommendations by Use Case

### For Testing/Development (Cheap & Fast)
```bash
# Option 1: OpenAI
OPENAI_MODEL=gpt-4o-mini

# Option 2: OpenRouter
OPENROUTER_MODEL=openai/gpt-4o-mini

# Option 3: Free tier
OPENROUTER_MODEL=google/gemini-2.0-flash-exp:free
```

### For Production (Best Quality)
```bash
# Option 1: OpenAI GPT-4
OPENAI_MODEL=gpt-4o

# Option 2: Claude via OpenRouter
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet

# Option 3: Claude Opus (highest quality)
OPENROUTER_MODEL=anthropic/claude-3-opus
```

### For Cost Optimization
```bash
# Use OpenRouter to compare prices
OPENROUTER_MODEL=openai/gpt-4o-mini          # ~$0.15/M tokens
OPENROUTER_MODEL=anthropic/claude-3-haiku    # ~$0.25/M tokens
OPENROUTER_MODEL=google/gemini-1.5-flash     # ~$0.075/M tokens
```

## Priority & Overrides

### Priority Order (Highest to Lowest)
1. Command-line flag (`--model`)
2. Environment variable (`OPENAI_MODEL`)
3. Default value (hardcoded in code)

### Example
```bash
# .env file
OPENAI_MODEL=gpt-4o-mini

# This uses gpt-4o-mini (from .env)
humanify openai input.js

# This uses gpt-4o (command-line override)
humanify openai --model="gpt-4o" input.js
```

## Base URL Use Cases

### Use Case 1: Azure OpenAI
```bash
OPENAI_BASE_URL=https://your-azure.openai.azure.com/v1
OPENAI_API_KEY=your-azure-key
OPENAI_MODEL=gpt-4
```

### Use Case 2: OpenAI-compatible Proxy
```bash
OPENAI_BASE_URL=https://your-proxy.com/v1
OPENAI_API_KEY=proxy-key
OPENAI_MODEL=gpt-4o-mini
```

### Use Case 3: Local OpenAI-compatible Server
```bash
OPENAI_BASE_URL=http://localhost:8080/v1
OPENAI_API_KEY=not-needed
OPENAI_MODEL=local-model
```

### Use Case 4: Custom OpenRouter Endpoint
```bash
OPENROUTER_BASE_URL=https://your-openrouter-proxy.com/v1
OPENROUTER_API_KEY=sk-or-v1-xxx
OPENROUTER_MODEL=anthropic/claude-3-haiku
```

## Complete .env Template

```bash
# ============================================
# HumanifyJS Configuration
# ============================================

# OpenAI
OPENAI_API_KEY=sk-proj-your-key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini

# OpenRouter (100+ models)
OPENROUTER_API_KEY=sk-or-v1-your-key
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet

# Google Gemini
GEMINI_API_KEY=AIzaSy-your-key
GEMINI_MODEL=gemini-1.5-flash

# ============================================
# Usage
# ============================================
# humanify openai input.js       - Uses OPENAI_MODEL
# humanify openrouter input.js   - Uses OPENROUTER_MODEL
# humanify gemini input.js       - Uses GEMINI_MODEL
```

## Verification

### Check if Environment Variables are Loaded
```bash
# Create test .env
cat > .env << 'EOF'
OPENAI_API_KEY=sk-test
OPENAI_MODEL=gpt-4o
EOF

# Verify (should show gpt-4o in help)
humanify openai --help | grep "default:"
```

### Debug Environment Variables
```bash
# Check what's loaded
node -e "require('dotenv').config(); console.log({
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL,
  GEMINI_MODEL: process.env.GEMINI_MODEL
})"
```

## Troubleshooting

### Model Not Being Used from .env

**Problem**: CLI still uses default model instead of .env value

**Solutions**:
1. Check .env is in current directory: `ls -la .env`
2. Verify variable name (no typos): `cat .env`
3. Restart terminal after creating .env
4. Check with verbose mode: `humanify openai --verbose input.js`

### Base URL Not Working

**Problem**: Still connecting to default endpoint

**Solutions**:
1. Verify URL format includes `/v1`: `OPENAI_BASE_URL=https://host/v1`
2. Check URL is accessible: `curl $OPENAI_BASE_URL/models`
3. Verify API key works with custom endpoint

## See Also

- [CONFIGURATION.md](CONFIGURATION.md) - Full configuration guide
- [.env.example](.env.example) - Example configuration file
- [.env.usage-example](.env.usage-example) - More usage examples
- [OPENROUTER.md](OPENROUTER.md) - OpenRouter-specific guide
