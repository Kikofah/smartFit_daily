import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../services/firebase';
import { pendingSessionResults, syncSessionResults } from '../services/sessionResults';

/**
 * Session persistence (REQ-15) — Firebase Auth's client SDK persists the
 * session on its own; this context just exposes that state to the app so
 * App.tsx can redirect between auth, onboarding, and the main app routes.
 */
interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ user: null, isLoading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (nextUser) => {
      // Send any session result still kept on the device (NFR-08) before the
      // screens render: started here, the POST is already in flight when the
      // dashboard asks for today's log, so that read waits for it (api.ts).
      if (nextUser) void syncSessionResults(nextUser.uid);
      setUser(nextUser);
      setIsLoading(false);
    });
  }, []);

  // ...and again when the browser is back online, and every 30 s while any result is still waiting.
  useEffect(() => {
    if (!user) return;
    const sync = () => {
      if (pendingSessionResults(user.uid).length) void syncSessionResults(user.uid);
    };
    window.addEventListener('online', sync);
    const timer = window.setInterval(sync, 30_000);
    return () => {
      window.removeEventListener('online', sync);
      window.clearInterval(timer);
    };
  }, [user]);

  return <AuthContext.Provider value={{ user, isLoading }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
