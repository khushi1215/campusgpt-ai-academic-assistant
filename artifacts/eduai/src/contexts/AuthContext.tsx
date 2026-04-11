import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { setAuthTokenGetter } from "@workspace/api-client-react";

interface User {
  role: string;
  userId: number;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, role: string, userId: number, name: string, email: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("campusgpt_token");
    const storedUser = localStorage.getItem("campusgpt_user");

    // Also migrate old eduai keys if they exist
    const legacyToken = localStorage.getItem("eduai_token");
    const legacyUser = localStorage.getItem("eduai_user");
    if (!storedToken && legacyToken) {
      localStorage.setItem("campusgpt_token", legacyToken);
      localStorage.setItem("campusgpt_user", legacyUser ?? "");
      localStorage.removeItem("eduai_token");
      localStorage.removeItem("eduai_user");
    }

    const finalToken = storedToken ?? legacyToken;
    const finalUser = storedUser ?? legacyUser;

    if (finalToken && finalUser) {
      try {
        setToken(finalToken);
        setUser(JSON.parse(finalUser));
        setAuthTokenGetter(() => finalToken);
      } catch {
        localStorage.removeItem("campusgpt_token");
        localStorage.removeItem("campusgpt_user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = (newToken: string, role: string, userId: number, name: string, email: string) => {
    const newUser = { role, userId, name, email };
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("campusgpt_token", newToken);
    localStorage.setItem("campusgpt_user", JSON.stringify(newUser));
    setAuthTokenGetter(() => newToken);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("campusgpt_token");
    localStorage.removeItem("campusgpt_user");
    setAuthTokenGetter(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
