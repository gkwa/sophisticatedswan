# List available recipes
default:
    @just --list

# Install dependencies and build project
setup:
    pnpm install
    pnpm run build

# Type check
typecheck:
    pnpm run typecheck

# Build for production
build:
    pnpm run build

# Build and watch for changes
dev:
    pnpm run dev

# Clean build artifacts
teardown:
    shx rm -rf dist node_modules
