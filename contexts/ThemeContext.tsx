"use client"
import { createContext, ReactNode, useContext, useState } from "react"
import { useEffect } from "react"


interface ThemeContextType {
  theme: string
  setTheme: (theme: string) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const useTheme = () => {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider")
    }
    return context
}

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setTheme] = useState("light")


    useEffect(() => {
            const savedTheme: string | null = localStorage.getItem("theme")

            console.log("Saved theme from localStorage:", savedTheme)
            if (savedTheme) {
                setTheme(savedTheme)
            }

    }, []);

    return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}
    