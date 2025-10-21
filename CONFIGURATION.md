# Configuration Guide

HumanifyJS supports configuration through environment variables and command-line arguments.

## Environment Variables Setup

### Method 1: Using .env File (Recommended)

1. Copy the example file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your API keys:
```bash
# .env file
OPENAI_API_KEY=sk-...
OPENROUTER_API_KEY=sk-or-v1-...
GEMINI_API_KEY=...
```

3. Use humanify without specifying keys:
```bash
humanify openai input.js       # Uses OPENAI_API_KEY from .env
humanify openrouter input.js   # Uses OPENROUTER_API_KEY from .env
humanify gemini input.js       # Uses GEMINI_API_KEY from .env
```

### Method 2: Export Environment Variables

```bash
# Linux/macOS
export OPENAI_API_KEY="sk-..."
export OPENROUTER_API_KEY="sk-or-v1-..."
export GEMINI_API_KEY="..."

# Windows (PowerShell)
$env:OPENAI_API_KEY="sk-..."
$env:OPENROUTER_API_KEY="sk-or-v1-..."
$env:GEMINI_API_KEY="..."

# Windows (CMD)
set OPENAI_API_KEY=sk-...
set OPENROUTER_API_KEY=sk-or-v1-...
set GEMINI_API_KEY=...
```

### Method 3: Inline Environment Variables

```bash
OPENAI_API_KEY=sk-... humanify openai input.js
OPENROUTER_API_KEY=sk-or-... humanify openrouter input.js
```

## Supported Environment Variables

### OpenAI
| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key | (required) |
| `OPENAI_BASE_URL` | Custom API endpoint | `https://api.openai.com/v1` |
| `OPENAI_MODEL` | Default model to use | `gpt-4o-mini` |

**Get your key**: https://platform.openai.com/api-keys

### OpenRouter
| Variable | Description | Default |
|----------|-------------|---------|
| `OPENROUTER_API_KEY` | Your OpenRouter API key | (required) |
| `OPENROUTER_BASE_URL` | Custom API endpoint | `https://openrouter.ai/api/v1` |
| `OPENROUTER_MODEL` | Default model to use | `anthropic/claude-3.5-sonnet` |

**Get your key**: https://openrouter.ai/keys

### Gemini
| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Your Google AI Studio API key | (required) |
| `GEMINI_MODEL` | Default model to use | `gemini-1.5-flash` |

**Get your key**: https://aistudio.google.com/app/apikey

### Local LLM
No environment variables needed. Models are cached in:
- **macOS/Linux**: `~/.cache/node-llama-cpp/`
- **Windows**: `%LOCALAPPDATA%\node-llama-cpp\`

## Command-Line Arguments

All environment variables can be overridden with command-line flags:

### Override API Keys
```bash
# Override OpenAI key
humanify openai --apiKey="sk-different-key" input.js

# Override OpenRouter key
humanify openrouter --apiKey="sk-or-different" input.js

# Override Gemini key
humanify gemini --apiKey="different-key" input.js
```

### Override Base URLs

```bash
# Use OpenAI-compatible endpoint (e.g., Azure OpenAI)
humanify openai --baseURL="https://your-instance.openai.azure.com/v1" input.js

# Use OpenRouter-compatible proxy
humanify openrouter --baseURL="https://your-proxy.com/v1" input.js
```

### Specify Models

```bash
# OpenAI - different model
humanify openai --model="gpt-4o" input.js

# OpenRouter - choose from 100+ models
humanify openrouter --model="anthropic/claude-3-haiku" input.js
humanify openrouter --model="google/gemini-2.0-flash-exp:free" input.js

# Gemini - different model
humanify gemini --model="gemini-1.5-pro" input.js

