// 🎨 LEKH'S SAY - PINTEREST-LEVEL DESIGN SYSTEM

export const Colors = {
  light: {
    // Background
    background: '#FDFBF7',      // Warm off-white
    surface: '#FFFFFF',         // Pure white cards
    elevated: '#F8F6F2',        // Subtle elevation
    
    // Text
    text: '#2D3436',            // Charcoal
    textSecondary: '#636E72',   // Warm grey
    textTertiary: '#A8978E',    // Muted
    
    // Accent
    accent: '#D4A574',          // Warm gold
    accentLight: '#E6B17E',     // Soft gold
    accentDark: '#B8935F',      // Deep gold
    
    // Semantic
    success: '#6C9A8B',         // Sage green
    error: '#E17055',           // Warm red
    warning: '#FDCB6E',         // Soft yellow
    info: '#74B9FF',            // Sky blue
    
    // Borders
    border: '#E8E4DF',          // Soft beige
    borderLight: '#F5F3EF',     // Very light
    borderDark: '#D4CFC6',      // Defined
  },
  
  dark: {
    // Background
    background: '#000000',      // True black (OLED)
    surface: '#1A1A1A',         // Rich black cards
    elevated: '#262626',        // Elevated elements
    
    // Text
    text: '#E8E4DF',            // Warm white
    textSecondary: '#A8A8A8',   // Muted grey
    textTertiary: '#6A6A6A',    // Very muted
    
    // Accent
    accent: '#E6B17E',          // Soft gold
    accentLight: '#F0C898',     // Light gold
    accentDark: '#D4A574',      // Warm gold
    
    // Semantic
    success: '#7FAA9E',         // Light sage
    error: '#FF7675',           // Soft red
    warning: '#FFD666',         // Light yellow
    info: '#81C0FF',            // Light blue
    
    // Borders
    border: '#2A2A2A',          // Dark grey
    borderLight: '#1F1F1F',     // Very dark
    borderDark: '#3A3A3A',      // Lighter border
  }
};

export const Typography = {
  // Font Families
  serif: 'Lora',              // Article titles & body
  sans: 'Inter',              // UI elements
  
  // Font Sizes (8pt scale)
  sizes: {
    display: 32,              // Hero titles
    h1: 28,                   // Article titles
    h2: 24,                   // Section headers
    h3: 20,                   // Sub-headers
    body: 17,                 // Reading text
    bodySmall: 15,            // Meta info
    caption: 13,              // Timestamps
    label: 12,                // Tags, labels
  },
  
  // Font Weights
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  // Line Heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
    loose: 1.8,
  }
};

export const Spacing = {
  xxs: 4,
  xs: 8,
  s: 16,
  m: 24,
  l: 32,
  xl: 48,
  xxl: 64,
};

export const BorderRadius = {
  small: 8,
  medium: 12,
  large: 16,
  xlarge: 24,
  round: 9999,
};

export const Shadow = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const Animation = {
  // Durations (ms)
  fast: 150,
  normal: 250,
  slow: 400,
  
  // Easing
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
};

// Content Card Dimensions
export const CardDimensions = {
  // Masonry grid
  numColumns: 2,              // 2 columns for mobile
  spacing: 12,                // Gap between cards
  padding: 16,                // Screen padding
  
  // Card types
  image: {
    minHeight: 200,
    maxHeight: 400,
  },
  article: {
    fixedHeight: 280,         // Consistent article cards
  },
  music: {
    fixedHeight: 200,         // Square-ish
  },
  text: {
    minHeight: 120,
    maxHeight: 300,
  },
};
