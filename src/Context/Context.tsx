import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Professor = {
  _id: string;
  name: string;
  username: string;
  designation?: string;
  department?: string;
  profilePic?: string;
};

type AuthState = {
  token: string | null;
  professor: Professor | null;
  isLoggedIn: boolean;
  login: (token: string, professor: Professor) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [professor, setProfessor] = useState<Professor | null>(null);

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("sams_token");
    const savedProf = localStorage.getItem("sams_professor");
    if (savedToken && savedProf) {
      try {
        setToken(savedToken);
        setProfessor(JSON.parse(savedProf));
      } catch {
        localStorage.removeItem("sams_token");
        localStorage.removeItem("sams_professor");
      }
    }
  }, []);

  const login = (newToken: string, prof: Professor) => {
    setToken(newToken);
    setProfessor(prof);
    localStorage.setItem("sams_token", newToken);
    localStorage.setItem("sams_professor", JSON.stringify(prof));
  };

  const logout = () => {
    setToken(null);
    setProfessor(null);
    localStorage.removeItem("sams_token");
    localStorage.removeItem("sams_professor");
  };

  return (
    <AuthContext.Provider value={{ token, professor, isLoggedIn: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}