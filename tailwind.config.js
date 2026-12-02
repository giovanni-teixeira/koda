/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        duo: {
          green: "#58CC02",
          greenDark: "#46A302",
          greenLight: "#D7FFB8",
          blue: "#1CB0F6",
          blueDark: "#1899D6",
          blueLight: "#DDF4FE",
          orange: "#FF9600",
          orangeDark: "#E08300",
          yellow: "#FFC800",
          yellowDark: "#E5A400",
          red: "#FF4B4B",
          redDark: "#EA2B2B",
          redLight: "#FFDFE0",
          purple: "#CE82FF",
          purpleDark: "#A55FD4",
          charcoal: "#3C3C3C",
          body: "#4B4B4B",
          sub: "#777777",
          border: "#E5E5E5",
          borderDark: "#CECECE",
          bgLight: "#FFFFFF",
          bgSecondary: "#F7F7F7"
        }
      },
      fontFamily: {
        duo: ["Geomanist-Regular", "sans-serif"],
        "duo-bold": ["Geomanist-Medium", "sans-serif"],
        "duo-black": ["Geomanist-Medium", "sans-serif"]
      }
    },
  },
  plugins: [],
};
