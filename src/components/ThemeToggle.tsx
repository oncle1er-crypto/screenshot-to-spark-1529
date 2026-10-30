import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const enabled = localStorage.getItem("ecf-theme") === "dark";
    setDark(enabled); document.documentElement.classList.toggle("dark", enabled);
  }, []);
  return <Button variant="ghost" size="icon" title={dark ? "Activer le mode clair" : "Activer le mode sombre"} aria-label={dark ? "Activer le mode clair" : "Activer le mode sombre"} aria-pressed={dark} onClick={() => {
    const next = !dark; setDark(next); document.documentElement.classList.toggle("dark", next); localStorage.setItem("ecf-theme", next ? "dark" : "light");
  }}>{dark ? <Sun /> : <Moon />}</Button>;
}