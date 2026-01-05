# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a NestJS REST API starter kit using TypeScript, PostgreSQL (via TypeORM), and JWT authentication. The application follows a modular monolithic architecture with RBAC (Role-Based Access Control).

**Key Technologies:**
- NestJS 11 (Node.js framework)
- TypeORM (PostgreSQL ORM)
- JWT with RS256 (public/private key authentication)
- Winston (logging)
- Passport (authentication strategies)
- Swagger/OpenAPI (auto-generated API docs)
- Jest (testing)

## Essential Commands

### Development
```bash
yarn install              # Install dependencies
yarn start:dev           # Run in watch mode
yarn start:debug         # Run with debugger
yarn build               # Build for production
yarn start:prod          # Run production build
```

### Code Quality
```bash
yarn lint                # Run ESLint
yarn lint:fix            # Auto-fix ESLint issues
yarn format              # Format with Prettier
yarn test                # Run unit tests with Jest
yarn test:watch          # Run tests in watch mode
yarn test:cov            # Generate test coverage
yarn test:e2e            # Run e2e tests
```

### Database Migrations
```bash
# Generate migration (replace CreateUsers with migration name)
yarn migration:generate --name=CreateUsers

yarn migration:run       # Run pending migrations
yarn migration:revert    # Revert last migration
```

### Documentation
```bash
yarn doc:serve           # Serve API docs on http://localhost:8001
yarn doc:generate        # Generate static API docs
```

### Docker
```bash
docker compose up        # Start app with PostgreSQL
docker compose exec app yarn migration:run  # Run migrations in container
```

## Architecture & Key Patterns

### Module Structure
Each domain module (auth, user, article) follows this structure:
```
module/
├── constants/        # Business logic constants
├── controllers/      # HTTP request handlers
├── decorators/       # Custom parameter decorators
├── dtos/            # Data Transfer Objects (validation schemas)
├── entities/        # TypeORM entities (database models)
├── guards/          # Route guards (authorization)
├── repositories/    # Custom repository methods (optional)
├── services/        # Business logic
├── strategies/      # Passport authentication strategies
└── module.module.ts # Module definition
```

