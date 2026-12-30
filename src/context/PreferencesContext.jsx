import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getPreferences } from "../api/preferences.js";
import { applyTheme } from "../utils/theme.js";
import { useAuth } from "./AuthContext.jsx";

// The same defaults as the Backend.
const DEFAULTS = { theme: "system", notificationsEnabled: true, defaultSort: "latest" };

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const { user, checking } = useAuth();
  const [preferences, setPreferences] = useState(DEFAULTS);
  const [loadedFor, setLoadedFor] = useState(null); // the user whose settings were requested
  const userId = user?.id;

  const applyPreferences = useCallback((next) => {
    setPreferences(next);
    applyTheme(next.theme);
  }, []);

  useEffect(() => {
    if (checking) return;
    if (!userId) {
      applyPreferences(DEFAULTS); // the next person must not inherit these settings
      return;
    }
    let active = true;
    getPreferences()
      .then((saved) => { if (active) applyPreferences(saved); })
      .catch(() => {}) // the site still works with the defaults
      .finally(() => { if (active) setLoadedFor(userId); });
    return () => { active = false; };
  }, [userId, checking, applyPreferences]);

  return (
    <PreferencesContext.Provider value={{ preferences, applyPreferences, loaded: loadedFor === userId }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export const usePreferences = () => useContext(PreferencesContext);
