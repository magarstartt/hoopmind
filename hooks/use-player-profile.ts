"use client";

import { useEffect, useState } from "react";
import { demoProfile } from "@/lib/data/demo";
import type { PlayerProfile } from "@/types/hoopmind";

const storageKey = "hoopmind.profile";

export function usePlayerProfile() {
  const [profile, setProfileState] = useState<PlayerProfile>(demoProfile);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      setProfileState(JSON.parse(stored) as PlayerProfile);
    }
    setReady(true);
  }, []);

  function setProfile(nextProfile: PlayerProfile) {
    setProfileState(nextProfile);
    window.localStorage.setItem(storageKey, JSON.stringify(nextProfile));
  }

  return { profile, setProfile, ready };
}
