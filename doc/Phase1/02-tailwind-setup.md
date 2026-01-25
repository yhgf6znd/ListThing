# Task 2: Tailwind CSS Setup

## Objective

Install and configure Tailwind CSS with custom theme settings for the inventory management application.

---

## Steps

### 2.1 Install Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 2.2 Configure Tailwind

Update `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary brand colors
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        // Semantic colors
        success: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        warning: {
          50: '#fffbeb',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },
        danger: {
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        // Neutral grays for UI
        surface: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
          950: '#09090b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.75rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 10px 40px -15px rgba(0, 0, 0, 0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
      },
    },
  },
  plugins: [],
}
```

### 2.3 Create Main CSS File

Create `src/assets/styles/main.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ========================================
   CSS Custom Properties (Design Tokens)
   ======================================== */
:root {
  /* Sidebar dimensions */
  --sidebar-width: 16rem;
  --sidebar-collapsed-width: 4.5rem;
  
  /* Header dimensions */
  --header-height: 4rem;
  
  /* Z-index scale */
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-fixed: 300;
  --z-modal-backdrop: 400;
  --z-modal: 500;
  --z-popover: 600;
  --z-tooltip: 700;
  --z-toast: 800;
  
  /* Transition defaults */
  --transition-fast: 150ms ease;
  --transition-base: 200ms ease;
  --transition-slow: 300ms ease;
}

/* ========================================
   Base Layer Customizations
   ======================================== */
@layer base {
  html {
    @apply antialiased;
    font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  }
  
  body {
    @apply bg-surface-50 text-surface-900;
    @apply dark:bg-surface-950 dark:text-surface-100;
  }
  
  /* Smooth scrolling */
  html {
    scroll-behavior: smooth;
  }
  
  /* Focus styles */
  :focus-visible {
    @apply outline-none ring-2 ring-primary-500 ring-offset-2;
    @apply dark:ring-offset-surface-900;
  }
  
  /* Selection color */
  ::selection {
    @apply bg-primary-500/20 text-primary-900;
    @apply dark:text-primary-100;
  }
}

/* ========================================
   Component Layer
   ======================================== */
@layer components {
  /* Button base styles */
  .btn {
    @apply inline-flex items-center justify-center gap-2;
    @apply px-4 py-2 rounded-lg font-medium;
    @apply transition-colors duration-150;
    @apply focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2;
    @apply disabled:opacity-50 disabled:cursor-not-allowed;
  }
  
  .btn-primary {
    @apply btn bg-primary-600 text-white;
    @apply hover:bg-primary-700 active:bg-primary-800;
    @apply focus-visible:ring-primary-500;
  }
  
  .btn-secondary {
    @apply btn bg-surface-200 text-surface-800;
    @apply hover:bg-surface-300 active:bg-surface-400;
    @apply dark:bg-surface-700 dark:text-surface-100;
    @apply dark:hover:bg-surface-600;
    @apply focus-visible:ring-surface-500;
  }
  
  .btn-ghost {
    @apply btn bg-transparent text-surface-700;
    @apply hover:bg-surface-100 active:bg-surface-200;
    @apply dark:text-surface-300 dark:hover:bg-surface-800;
    @apply focus-visible:ring-surface-500;
  }
  
  .btn-danger {
    @apply btn bg-danger-600 text-white;
    @apply hover:bg-danger-700 active:bg-danger-800;
    @apply focus-visible:ring-danger-500;
  }
  
  /* Input base styles */
  .input {
    @apply block w-full px-3 py-2 rounded-lg border;
    @apply bg-white border-surface-300;
    @apply placeholder:text-surface-400;
    @apply focus:border-primary-500 focus:ring-1 focus:ring-primary-500;
    @apply dark:bg-surface-800 dark:border-surface-600;
    @apply dark:placeholder:text-surface-500;
    @apply disabled:bg-surface-100 disabled:cursor-not-allowed;
    @apply dark:disabled:bg-surface-700;
  }
  
  /* Card styles */
  .card {
    @apply bg-white rounded-xl border border-surface-200;
    @apply shadow-soft;
    @apply dark:bg-surface-800 dark:border-surface-700;
  }
  
  .card-header {
    @apply px-6 py-4 border-b border-surface-200;
    @apply dark:border-surface-700;
  }
  
  .card-body {
    @apply p-6;
  }
  
  .card-footer {
    @apply px-6 py-4 border-t border-surface-200;
    @apply dark:border-surface-700;
  }
  
  /* Badge styles */
  .badge {
    @apply inline-flex items-center px-2.5 py-0.5 rounded-full;
    @apply text-xs font-medium;
  }
  
  .badge-primary {
    @apply badge bg-primary-100 text-primary-800;
    @apply dark:bg-primary-900 dark:text-primary-200;
  }
  
  .badge-success {
    @apply badge bg-success-50 text-success-700;
    @apply dark:bg-success-900/30 dark:text-success-500;
  }
  
  .badge-warning {
    @apply badge bg-warning-50 text-warning-700;
    @apply dark:bg-warning-900/30 dark:text-warning-500;
  }
  
  .badge-danger {
    @apply badge bg-danger-50 text-danger-700;
    @apply dark:bg-danger-900/30 dark:text-danger-500;
  }
}

/* ========================================
   Utility Layer
   ======================================== */
@layer utilities {
  /* Text balance for headings */
  .text-balance {
    text-wrap: balance;
  }
  
  /* Hide scrollbar but keep functionality */
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  
  /* Custom scrollbar styling */
  .scrollbar-thin {
    scrollbar-width: thin;
    scrollbar-color: theme('colors.surface.300') transparent;
  }
  
  .scrollbar-thin::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  
  .scrollbar-thin::-webkit-scrollbar-track {
    background: transparent;
  }
  
  .scrollbar-thin::-webkit-scrollbar-thumb {
    @apply bg-surface-300 rounded-full;
  }
  
  .scrollbar-thin::-webkit-scrollbar-thumb:hover {
    @apply bg-surface-400;
  }
  
  /* Truncate with ellipsis */
  .truncate-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  .truncate-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

/* ========================================
   Print Styles
   ======================================== */
@media print {
  .no-print {
    display: none !important;
  }
  
  body {
    @apply bg-white text-black;
  }
  
  .card {
    @apply border-black shadow-none;
  }
}
```

