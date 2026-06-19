/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        garage: {
          bg: '#0c0c0f',
          surface: '#16161a',
          card: '#1e1e24',
          border: '#2a2a32',
          hover: '#32323c',
          muted: '#6b6b80',
          text: '#e4e4ed',
          orange: '#ff6a1a',
          'orange-dim': '#ff6a1a33',
          blue: '#00c8ff',
          'blue-dim': '#00c8ff33',
          green: '#22c55e',
          red: '#ef4444',
          yellow: '#facc15',
          purple: '#a855f7',
        },
      },
      fontFamily: {
        display: ['"Noto Sans SC"', '"Source Han Sans SC"', '"Microsoft YaHei"', 'sans-serif'],
        body: ['"Noto Sans SC"', '"Source Han Sans SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      backgroundImage: {
        'glow-orange': 'radial-gradient(ellipse at center, #ff6a1a15 0%, transparent 70%)',
        'glow-blue': 'radial-gradient(ellipse at center, #00c8ff15 0%, transparent 70%)',
        'card-shine': 'linear-gradient(135deg, #ffffff08 0%, transparent 50%, #ffffff05 100%)',
      },
      boxShadow: {
        'neon-orange': '0 0 20px #ff6a1a40, 0 0 40px #ff6a1a20',
        'neon-blue': '0 0 20px #00c8ff40, 0 0 40px #00c8ff20',
        'card': '0 4px 24px #00000060',
        'card-hover': '0 8px 32px #00000080, 0 0 20px #ff6a1a15',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #ff6a1a30, 0 0 10px #ff6a1a15' },
          '100%': { boxShadow: '0 0 20px #ff6a1a50, 0 0 40px #ff6a1a25' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
