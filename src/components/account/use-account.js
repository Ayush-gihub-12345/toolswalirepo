"use client";

import { useEffect, useState } from "react";
import { firebaseEnabled, getFirebaseAuth } from "@/lib/firebase";

/** Who is signed in: { user, ready }. `ready` is false until the browser has looked. */
export function useAccount() {
  const [state, setState] = useState({ user: null, ready: false });
  useEffect(() => {
    if (!firebaseEnabled) { setState({ user: null, ready: true }); return undefined; }
    return getFirebaseAuth().onAuthStateChanged((user) => setState({ user, ready: true }));
  }, []);
  return state;
}
