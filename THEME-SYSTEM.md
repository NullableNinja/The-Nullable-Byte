# Theme System Documentation

## Overview

The Nullable Byte now features a comprehensive multi-theme system that allows users to switch between different visual aesthetics while maintaining the core Paper-Fu design philosophy.

## Architecture

### File Structure

```
frontend/
├── css/
│   ├── styles.css                    # Base styles (theme-agnostic)
│   ├── theme-switcher.css            # Theme switcher UI
│   ├── themes/
│   │   ├── zen-garden.css            # Zen Garden theme variables
│   │   └── modern-editorial.css      # Modern Editorial theme variables
├── js/
│   └── theme-manager.js              # Theme switching logic
```

### How It Works

1. **Base Styles (`styles.css`)**: Contains all structural CSS with CSS custom properties (variables)
2. **Theme Files (`themes/*.css`)**: Define color palettes and theme-specific variables using `[data-theme="theme-name"]` selectors
3. **Theme Manager (`theme-manager.js`)**: Handles theme switching, localStorage persistence, and UI updates
4. **Theme Switcher UI**: Beautiful dropdown selector integrated into the navigation

## Available Themes

### 1. Zen Garden 🌸 (Default)
**Aesthetic**: Japanese Minimalism  
**Mood**: Peaceful, contemplative, natural  
**Colors**:
- Moss Green (#7a9b76)
- Bamboo (#a8836f)  
- Cherry Blossom (#d4a5a5)
- Sand (#c9b8a3)

**Special Features**:
- Cherry blossom petal decorations
- Washi paper textures
- Bamboo grid patterns
- Soft, natural shadows

### 2. Modern Editorial 📰
**Aesthetic**: Bold Magazine/Publishing  
**Mood**: Professional, clean, authoritative  
**Colors**:
- Editorial Blue (#3b82f6)
- Sunset Orange (#f59e0b)
- Magazine Purple (#8b5cf6)
- Teal Accent (#14b8a6)

**Special Features**:
- Clean vertical lines
- Bold typography emphasis
- Crisp shadows
- Professional spacing

## Using the Theme System

### For End Users

1. **Switch Themes**:
   - Click the theme selector button (🎨) in the navigation
   - Choose from the dropdown menu
   - Theme preference is automatically saved

2. **Theme Persists**:
   - Uses localStorage to remember your choice
   - Theme applies across all pages
   - Survives browser refresh

### For Developers

#### Adding a New Theme

1. **Create Theme CSS File**:
```css
/* themes/my-theme.css */
:root[data-theme="my-theme"] {
    /* Background Layers */
    --bg-primary: #yourcolor;
    --bg-secondary: #yourcolor;
    /* ... etc */
    
    /* Accent Colors */
    --accent-primary: #yourcolor;
    --accent-secondary: #yourcolor;
    /* ... etc */
}
```

2. **Register Theme in theme-manager.js**:
```javascript
this.themes = {
    // ... existing themes
    'my-theme': {
        name: 'My Theme Name',
        description: 'Theme description',
        colors: ['#color1', '#color2', '#color3']
    }
};
```

3. **Theme CSS loads automatically** via the ThemeManager

#### Required CSS Variables

Every theme MUST define these variables:

**Backgrounds**:
- `--bg-primary`, `--bg-secondary`, `--bg-tertiary`
- `--bg-paper`, `--bg-paper-light`

**Text Colors**:
- `--text-primary`, `--text-secondary`, `--text-muted`

**Accents**:
- `--accent-primary`, `--accent-secondary`, `--accent-tertiary`
- `--accent-hover`

**Shadows**:
- `--shadow-soft`, `--shadow-medium`, `--shadow-strong`
- `--shadow-zen` (can be renamed but keep the variable)

**Paper-Fu Elements**:
- `--border-color`, `--border-paper`
- `--tape-color`, `--sticky-yellow`

**Typography**:
- `--font-serif`, `--font-sans`, `--font-mono`

**Interactions**:
- `--hover-lift`, `--animation-speed`

## Theme Manager API

### Methods

```javascript
// Get theme manager instance
const tm = window.themeManager;

// Switch to a theme
tm.switchTheme('zen-garden');

// Get current theme
const current = tm.getCurrentTheme(); // 'zen-garden'

// Get theme data
const themeData = tm.getThemeData('zen-garden');
// Returns: { name, description, colors }

// Get all themes
const all = tm.getAllThemes();
```

### Events

```javascript
// Listen for theme changes
window.addEventListener('themeApplied', (e) => {
    console.log('Theme changed to:', e.detail.theme);
    console.log('Theme data:', e.detail.themeData);
});
```

## Theme Switcher UI

### HTML Integration

Add this element where you want the switcher:
```html
<div id="theme-switcher"></div>
```

The ThemeManager automatically populates it on page load.

### Customizing Switcher Appearance

Edit `css/theme-switcher.css` to modify:
- Button styling (`.theme-selector-trigger`)
- Dropdown appearance (`.theme-dropdown`)
- Option layout (`.theme-option`)
- Hover effects and transitions

### Mobile Responsive

The theme switcher automatically adapts:
- Desktop: Shows theme name + icon
- Mobile: Icon only for space efficiency

## Best Practices

### Theme Design Guidelines

1. **Maintain Contrast**: Ensure text is readable on backgrounds
2. **Consistent Shadows**: Keep shadow values consistent with theme mood
3. **Paper-Fu Elements**: Keep tape, sticky notes, borders visible
4. **Test Dark Mode**: All themes should work in dark environments
5. **Animation Timing**: Match animation speed to theme personality

### Performance

- Theme CSS files are lightweight (~100-200 lines each)
- All themes load once on page load (minimal overhead)
- No runtime CSS generation
- Theme switching uses CSS custom properties (instant)

### Accessibility

- Theme switcher has proper ARIA labels
- Keyboard navigation supported (Tab, Enter, Space)
- Focus indicators visible
- Color contrast tested for WCAG AA

## Troubleshooting

### Theme Not Applying

1. Check console for errors
2. Verify theme CSS file exists in `css/themes/`
3. Ensure theme is registered in `theme-manager.js`
4. Clear localStorage: `localStorage.removeItem('nullable-byte-theme')`

### Switcher Not Appearing

1. Verify `<div id="theme-switcher"></div>` exists in HTML
2. Check that `theme-manager.js` is loaded
3. Ensure JavaScript is enabled
4. Check browser console for errors

### Theme Variables Not Working

1. Ensure variable names match exactly (case-sensitive)
2. Check that `:root[data-theme="theme-name"]` selector is correct
3. Verify no typos in theme name
4. Use browser DevTools to inspect computed styles

## Future Themes (Ideas)

Potential themes to add:
- 🌊 **Ocean Deep**: Blue depths and coral accents
- 🍂 **Autumn Leaves**: Warm oranges and browns
- 🌌 **Cosmic Night**: Deep purples and star whites
- 🏔️ **Alpine Fresh**: Cool blues and snowy whites
- 🔥 **Campfire**: Warm reds and amber glows

## Migration Notes

### From Single Theme to Multi-Theme

The original Zen Garden design is now:
1. Preserved in `themes/zen-garden.css`
2. Set as default theme
3. All styling maintained exactly as before

### Backwards Compatibility

- Existing styles work without changes
- CSS variables fallback to Zen Garden if theme not loaded
- No breaking changes to HTML structure

---

**Created**: December 12, 2025  
**Version**: 1.0  
**Author**: NullableNinja + GitHub Copilot