### 2.4 Update index.html

Add Inter font to `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="ListThing - Local Inventory Management System" />
    
    <!-- Preconnect for fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    
    <!-- Inter font -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    
    <title>ListThing</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

---

## Verification

Create a test component to verify Tailwind is working:

```vue
<!-- Test in App.vue temporarily -->
<template>
  <div class="min-h-screen bg-surface-50 p-8">
    <div class="card max-w-md mx-auto">
      <div class="card-header">
        <h1 class="text-xl font-semibold text-surface-900">Tailwind Test</h1>
      </div>
      <div class="card-body space-y-4">
        <p class="text-surface-600">Testing component styles</p>
        <div class="flex gap-2">
          <button class="btn-primary">Primary</button>
          <button class="btn-secondary">Secondary</button>
          <button class="btn-ghost">Ghost</button>
        </div>
        <input type="text" class="input" placeholder="Test input..." />
        <div class="flex gap-2">
          <span class="badge-primary">Primary</span>
          <span class="badge-success">Success</span>
          <span class="badge-warning">Warning</span>
          <span class="badge-danger">Danger</span>
        </div>
      </div>
    </div>
  </div>
</template>
```

✅ Tailwind classes are applied correctly  
✅ Custom colors work (primary, surface, etc.)  
✅ Component classes work (btn, card, input, badge)  
✅ Dark mode classes are available

---

## Files Created/Modified

| File | Action |
|------|--------|
| `tailwind.config.js` | Created/Modified |
| `postcss.config.js` | Created by init |
| `src/assets/styles/main.css` | Created |
| `index.html` | Modified (fonts) |

---

## Next Step

Proceed to [03-router-setup.md](./03-router-setup.md) to configure Vue Router.
