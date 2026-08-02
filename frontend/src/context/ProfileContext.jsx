import { createContext, useContext, useEffect, useState } from "react";
import { loadProfile, saveProfile, clearProfile } from "../lib/storage";

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(() => loadProfile());

  useEffect(() => {
    if (profile) saveProfile(profile);
  }, [profile]);

  function completeOnboarding(newProfile) {
    setProfile(newProfile);
  }

  function updateProfile(changes) {
    setProfile((prev) => ({ ...prev, ...changes }));
  }

  function resetProfile() {
    clearProfile();
    setProfile(null);
  }

  return (
    <ProfileContext.Provider
      value={{ profile, completeOnboarding, updateProfile, resetProfile }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}
