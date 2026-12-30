"use client";

// Runs before the page is painted, so the saved theme does not flash.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function ThemeScript() {
  return (
    // Runs from the server HTML only. In the browser React sees plain text, so it does not warn.
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}
