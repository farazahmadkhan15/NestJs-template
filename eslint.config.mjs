import antfu from '@antfu/eslint-config'

export default antfu(
  {
    typescript: {
      parserOptions: {
        project: 'tsconfig.eslint.json',
      },
    },
    jsonc: false,
    yaml: false,
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      '**/.husky/**',
      '**/.vscode/**',
      '**/.devcontainer/**',
      '**/.github/**',
      'eslint.config.mjs',
      'tsconfig*.json',
      'package.json',
      'package-lock.json',
      'yarn.lock',
      '*.yml',
      '*.yaml',
      '*.md',
      'migrations/**/*',
      'nest-cli.json',
      '*.config.js',
      'ormconfig.ts',
    ],
    rules: {
      'import/order': 0,
      'perfectionist/sort-exports': 'error',
      'perfectionist/sort-imports': ['error', {
        groups: ['type', 'builtin', 'external', 'internal-type', 'internal', 'parent-type', 'sibling-type', 'index-type', 'parent', 'sibling', 'index', 'object', 'unknown'],
        order: 'asc',
        type: 'natural',
      }],
      'perfectionist/sort-interfaces': 'error',
      'perfectionist/sort-object-types': 'error',
      'perfectionist/sort-objects': 'error',
      'no-console': 'off',
      'no-irregular-whitespace': 'off',
      'style/semi': ['error', 'never'],
      'style/function-paren-newline': ['error', 'multiline'],
      'style/padded-blocks': ['error', 'never', { allowSingleLineBlocks: true }],
      'style/padding-line-between-statements': ['error', { blankLine: 'always', next: '*', prev: ['block', 'block-like'] }],
      'ts/consistent-type-imports': ['error', { prefer: 'no-type-imports' }],
      'unicorn/no-array-for-each': 'error',
      'unicorn/no-for-loop': 'error',
      'unicorn/no-thenable': 'error',
      'unicorn/no-useless-spread': 'error',
      'unicorn/no-useless-switch-case': 'error',
      'node/prefer-global/buffer': 'off',
      'node/prefer-global/process': 'off',
      'node/no-path-concat': 'off',
      'no-restricted-globals': 'off',
      'unused-imports/no-unused-vars': 'warn',
      'unused-imports/no-unused-imports': 'warn',
      'ts/no-unused-expressions': 'warn',
      'style/max-statements-per-line': 'off',
    },
  },
  {
    files: ['**/*.ts'],
    rules: {
      'ts/naming-convention': [
        'error',
        {

          filter: {
            match: false,
            regex: '^_.*$|\\d+',
          },
          format: ['camelCase', 'PascalCase', 'snake_case', 'UPPER_CASE'],
          selector: 'default',
        },
        {
          format: ['PascalCase', 'UPPER_CASE'],
          selector: 'enum',
        },
        {
          format: ['PascalCase', 'UPPER_CASE'],
          selector: 'enumMember',
        },
        {
          format: ['camelCase', 'UPPER_CASE', 'PascalCase'],
          selector: 'variable',
        },
        {
          format: ['PascalCase'],
          selector: 'interface',
        },
        {
          format: ['PascalCase'],
          selector: 'typeLike',
        },
        {
          format: ['camelCase'],
          leadingUnderscore: 'forbid',
          modifiers: ['private'],
          selector: 'memberLike',
        }
      ],
    },
  },
)
