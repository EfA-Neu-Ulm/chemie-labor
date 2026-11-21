import { defineConfig } from 'vitest/config';

// Unit-Tests laufen in Node (ohne Browser) – nur für die reine Logik in src/chem/logic.js und src/data/.
export default defineConfig({ test: { include: ['tests/unit/**/*.test.js'], environment: 'node' } });
