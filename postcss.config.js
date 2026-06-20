// PostCSS is a helper that massages our CSS so it works on lots of browsers.
// This file tells PostCSS to use Tailwind (our style helper) and autoprefixer
// (so old browsers understand some new CSS words).
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