### Shared Module (`src/shared/`)
Common cross-cutting concerns:
- **acl/**: Access Control List implementation for RBAC
  - `AclRule` interface defines permission rules
  - `AclService` checks if actor can perform action on resource
- **configs/**: Centralized configuration via `@nestjs/config`
- **filters/**: Global exception handlers (e.g., `AllExceptionsFilter`)
- **interceptors/**: Request/response transformation
- **logger/**: Winston-based logging module
- **middlewares/**: Request processing (e.g., `RequestIdMiddleware`)
- **request-context/**: Async local storage for request context

### Authentication & Authorization

**JWT Configuration:**
- Uses RS256 (asymmetric) encryption
- Requires base64-encoded public/private key pair in `.env`
- Generate keys with: `./scripts/generate-jwt-keys` (Docker) or SSH commands (see README)
- Access tokens and refresh tokens have separate expiration times

**Key Files:**
- `src/auth/strategies/jwt-auth.strategy.ts`: Main JWT validation
- `src/auth/strategies/jwt-refresh.strategy.ts`: Refresh token validation
- `src/auth/guards/jwt-auth.guard.ts`: Protected route guard
- `src/auth/decorators/public.decorator.ts`: Mark routes as public

**RBAC System:**
- Roles defined in `src/auth/constants/role.constant.ts`
- Actions defined in `src/shared/acl/action.constant.ts`
- Rules checked via `AclService.forActor(actor).canDoAction(action).on(resource)`

### Database & ORM

**TypeORM Configuration:**
- Config file: `ormconfig.ts` (uses DataSource API)
- Entities: Located in `*/entities/*.entity.ts`
- Migrations: Generated in `migrations/` directory
- Connection configured via environment variables (see `.env.template`)

**Important TypeORM Patterns:**
- Always use `@InjectRepository()` for repository injection
- Entities use decorators like `@Entity()`, `@Column()`, `@ManyToOne()`, etc.
- Migrations are NOT auto-run; must be executed manually

### Request/Response Flow

1. **Request enters** → `RequestIdMiddleware` assigns unique ID
2. **Global prefix**: All routes prefixed with `/api/v1`
3. **Validation**: Global `ValidationPipe` validates DTOs using `class-validator`
4. **Guards**: `JwtAuthGuard` validates JWT, then `RolesGuard` checks permissions
5. **Controller**: Routes to appropriate handler
6. **Service**: Executes business logic
7. **Response**: Auto-transformed and logged

### Swagger/OpenAPI

- Accessible at: `http://localhost:3000/swagger`
- DTOs automatically generate schema using `@ApiProperty()` decorators
- Use `SwaggerBaseApiResponse<T>(type)` wrapper for consistent response types
- Auth endpoints use `@ApiTags()` and `@ApiBearerAuth()` decorators

## Configuration & Environment

**Required Environment Variables** (see `.env.template`):
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`
- `JWT_PUBLIC_KEY_BASE64`, `JWT_PRIVATE_KEY_BASE64`
- `JWT_ACCESS_TOKEN_EXP_IN_SEC`, `JWT_REFRESH_TOKEN_EXP_IN_SEC`
- `DEFAULT_ADMIN_USER_PASSWORD`
- `APP_PORT` (default: 3000)

**Configuration Access:**
- Inject `ConfigService` from `@nestjs/config`
- Access with: `configService.get<Type>('key.path')`
- Validation happens at startup via Joi schema

## Code Style & Linting

**ESLint Configuration:**
- Uses Antfu's ESLint config (flat config format in `eslint.config.mjs`)
- No semicolons (`style/semi: 'never'`)
- Import sorting via `perfectionist/sort-imports`
- TypeScript naming conventions enforced
- Ignores: migrations, config files, YAML/JSON files

**Pre-commit Hooks (Husky v9):**
- Runs `lint-staged` which auto-fixes TypeScript files
- Commits must follow Conventional Commits format (enforced by commitlint)

## Testing

**Unit Tests:**
- Colocated with source files: `*.spec.ts`
- Use `@nestjs/testing` to create testing modules
- Mock repositories with `jest.fn()`

**E2E Tests:**
- Located in `test/` directory
- Config: `test/jest-e2e.json`
- Use `supertest` for HTTP testing

**Jest Configuration:**
- Root dir: `src/`
- Coverage ignores: `*.module.ts` files
- Test environment: `node`

## Common Patterns & Gotchas

### DTO Validation
- DTOs must use `class-validator` decorators
- Use `@IsOptional()` for optional fields
- Use `@Type(() => Class)` for nested objects
- Swagger decorators: `@ApiProperty()` or `@ApiPropertyOptional()`

### TypeScript Type Safety
- `configService.get<string>()` returns `string | undefined`
- Always validate config values in constructors (especially for JWT strategies)
- Use `type as any` casting for Swagger decorators when needed

### Request Context
- Access current user: Inject via `@ReqContext() ctx: RequestContext`
- User info stored in `ctx.user` (populated by JWT strategy)
- Request ID available via `ctx.requestId`

### Error Handling
- Use custom exceptions from `src/shared/exceptions/`
- `AllExceptionsFilter` catches and formats all errors
- Errors automatically logged with Winston

### ACL Usage Example
```typescript
const actor: Actor = { id: user.id, roles: user.roles }
const canEdit = await this.aclService
  .forActor(actor)
  .canDoAction(Action.Update)
  .on(article)
```

## Node.js Version

This project uses Node.js 24.12.0. Use `nvm use 24.12.0` to switch to the correct version.

## Database Synchronization

⚠️ **NEVER use `synchronize: true` in production**. Always use migrations for schema changes.
