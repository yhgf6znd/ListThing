# Phase 1: Project Setup

## Overview

Phase 1 establishes the foundational architecture for ListThing. This phase focuses on setting up the development environment, core Vue.js application structure, and the SQLite database layer with IndexedDB persistence.

**Estimated Tasks:** 9 major items  
**Dependencies:** Node.js 18+, npm/pnpm

---

## Task Checklist

### 1. Project Initialization
- [ ] Create Vue.js 3 project with Vite
- [ ] Configure TypeScript with strict mode
- [ ] Set up project structure
- [ ] Configure path aliases

### 2. Styling Setup
- [ ] Install and configure Tailwind CSS
- [ ] Set up CSS custom properties for theming
- [ ] Create base utility classes

### 3. Routing Setup
- [ ] Install Vue Router
- [ ] Configure route definitions
- [ ] Set up lazy loading for views
- [ ] Create placeholder views

### 4. State Management
- [ ] Install Pinia
- [ ] Create store structure
- [ ] Set up base stores (ui, settings)

### 5. Database Layer
- [ ] Install and configure sql.js
- [ ] Create SQLite service wrapper
- [ ] Implement IndexedDB persistence
- [ ] Create database initialization logic

### 6. Base Layout
- [ ] Create AppLayout component
- [ ] Build AppHeader component
- [ ] Build AppSidebar component
- [ ] Create responsive layout system

---

## File Structure After Phase 1

```
ListThing/
├── doc/
│   ├── ARCHITECTURE.md
│   └── Phase1/
│       └── README.md
├── public/
│   ├── favicon.ico
│   └── sql-wasm.wasm
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── main.css
│   ├── components/
│   │   └── common/
│   │       ├── AppHeader.vue
│   │       ├── AppSidebar.vue
│   │       └── AppLayout.vue
│   ├── composables/
│   │   └── useDatabase.ts
│   ├── db/
│   │   ├── index.ts
│   │   ├── sqlite.ts
│   │   └── persistence.ts
│   ├── router/
│   │   └── index.ts
│   ├── stores/
│   │   ├── ui.ts
│   │   └── settings.ts
│   ├── types/
│   │   └── index.ts
│   ├── views/
│   │   └── DashboardView.vue
│   ├── App.vue
│   └── main.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

---

## Detailed Task Documentation

| Task | Document |
|------|----------|
| Project Initialization | [01-project-init.md](./01-project-init.md) |
| Tailwind CSS Setup | [02-tailwind-setup.md](./02-tailwind-setup.md) |
| Vue Router Setup | [03-router-setup.md](./03-router-setup.md) |
| Pinia Store Setup | [04-pinia-setup.md](./04-pinia-setup.md) |
| SQLite & Database Layer | [05-database-setup.md](./05-database-setup.md) |
| Base Layout Components | [06-layout-components.md](./06-layout-components.md) |

---

## Acceptance Criteria

Phase 1 is complete when:

1. ✅ `npm run dev` starts the application without errors
2. ✅ TypeScript compiles with no errors in strict mode
3. ✅ Tailwind CSS classes work correctly
4. ✅ Vue Router navigates between placeholder views
5. ✅ Pinia stores are accessible from components
6. ✅ sql.js initializes and can execute SQL queries
7. ✅ Database persists to IndexedDB and survives page refresh
8. ✅ Database can be exported as `.sqlite` file
9. ✅ Database can be imported from `.sqlite` file
10. ✅ Base layout renders with header and sidebar

---

## Commands Reference

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type check
npm run type-check

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Next Phase

After completing Phase 1, proceed to [Phase 2: Authentication & Encryption](../Phase2/README.md) to implement password-based database encryption.
