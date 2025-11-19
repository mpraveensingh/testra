# 🎨 Testra Logo Usage Guide

## Logo Variations

Testra comes with multiple logo variations for different use cases:

### 1. **Full Logo** (`logo.svg`)
- **Size**: 200x60px
- **Use**: Landing pages, headers, presentations
- **Includes**: Icon + "Testra" text + "Test Management" tagline
- **File**: [logo.svg](computer:///mnt/user-data/outputs/testra/public/logo.svg)

### 2. **Icon Only** (`icon.svg`)
- **Size**: 64x64px
- **Use**: Favicons, app icons, small spaces
- **Includes**: Test tube icon only
- **File**: [icon.svg](computer:///mnt/user-data/outputs/testra/public/icon.svg)

### 3. **Horizontal Logo** (`logo-horizontal.svg`)
- **Size**: 140x40px
- **Use**: Navigation bars, compact headers
- **Includes**: Icon + "Testra" text (no tagline)
- **File**: [logo-horizontal.svg](computer:///mnt/user-data/outputs/testra/public/logo-horizontal.svg)

### 4. **Dark Mode** (`logo-dark.svg`)
- **Size**: 200x60px
- **Use**: Dark backgrounds
- **Includes**: Full logo optimized for dark mode
- **File**: [logo-dark.svg](computer:///mnt/user-data/outputs/testra/public/logo-dark.svg)

### 5. **Favicon** (`favicon.svg`)
- **Size**: 32x32px
- **Use**: Browser tab icon
- **Includes**: Simplified icon for small sizes
- **File**: [favicon.svg](computer:///mnt/user-data/outputs/testra/public/favicon.svg)

---

## Color Palette

### Primary Colors
- **Primary Blue**: `#3B82F6` (rgb(59, 130, 246))
- **Dark Blue**: `#2563EB` (rgb(37, 99, 235))
- **Darker Blue**: `#1E40AF` (rgb(30, 64, 175))

### Accent Colors
- **Light Blue**: `#60A5FA` (rgb(96, 165, 250))
- **Lighter Blue**: `#93C5FD` (rgb(147, 197, 253))

### Text Colors
- **Dark Text**: `#1E293B` (rgb(30, 41, 59))
- **Light Text**: `#F8FAFC` (rgb(248, 250, 252))
- **Gray Text**: `#64748B` (rgb(100, 116, 139))

---

## Using Logos in Your App

### Method 1: Direct SVG Import (Recommended)

```tsx
import Image from 'next/image'
import logo from '@/public/logo.svg'

export default function Header() {
  return (
    <Image 
      src={logo} 
      alt="Testra" 
      width={200} 
      height={60}
    />
  )
}
```

### Method 2: Using the Logo Component

```tsx
import Logo from '@/components/Logo'

// Full logo
<Logo variant="full" />

// Icon only
<Logo variant="icon" className="w-10 h-10" />

// Horizontal (for navigation)
<Logo variant="horizontal" />

// Dark mode
<Logo variant="full" dark />
```

### Method 3: Direct SVG in HTML

```tsx
<img src="/logo.svg" alt="Testra" width="200" height="60" />
```

---

## Setup Instructions

### 1. Add Favicon to Your App

Update `app/layout.tsx`:

```tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Testra - Free Test Case Management',
  description: 'Free, open-source test case management tool',
  icons: {
    icon: '/favicon.svg',
  },
}
```

### 2. Use Logo in Navigation

Replace the text logo in `components/dashboard/DashboardNav.tsx`:

```tsx
import Logo from '@/components/Logo'

// Replace this:
<Link href="/dashboard" className="flex items-center gap-2">
  <TestTube2 className="w-8 h-8 text-blue-600" />
  <span className="text-xl font-bold">Testra</span>
</Link>

// With this:
<Link href="/dashboard" className="flex items-center gap-2">
  <Logo variant="horizontal" className="h-10" />
</Link>
```

### 3. Update Landing Page

Update `app/page.tsx`:

```tsx
import Logo from '@/components/Logo'

// In the navigation:
<Logo variant="horizontal" />

// In auth pages (login/signup):
<Logo variant="icon" className="w-16 h-16" />
```

---

## Logo Guidelines

### ✅ Do's

- Use the official logo files provided
- Maintain aspect ratios when resizing
- Ensure adequate clear space around the logo
- Use on appropriate backgrounds (dark logo on light, light logo on dark)
- Keep the test tube icon recognizable

### ❌ Don'ts

- Don't distort or stretch the logo
- Don't change the colors (except for dark mode)
- Don't add effects (shadows, outlines, etc.)
- Don't rotate the logo
- Don't place on busy backgrounds that reduce readability

---

## Minimum Sizes

| Variation | Minimum Width | Minimum Height |
|-----------|---------------|----------------|
| Full Logo | 150px | 45px |
| Horizontal | 100px | 30px |
| Icon | 24px | 24px |
| Favicon | 16px | 16px |

---

## File Formats

All logos are provided in **SVG format** which means:
- ✅ Scalable to any size without quality loss
- ✅ Small file size
- ✅ Easily customizable
- ✅ Works everywhere (web, print, etc.)

### Converting to PNG (if needed)

If you need PNG versions for certain platforms:

1. **Online Converter**: Use [CloudConvert](https://cloudconvert.com/svg-to-png)
2. **Design Tools**: Open in Figma, Sketch, or Adobe Illustrator and export
3. **Command Line**: Use ImageMagick or Inkscape

Recommended PNG sizes:
- **Full Logo**: 400x120px (2x for retina)
- **Icon**: 512x512px (for app stores)
- **Favicon**: 32x32px, 64x64px

---

## Brand Assets Package

All logo files are in: `/public/` directory

```
public/
├── logo.svg              # Full logo with text
├── logo-dark.svg         # Dark mode version
├── logo-horizontal.svg   # Compact horizontal
├── icon.svg              # Icon only
└── favicon.svg           # Browser favicon
```

---

## Examples in Action

### Navigation Bar
```tsx
<nav className="bg-white border-b">
  <div className="max-w-7xl mx-auto px-4 flex items-center h-16">
    <Logo variant="horizontal" />
  </div>
</nav>
```

### Landing Page Hero
```tsx
<div className="text-center">
  <Logo variant="full" className="mx-auto mb-8" />
  <h1 className="text-4xl font-bold">
    Simple & Free Test Case Management
  </h1>
</div>
```

### Auth Pages
```tsx
<div className="flex flex-col items-center">
  <Logo variant="icon" className="w-20 h-20 mb-4" />
  <h2 className="text-2xl font-bold">Welcome to Testra</h2>
</div>
```

### Footer
```tsx
<footer>
  <Logo variant="icon" className="w-8 h-8 opacity-50" />
  <p>© 2024 Testra. All rights reserved.</p>
</footer>
```

---

## Support

Need a custom logo variation or different format?

1. The SVG files are easily editable
2. Open in any vector graphics editor
3. All logos use standard SVG elements
4. Tailwind colors are referenced in code

---

**Your Testra brand identity is ready to use!** 🎨✨
