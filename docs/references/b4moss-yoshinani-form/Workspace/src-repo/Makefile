# Root entrypoint for @b4moss/yoshinani-form
# npm package lives under ./src

SRC_DIR := src

.PHONY: help install dev typecheck test test-watch storybook build pack clean

help:
	@echo "Available targets:"
	@echo "  help         Show this help"
	@echo "  install      Install npm dependencies under $(SRC_DIR)/"
	@echo "  dev          Start Vite demo server"
	@echo "  storybook    Start Storybook (local only)"
	@echo "  typecheck    Run TypeScript compiler (no emit)"
	@echo "  test         Run Vitest"
	@echo "  test-watch   Run Vitest in watch mode"
	@echo "  build        Build library into $(SRC_DIR)/dist"
	@echo "  pack         npm pack --dry-run"
	@echo "  clean        Remove dist and coverage"

install:
	npm --prefix $(SRC_DIR) install

dev:
	npm --prefix $(SRC_DIR) run dev

storybook:
	npm --prefix $(SRC_DIR) run storybook

typecheck:
	npm --prefix $(SRC_DIR) run typecheck

test:
	npm --prefix $(SRC_DIR) test

test-watch:
	npm --prefix $(SRC_DIR) run test:watch

build:
	npm --prefix $(SRC_DIR) run build

pack:
	npm --prefix $(SRC_DIR) run pack:dry

clean:
	rm -rf $(SRC_DIR)/dist $(SRC_DIR)/coverage
