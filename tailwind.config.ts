import type { Config } from "tailwindcss";
// Website v2 (C04 Silk Road) tokens. One file, read into the `sr` namespace
// below; design/tokens.json (the brand tokens) is a separate source.
import srTokens from "./design/silk-road/tokens.json";

const SR_COLORS = Object.fromEntries(
  Object.entries(srTokens.color).map(([k, v]) => [k, v.$value]),
) as Record<keyof typeof srTokens.color, string>;

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    // lib/ holds the locale typography tokens. Without this glob Tailwind
    // never sees a class that only appears there, silently emits no rule for
    // it, and the component renders with whatever it inherited — which is how
    // `prose-headings:font-estedad` left Persian article headings in DM Serif
    // Display while every other token appeared to work, because those happen
    // to be written literally somewhere under components/ as well.
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {

        // اتصال متغیر فونت جدید به کلاس font-serif
        serif: ["var(--font-serif)", "serif"],
        sans: ["var(--font-space)", "sans-serif"],
        vazir: ["var(--font-vazir)", "sans-serif"],
        estedad: ["var(--font-estedad)", "var(--font-vazir)", "sans-serif"],
        iransans: ["IRANSansX", "sans-serif"], // <--- Added this line
        // Website v2 (C04 Silk Road) only: the variables are set on the v2
        // shell wrapper (lib/silk-road/fonts.ts), so these resolve to the
        // fallbacks anywhere else.
        sr: ["var(--font-sr-text)", "Tahoma", "sans-serif"],
        "sr-num": ["var(--font-sr-num)", "Georgia", "serif"],
      },
      colors: {
        paper: "#F2F0E9", // رنگ کاغذ کاهی/استخوانی
        ink: "#1a1a1a",   // مشکی جوهری (کمی گرم)
        acid: "#CCFF00",  // سبز نئونی/فسفری (برای تضاد)
        sr: SR_COLORS,
      },
      borderRadius: {
        "sr-card": srTokens.radius.card.$value,
        "sr-strip": srTokens.radius.strip.$value,
        "sr-arch": srTokens.radius.arch.$value,
        "sr-sheet": srTokens.radius.sheet.$value,
        "sr-tab": srTokens.radius.tab.$value,
      },
      backgroundImage: {
        "sr-hero-scrim": srTokens.gradient["hero-scrim"].$value,
        "sr-strip-scrim": srTokens.gradient["strip-scrim"].$value,
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        // Silk Road hero: the dashed route draws itself once (components/silk-road/home/SrHero.tsx).
        "sr-route": "srRoute 1.6s cubic-bezier(0.16,1,0.3,1) 0.2s both",
        // Silk Road hero headline: each line rises into its mask once. CSS, not
        // JS, so the h1 is on screen before hydration (foundation §5).
        "sr-rise": "srRise 0.8s cubic-bezier(0.16,1,0.3,1) both",
        "sr-fade": "srFade 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "sr-zoom": "srZoom 0.9s cubic-bezier(0.16,1,0.3,1) both",
        // Hero photo: a slow push-in that never stops (pausable, off under reduced motion).
        "sr-ken": "srKen 24s ease-in-out infinite alternate",
        // Hero roadmap: the gold dot travels station to station, right to left.
        // Hero roadmap line (HTML, dashed border): grows from station 1 once.
        "sr-route-x": "pricingGrow 1.4s cubic-bezier(0.16,1,0.3,1) 0.2s both",
        "sr-travel": "srTravel 9s cubic-bezier(0.65,0,0.35,1) 1.6s infinite",
        // Route guides (components/route): step cards, approval dots, the raised flag.
        "fade-up": "fadeUp .4s ease-out both",
        pop: "pop .6s ease-out both",
        flutter: "flutter 2.6s ease-in-out infinite",
      },
      keyframes: {
        // The pricing page's cost-layers bars grow in once (components/pricing/PricingPage.tsx).
        pricingGrow: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        srRise: {
          "0%": { transform: "translateY(105%)" },
          "100%": { transform: "none" },
        },
        srFade: {
          "0%": { opacity: "0", transform: "scale(0.6)" },
          "100%": { opacity: "1", transform: "none" },
        },
        srZoom: {
          "0%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)" },
        },
        srKen: {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.08)" },
        },
        // The track spans station 1 (right edge) to station 3 (left edge);
        // translateX(-100%) is one full track width. Paused at 0% the dot
        // rests on station 1.
        srTravel: {
          "0%": { transform: "translateX(0)", opacity: "1" },
          "25%, 35%": { transform: "translateX(-50%)", opacity: "1" },
          "60%, 85%": { transform: "translateX(-100%)", opacity: "1" },
          "92%": { transform: "translateX(-100%)", opacity: "0" },
          "93%": { transform: "translateX(0)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        srRoute: {
          "0%": { strokeDashoffset: "1" },
          "100%": { strokeDashoffset: "0" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-100%)" },
        },
        fadeUp: {
          "0%": { opacity: "0.2", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "none" },
        },
        pop: {
          "0%": { transform: "scale(.2)" },
          "60%": { transform: "scale(1.4)" },
          "100%": { transform: "scale(1)" },
        },
        flutter: {
          "0%, 100%": { transform: "scaleX(1)" },
          "50%": { transform: "scaleX(.94)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;