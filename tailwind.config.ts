import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        // Quiz States - AdaptiQuiz Mate
        "quiz-active": {
          DEFAULT: "hsl(var(--quiz-active))",
          foreground: "hsl(var(--quiz-active-foreground))",
        },
        "quiz-completed": {
          DEFAULT: "hsl(var(--quiz-completed))",
          foreground: "hsl(var(--quiz-completed-foreground))",
        },
        "quiz-pending": {
          DEFAULT: "hsl(var(--quiz-pending))",
          foreground: "hsl(var(--quiz-pending-foreground))",
        },

        // Difficulty Levels
        "difficulty-easy": {
          DEFAULT: "hsl(var(--difficulty-easy))",
          foreground: "hsl(var(--difficulty-easy-foreground))",
        },
        "difficulty-medium": {
          DEFAULT: "hsl(var(--difficulty-medium))",
          foreground: "hsl(var(--difficulty-medium-foreground))",
        },
        "difficulty-hard": {
          DEFAULT: "hsl(var(--difficulty-hard))",
          foreground: "hsl(var(--difficulty-hard-foreground))",
        },

        // Functional Colors
        analytics: {
          DEFAULT: "hsl(var(--analytics))",
          foreground: "hsl(var(--analytics-foreground))",
        },
        "student-progress": {
          DEFAULT: "hsl(var(--student-progress))",
          foreground: "hsl(var(--student-progress-foreground))",
        },
        "teacher-dashboard": {
          DEFAULT: "hsl(var(--teacher-dashboard))",
          foreground: "hsl(var(--teacher-dashboard-foreground))",
        },
        gamification: {
          DEFAULT: "hsl(var(--gamification))",
          foreground: "hsl(var(--gamification-foreground))",
        },

        // Legacy Support
        easy: {
          DEFAULT: "hsl(var(--easy))",
          foreground: "hsl(var(--easy-foreground))",
        },
        medium: {
          DEFAULT: "hsl(var(--medium))",
          foreground: "hsl(var(--medium-foreground))",
        },
        hard: {
          DEFAULT: "hsl(var(--hard))",
          foreground: "hsl(var(--hard-foreground))",
        },
      },
      backgroundImage: {
        // Enhanced Quiz Gradients
        "quiz-gradient-progress": "var(--quiz-gradient-progress)",
        "quiz-gradient-analytics": "var(--quiz-gradient-analytics)",
        "quiz-gradient-gamification": "var(--quiz-gradient-gamification)",
        "quiz-gradient-success": "var(--quiz-gradient-success)",
        "quiz-gradient-warning": "var(--quiz-gradient-warning)",
        "quiz-gradient-danger": "var(--quiz-gradient-danger)",

        // Legacy support
        "gradient-primary": "var(--gradient-primary)",
        "gradient-secondary": "var(--gradient-secondary)",
        "gradient-success": "var(--gradient-success)",
        "gradient-warning": "var(--gradient-warning)",
        "gradient-danger": "var(--gradient-danger)",
      },
      boxShadow: {
        elegant: "var(--shadow-elegant)",
        card: "var(--shadow-card)",
      },
      transitionTimingFunction: {
        smooth: "var(--transition-smooth)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
