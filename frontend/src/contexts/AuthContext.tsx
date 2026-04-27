import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { login as apiLogin, getUserProfile } from "@/services/api";

export type UserRole = "admin" | "staff" | "user";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

// Single source of truth for role → dashboard route mapping
const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  admin: "/admin",
  staff: "/staff",
  user: "/dashboard",
};

export function getDashboardPath(role: UserRole): string {
  return ROLE_DASHBOARD_MAP[role] || "/dashboard";
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithToken: (token: string, userData: any, refreshToken?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("access_token");
    const savedUser = localStorage.getItem("user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("user");
      }

      // Validate token by fetching current profile
      getUserProfile()
        .then((profile) => {
          const userData: User = {
            id: profile.id,
            name: profile.name,
            email: profile.email,
            role: profile.role,
          };
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
        })
        .catch(() => {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          setToken(null);
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiLogin(email, password);
    const accessToken: string = data.token;
    const userData: User = {
      id: data.user.id ?? 0,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
    };

    localStorage.setItem("access_token", accessToken);
    if (data.refresh) {
      localStorage.setItem("refresh_token", data.refresh);
    }
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const loginWithToken = (accessToken: string, rawUser: any, refreshToken?: string) => {
    const userData: User = {
      id: rawUser.id ?? 0,
      name: rawUser.name || `${rawUser.first_name || ""} ${rawUser.last_name || ""}`.trim(),
      email: rawUser.email,
      role: rawUser.role,
    };

    localStorage.setItem("access_token", accessToken);
    if (refreshToken) {
      localStorage.setItem("refresh_token", refreshToken);
    }
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
