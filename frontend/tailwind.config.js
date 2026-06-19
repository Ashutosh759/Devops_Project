/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#0B0F19',       // Deep Slate Background
          card: '#161D30',     // Component container
          border: '#243049',   // Borders & Dividers
          text: '#F8FAFC',     // Neutral White Primary Text
          muted: '#94A3B8',    // Slate Gray Muted Text
          green: '#10B981',    // Operational status Normal
          red: '#EF4444',      // Operational status Delayed/Critical
          yellow: '#F59E0B',   // Operational status Warning/Hold
          indigo: '#6366F1'    // Customs status
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace']
      }
    },
  },
  plugins: [],
}
