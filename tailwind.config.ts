import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#101820',
        panel: '#17242C',
        'panel-elevated': '#1D2C36',
        'panel-hover': '#22333F',
        border: '#253642',
        'border-strong': '#324857',
        positive: '#19B887',
        negative: '#E45B62',
        warning: '#E5A93C',
        info: '#4EA8DE',
        'text-primary': '#E9EEF2',
        'text-secondary': '#9FB0BE',
        'text-muted': '#708596',
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      borderRadius: {
        terminal: '0.625rem',
      },
      boxShadow: {
        panel: '0 1px 2px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.03)',
        dropdown: '0 12px 32px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
};

export default config;

