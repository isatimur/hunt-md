#!/usr/bin/env node
// Entry point for `npx github:isatimur/hunt-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/hunt-md/scripts/hunt-md.mjs';

main();
