# Using OpenRouter with HumanifyJS

OpenRouter (https://openrouter.ai/) provides unified access to multiple LLM providers through a single API. This allows you to use models from Anthropic, OpenAI, Google, Meta, and others with one API key.

## Why OpenRouter?

- **Multiple models**: Access Claude, GPT-4, Gemini, Llama, and more
- **One API key**: No need to manage separate keys for each provider
- **Cost comparison**: See pricing across providers
- **Fallback support**: Automatically fallback to alternative models
- **Free tier**: Some models offer free credits

## Getting Started

### 1. Get an API Key

1. Visit https://openrouter.ai/
2. Sign up for an account
3. Go to Keys section
4. Create a new API key

### 2. Set Environment Variable (Optional)

```bash
export OPENROUTER_API_KEY="your-api-key-here"
```

Or create a `.env` file:
```
OPENROUTER_API_KEY=your-api-key-here
```

### 3. Use with HumanifyJS

```bash
# Using environment variable
humanify openrouter input.js

# Or pass API key directly
humanify openrouter --apiKey="your-key" input.js

# Specify a different model
humanify openrouter --model="openai/gpt-4o-mini" input.js
humanify openrouter --model="anthropic/claude-3-haiku" input.js
humanify openrouter --model="google/gemini-2.0-flash-exp:free" input.js
```

## Available Models

Popular models for code deobfuscation:

### Fast & Cheap (Recommended for testing)
- `openai/gpt-4o-mini` - Very fast, low cost
- `anthropic/claude-3-haiku` - Fast, good quality
- `google/gemini-2.0-flash-exp:free` - Free tier available

### High Quality (Recommended for production)
- `anthropic/claude-3.5-sonnet` (default) - Best balance
- `openai/gpt-4o` - Strong reasoning
- `anthropic/claude-3-opus` - Highest quality

### Free Tier
- `google/gemini-2.0-flash-exp:free` - Free with limits
- `meta-llama/llama-3.2-3b-instruct:free` - Free smaller model

See full list at: https://openrouter.ai/models

## Command Options

```bash
humanify openrouter --help

Options:
  -m, --model <model>          Model name (default: anthropic/claude-3.5-sonnet)
  -o, --outputDir <output>     Output directory (default: "output")
  -k, --apiKey <apiKey>        API key (or use OPENROUTER_API_KEY env var)
  --baseURL <baseURL>          Custom base URL (default: https://openrouter.ai/api/v1)
  --verbose                    Show verbose output
  --contextSize <contextSize>  Context window size (default: 1000)
```

## Cost Estimation

OpenRouter charges vary by model. Estimate token usage:

```bash
# Rough estimate: 2 tokens per character
echo "$((2 * $(wc -c < yourfile.js)))"
```

Check current pricing at: https://openrouter.ai/models

## Examples

### Example 1: Fast deobfuscation with free tier
```bash
humanify openrouter \
  --model="google/gemini-2.0-flash-exp:free" \
  minified.js
```

### Example 2: High quality with Claude
```bash
humanify openrouter \
  --model="anthropic/claude-3.5-sonnet" \
  --apiKey="sk-or-xxx" \
  obfuscated.js
```

### Example 3: Custom context size
```bash
humanify openrouter \
  --model="openai/gpt-4o-mini" \
  --contextSize=2000 \
  large-file.js
```

## Troubleshooting

### "API key not found"
Set the `OPENROUTER_API_KEY` environment variable or use `--apiKey` flag.

### "Model not found"
Check the model name at https://openrouter.ai/models. Model names are case-sensitive.

### Rate limits
OpenRouter has rate limits per model. Use `--verbose` to see detailed error messages.

## Comparison with Other Modes

| Mode | Cost | Speed | Quality | Privacy |
|------|------|-------|---------|---------|
| OpenRouter | Varies by model | Fast | High | Data sent to provider |
| OpenAI | Per usage | Fast | High | Data sent to OpenAI |
| Gemini | Per usage | Fast | Good | Data sent to Google |
| Local | Free | Slow | Medium | Fully private |

## Advanced: Custom Base URL

You can use OpenRouter-compatible services:

```bash
humanify openrouter \
  --baseURL="https://your-proxy.com/v1" \
  --apiKey="your-key" \
  input.js
```
