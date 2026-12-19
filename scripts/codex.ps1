# Codex-specific convenience entry point; native permissions and hook trust still apply.
& python (Join-Path $PSScriptRoot 'harness.py') run --provider codex @args
exit $LASTEXITCODE
