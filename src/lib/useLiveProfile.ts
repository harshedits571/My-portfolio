"use client";

import { useEffect, useState } from "react";
import { PROFILE } from "@/data/portfolio";
import { EditableProfile, fetchProfileFromFirestore } from "./portfolioStore";

export function useLiveProfile(): EditableProfile {
  const [profile, setProfile] = useState<EditableProfile>(PROFILE);

  useEffect(() => {
    let active = true;
    fetchProfileFromFirestore()
      .then((remote) => {
        if (active && remote) {
          setProfile(remote);
        }
      })
      .catch(() => {
        // Keep static fallback
      });
    return () => {
      active = false;
    };
  }, []);

  return profile;
}
