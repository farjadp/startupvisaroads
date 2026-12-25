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
        // The stack lives in --font-sr-text (app/globals.css): Vazirmatn,
        // then local faces size-adjusted to its Persian widths per platform,
        // so the swap does not move lines (CLS).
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
        "sr-sheet": srTokens.radius.sheet.$value,
        "sr-tab": srTokens.radius.tab.$value,
        "sr-panel": srTokens.radius.panel.$value,
        "sr-row": srTokens.radius.row.$value,
        "sr-board": srTokens.radius.board.$value,
        "sr-spread": srTokens.radius.spread.$value,
        "sr-ticket": srTokens.radius.ticket.$value,
      },
      boxShadow: {
        "sr-paper": srTokens.shadow.paper.$value,
        "sr-card": srTokens.shadow.card.$value,
        "sr-card-hover": srTokens.shadow["card-hover"].$value,
        "sr-panel": srTokens.shadow.panel.$value,
        "sr-sheet": srTokens.shadow.sheet.$value,
        "sr-desk": srTokens.shadow.desk.$value,
        "sr-popover": srTokens.shadow.popover.$value,
      },
      maxWidth: {
        "sr-programme": srTokens.size["wrap-programme"].$value,
        "sr-wide": srTokens.size["content-wide"].$value,
        "sr-desk": srTokens.size["wrap-desk"].$value,
        "sr-quiz": srTokens.size["wrap-quiz"].$value,
        "sr-article": srTokens.size["wrap-article"].$value,
        "sr-measure": srTokens.size.measure.$value,
        "sr-page": srTokens.size["wrap-page"].$value,
        "sr-case": srTokens.size["column-case"].$value,
      },
      backgroundImage: {
        "sr-hero-scrim": srTokens.gradient["hero-scrim"].$value,
        "sr-strip-scrim": srTokens.gradient["strip-scrim"].$value,
        "sr-programme-scrim": srTokens.gradient["programme-hero-scrim"].$value,
        "sr-masthead-scrim": srTokens.gradient["masthead-scrim"].$value,
        "sr-card-media": srTokens.gradient["card-media"].$value,
        "sr-pano-scrim": srTokens.gradient["pano-scrim"].$value,
        "sr-lead-scrim": srTokens.gradient["lead-scrim"].$value,
        "sr-cover-foot": srTokens.gradient["cover-foot"].$value,
        "sr-progress": srTokens.gradient["reading-progress"].$value,
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        // English Christmas layer (components/silk-road/seasonal/SrChristmas.tsx).
        "sr-twinkle": "srTwinkle 3s ease-in-out infinite",
        "sr-drift": "srDrift 5s ease-in-out infinite",
        "sr-shooting": "srShooting 11s ease-out 3s infinite",
        // Silk Road hero: the dashed route draws itself once (components/silk-road/home/SrHero.tsx).
        "sr-route": "srRoute 1.6s cubic-bezier(0.16,1,0.3,1) 0.2s both",
        // The same draw in user units (--sr-len = the path's length), for masks
        // where pathLength="1" is not honoured by every engine (QA 04, SrMiniArc).
        "sr-draw": "srDraw 1.6s cubic-bezier(0.16,1,0.3,1) 0.2s both",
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
        // Programme page (03): the status stamp presses onto the hero once, 400ms after the h1.
        "sr-stamp": "srStamp 0.25s cubic-bezier(0.16,1,0.3,1) 0.4s both",
        // Programme page arc: the destination halo opens and fades once on landing.
        "sr-halo": "srHalo 0.6s cubic-bezier(0.16,1,0.3,1) both",
        // Programme page: a drawn tick (stroke-dashoffset) and a short panel rise.
        "sr-tick": "srRoute 0.15s ease-out both",
        "sr-panel": "fadeUp 0.25s cubic-bezier(0.16,1,0.3,1) both",
        // Journey rule (vertical on phones): grows down from step 1 once.
        "sr-route-y": "srGrowY 1.4s cubic-bezier(0.16,1,0.3,1) 0.2s both",
        // Destinations (01): cards arrive once, staggered by class; a card that
        // returns after a filter replays the same keyframe at 150 ms, opacity only
        // (--sr-rise: 0px). The masthead photo settles 1 → 1.04 once.
        "sr-card-in": "srCardIn 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "sr-push": "srPush 0.9s cubic-bezier(0.22,1,0.36,1) both",
        // Compare panel swap: each column slides in from the other's place (--sr-from).
        "sr-from-x": "srFromX 0.25s cubic-bezier(0.22,1,0.36,1) both",
        // Document sheet (05): the back sheets shuffle half a degree and settle (--sr-r → --sr-r2 → --sr-r).
        "sr-nudge": "srNudge 0.5s cubic-bezier(0.16,1,0.3,1) both",
        // Route guides (components/route): step cards, approval dots, the raised flag.
        "fade-up": "fadeUp .4s ease-out both",
        pop: "pop .6s ease-out both",
        flutter: "flutter 2.6s ease-in-out infinite",
        // 404 departures (components/silk-road/not-found): planes take off, land and cruise; a board cell flips.
        "sr-takeoff": "srTakeoff 18s cubic-bezier(0.45,0,0.75,1) infinite",
        "sr-landing": "srLanding 18s cubic-bezier(0.2,0.6,0.4,1) 9s infinite both",
        "sr-cruise": "srCruise 42s linear infinite",
        "sr-cruise-slow": "srCruise 64s linear -20s infinite",
        "sr-flap": "srFlap 0.12s ease-out both",
        "sr-blink": "srBlink 1.6s steps(1, end) infinite",
      },
      keyframes: {
        srDrift: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "50%": { transform: "translate(4px, -3px)" },
        },
        srTwinkle: {
          "0%, 100%": { opacity: "0.35", transform: "scale(0.85)" },
          "50%": { opacity: "1", transform: "scale(1.1)" },
        },
        srShooting: {
          "0%": { transform: "translate(0, 0) rotate(-18deg)", opacity: "0" },
          "3%": { opacity: "1" },
          "10%": { transform: "translate(-40vw, 14vh) rotate(-18deg)", opacity: "0" },
          "100%": { transform: "translate(-40vw, 14vh) rotate(-18deg)", opacity: "0" },
        },
        srTakeoff: {
          "0%": { transform: "translate(-22vw, 0) rotate(0deg) scale(1)", opacity: "0" },
          "4%": { opacity: "1" },
          "34%": { transform: "translate(38vw, 0) rotate(0deg) scale(1)" },
          "42%": { transform: "translate(52vw, -5vh) rotate(-11deg) scale(0.95)" },
          "62%": { transform: "translate(84vw, -42vh) rotate(-14deg) scale(0.7)", opacity: "1" },
          "72%, 100%": { transform: "translate(112vw, -64vh) rotate(-14deg) scale(0.55)", opacity: "0" },
        },
        srLanding: {
          "0%": { transform: "translate(-28vw, -52vh) rotate(9deg) scale(0.5)", opacity: "0" },
          "8%": { opacity: "1" },
          "46%": { transform: "translate(24vw, -7vh) rotate(6deg) scale(0.85)" },
          "56%": { transform: "translate(38vw, 0) rotate(0deg) scale(0.9)" },
          "84%": { transform: "translate(72vw, 0) rotate(0deg) scale(0.9)", opacity: "1" },
          "94%, 100%": { transform: "translate(80vw, 0) rotate(0deg) scale(0.9)", opacity: "0" },
        },
        srCruise: {
          "0%": { transform: "translate(-30vw, 0)" },
          "100%": { transform: "translate(130vw, -8vh)" },
        },
        srFlap: {
          "0%": { transform: "rotateX(90deg)", opacity: "0.4" },
          "100%": { transform: "rotateX(0deg)", opacity: "1" },
        },
        srBlink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.15" },
        },
        // The pricing page's cost-layers bars grow in once (components/pricing/PricingPage.tsx).
        pricingGrow: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        srCardIn: {
          "0%": { opacity: "0", transform: "translateY(var(--sr-rise, 8px))" },
          "100%": { opacity: "1", transform: "none" },
        },
        srNudge: {
          "0%, 100%": { transform: "rotate(var(--sr-r, 0deg))" },
          "50%": { transform: "rotate(var(--sr-r2, 0deg))" },
        },
        srFromX: {
          "0%": { opacity: "0.6", transform: "translateX(var(--sr-from, 0))" },
          "100%": { opacity: "1", transform: "none" },
        },
        srPush: {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.04)" },
        },
        srStamp: {
          "0%": { opacity: "0", transform: "scale(1.15) rotate(-8deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(-3deg)" },
        },
        srHalo: {
          "0%": { opacity: "0.35", transform: "translate(-50%, -50%) scale(1)" },
          "100%": { opacity: "0", transform: "translate(-50%, -50%) scale(1.6)" },
        },
        srGrowY: {
          "0%": { transform: "scaleY(0)" },
          "100%": { transform: "scaleY(1)" },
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
        srDraw: {
          "0%": { strokeDashoffset: "var(--sr-len)" },
          "100%": { strokeDashoffset: "0" },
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