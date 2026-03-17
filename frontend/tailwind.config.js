export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        midnight: '#0f1221',
        ember: '#ff5c35',
        slateblue: '#4f5bd5',
        sand: '#f6f1e9'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'sans-serif']
      }
    }
  },
  plugins: []
};
