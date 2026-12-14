# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `hunt-md` for Claude Code, Cursor, Codex and other agents. The skill asks for the hiding places, writes a JSON file, validates the chain, shows theme previews and renders the hunt.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Print-ready HTML for A4 and US Letter: fold-and-hide clue cards, a host sheet, an optional team score card and a finish certificate.
- Six clue styles: riddle, rhyme, picture-word, scrambled word, number code and map snippet. Scrambled words and codes decode back to the answer.
- Chain checks: no stop reached twice, no orphan stop, every clue leads to its target.
- Five themes: `birthday`, `office`, `outdoor`, `holiday` and `pirate`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/hunt-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/hunt-md/releases/tag/v0.1.0
