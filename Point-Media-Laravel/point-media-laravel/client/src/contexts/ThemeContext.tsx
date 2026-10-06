import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme?: () => void;
  switchable: boolean;
}

const ContextoTema = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  switchable?: boolean;
}

export function ThemeProvider({
  children: filhos,
  defaultTheme: temaPadrao = "light",
  switchable: permiteAlternar = false,
}: ThemeProviderProps) {
  const [tema, definirTema] = useState<Theme>(() => {
    if (permiteAlternar) {
      const valorArmazenado = localStorage.getItem("theme");
      return (valorArmazenado as Theme) || temaPadrao;
    }
    return temaPadrao;
  });

  useEffect(() => {
    const elementoRaiz = document.documentElement;
    if (tema === "dark") {
      elementoRaiz.classList.add("dark");
    } else {
      elementoRaiz.classList.remove("dark");
    }

    if (permiteAlternar) {
      localStorage.setItem("theme", tema);
    }
  }, [tema, permiteAlternar]);

  const alternarTema = permiteAlternar
    ? () => {
        definirTema(anterior => (anterior === "light" ? "dark" : "light"));
      }
    : undefined;

  return (
    <ContextoTema.Provider value={{ theme: tema, toggleTheme: alternarTema, switchable: permiteAlternar }}>
      {filhos}
    </ContextoTema.Provider>
  );
}

export function useTheme() {
  const contexto = useContext(ContextoTema);
  if (!contexto) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return contexto;
}
