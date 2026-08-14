/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chatBg: {
          deep: '#0B0F19',     // Main background
          card: '#161F30',     // Inner container panels
          sidebar: '#0E1624',  // Sidebar background
          border: '#212E4A',   // Premium dark border color
          input: '#1A263D',    // Message input field background
        },
        chatBrand: {
          primary: '#3B82F6',   // Vibrant blue
          accent: '#10B981',    // Success/accent green
          purple: '#6366F1',    // Soft dark theme purple (if used carefully)
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(120% 120% at 50% 10%, var(--tw-gradient-stops))',
      }
    },
  },
  plugins: [],
}
