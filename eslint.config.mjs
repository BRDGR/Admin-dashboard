import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const BARREL_BAN_PATHS = [
  {
    name: "@/components/ui",
    message: "Barrel import banned. Import directly from @ui/<Component>.",
  },
  {
    name: "@/components/layout",
    message:
      "Barrel import banned. Import directly from @/components/layout/<Component>.",
  },
  {
    name: "@/lib/http",
    message:
      "Barrel import banned. Import directly from @http/<module> (e.g. @http/api-client).",
  },
  {
    name: "@/lib/types",
    message:
      "Barrel import banned. Import feature types from @features/<feature>/types/<file>.types or shared envelope from @/lib/types/common.types.",
  },
];

const BARREL_INDEX_PATTERNS = [
  {
    group: [
      "@/**/index",
      "@http/index",
      "@features/**/index",
      "@ui/index",
    ],
    message:
      "Barrel index imports are banned under FDMFA. Import the specific leaf file directly.",
  },
];

const DATABASE_SDK_PATTERNS = [
  {
    group: [
      "firebase",
      "firebase/*",
      "firebase-admin",
      "firebase-admin/*",
      "@/lib/firebase/*",
      "@/lib/server/*",
    ],
    message:
      "FDMFA Principle #9: Direct database SDK dependencies are forbidden in frontend feature/UI layers. Consume HTTP APIs via @features/*/api/* instead.",
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // 1. Global Anti-Barrel Rule
  {
    files: ["**/*.{ts,tsx,mts}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: BARREL_BAN_PATHS,
          patterns: BARREL_INDEX_PATTERNS,
        },
      ],
    },
  },

  // 2. Database Quarantine: Zero direct DB SDKs in frontend features, UI, context, or admin pages
  {
    files: [
      "features/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "context/**/*.{ts,tsx}",
      "app/(admin)/**/*.{ts,tsx}",
      "app/login/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: BARREL_BAN_PATHS,
          patterns: [...BARREL_INDEX_PATTERNS, ...DATABASE_SDK_PATTERNS],
        },
      ],
    },
  },

  // 3. Shared UI Isolation: components/ui/** stays 100% business-agnostic
  {
    files: ["components/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: BARREL_BAN_PATHS,
          patterns: [
            ...BARREL_INDEX_PATTERNS,
            ...DATABASE_SDK_PATTERNS,
            {
              group: ["@features/*", "@/features/*", "@http/api-client", "@/lib/http/api-client"],
              message:
                "Shared UI primitives in components/ui/ must remain business-agnostic and cannot import from features/ or api-client.",
            },
          ],
        },
      ],
    },
  },

  // 4. Pure Type Contracts: features/*/types/** & lib/types/** cannot import runtime APIs, hooks, or UI
  {
    files: ["features/*/types/**/*.{ts,tsx}", "lib/types/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: BARREL_BAN_PATHS,
          patterns: [
            ...BARREL_INDEX_PATTERNS,
            ...DATABASE_SDK_PATTERNS,
            {
              group: [
                "@http/*",
                "@/lib/http/*",
                "@features/*/api/*",
                "@features/*/hooks/*",
                "@features/*/tables/*",
                "@features/*/drawers/*",
                "@features/*/modals/*",
                "@features/*/forms/*",
                "@features/*/components/*",
                "@ui/*",
                "@/components/*",
                "@/context/*",
                "@/app/*",
              ],
              message:
                "Type files must contain pure TypeScript contracts only — no runtime APIs, hooks, contexts, or UI imports.",
            },
          ],
        },
      ],
    },
  },

  // 5. Pure API Client Files: features/*/api/** cannot import React hooks, context, or UI
  {
    files: ["features/*/api/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: BARREL_BAN_PATHS,
          patterns: [
            ...BARREL_INDEX_PATTERNS,
            ...DATABASE_SDK_PATTERNS,
            {
              group: [
                "@features/*/hooks/*",
                "@features/*/tables/*",
                "@features/*/drawers/*",
                "@features/*/modals/*",
                "@features/*/forms/*",
                "@features/*/components/*",
                "@ui/*",
                "@/components/*",
                "@/context/*",
                "@/app/*",
                "../hooks/*",
                "../tables/*",
                "../drawers/*",
                "../modals/*",
                "../forms/*",
                "../components/*",
              ],
              message:
                "Feature API modules cannot depend on React hooks, contexts, or UI components.",
            },
          ],
        },
      ],
    },
  },

  // 6. Thin Route Shells & Components: Never call raw @http/api-client directly
  {
    files: ["app/(admin)/**/*.{ts,tsx}", "components/layout/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: BARREL_BAN_PATHS,
          patterns: [
            ...BARREL_INDEX_PATTERNS,
            ...DATABASE_SDK_PATTERNS,
            {
              group: ["@http/api-client", "@/lib/http/api-client"],
              message:
                "Pages and layout components must compose feature views/hooks (@features/*) instead of calling @http/api-client directly.",
            },
          ],
        },
      ],
    },
  },

  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "scripts/**",
  ]),
]);

export default eslintConfig;