# Local - download and use different model
humanify download 7b
humanify local --model="7b" input.js
```

## Priority Order

Command-line arguments override environment variables:

```bash
# Even if .env has OPENAI_API_KEY=sk-aaa
# This will use sk-bbb
humanify openai --apiKey="sk-bbb" input.js
```

## Examples

### Example 1: .env File (Best Practice)

**`.env`:**
```bash
OPENAI_API_KEY=sk-proj-xxx
OPENROUTER_API_KEY=sk-or-v1-xxx
GEMINI_API_KEY=AIzaSyxxx
```

**Usage:**
```bash
# Automatically uses keys from .env
humanify openai input.js
humanify openrouter input.js
humanify gemini input.js
```

### Example 2: Multiple Projects

**`~/humanify.env`:**
```bash
OPENAI_API_KEY=sk-xxx
OPENROUTER_API_KEY=sk-or-xxx
```

**Usage:**
```bash
# Load env from custom file
set -a
source ~/humanify.env
set +a

humanify openai input.js
```

### Example 3: CI/CD Environment

**GitHub Actions:**
```yaml
- name: Deobfuscate code
  env:
    OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
  run: |
    humanify openai obfuscated.js
```

### Example 4: Docker

**Dockerfile:**
```dockerfile
FROM node:20
WORKDIR /app
COPY . .
RUN npm install -g humanifyjs

ENV OPENROUTER_API_KEY=""
CMD ["humanify", "openrouter", "input.js"]
```

**Run:**
```bash
docker run -e OPENROUTER_API_KEY=sk-or-xxx myapp
```

## Security Best Practices

### ✅ DO:
- Use `.env` files for local development
- Add `.env` to `.gitignore` (already done)
- Use environment variables in CI/CD (GitHub Secrets, etc.)
- Rotate API keys regularly
- Use read-only API keys when possible

### ❌ DON'T:
- Commit API keys to Git
- Share your `.env` file
- Hard-code API keys in source code
- Use production keys for testing

## Troubleshooting

### "API key not found"

**Problem**: No API key provided

**Solutions**:
```bash
# Check if .env exists
ls -la .env

# Check if variable is set
echo $OPENAI_API_KEY

# Manually set it
export OPENAI_API_KEY="sk-..."

# Or use --apiKey flag
humanify openai --apiKey="sk-..." input.js
```

### ".env file not loading"

**Problem**: Environment variables not read from .env

**Check**:
1. File must be named exactly `.env` (not `.env.txt`)
2. File must be in the project root directory
3. Format: `KEY=value` (no spaces around `=`)
4. Restart your terminal after creating `.env`

**Debug**:
```bash
# Test if dotenv is working
node -e "require('dotenv').config(); console.log(process.env.OPENAI_API_KEY)"
```

### Custom .env location

If you want to use a different location:

```bash
# Load from custom path
export $(cat ~/my-keys.env | xargs)
humanify openai input.js
```

## Advanced Configuration

### Using Multiple Accounts

```bash
# Project A - uses OpenAI account A
cd ~/project-a
cat > .env << EOF
OPENAI_API_KEY=sk-account-a
EOF
humanify openai input.js

# Project B - uses OpenAI account B
cd ~/project-b
cat > .env << EOF
OPENAI_API_KEY=sk-account-b
EOF
humanify openai input.js
```

### Conditional Configuration

```bash
# Use different keys for dev/prod
if [ "$ENV" = "production" ]; then
  export OPENAI_API_KEY="$PROD_OPENAI_KEY"
else
  export OPENAI_API_KEY="$DEV_OPENAI_KEY"
fi

humanify openai input.js
```

### Proxy Configuration

For OpenAI-compatible proxies (Azure, custom endpoints):

```bash
# .env
OPENAI_BASE_URL=https://your-azure-instance.openai.azure.com/v1
OPENAI_API_KEY=your-azure-key
```

```bash
humanify openai input.js
```

## See Also

- [README.md](README.md) - General usage guide
- [OPENROUTER.md](OPENROUTER.md) - OpenRouter-specific guide
- [.env.example](.env.example) - Example configuration file
