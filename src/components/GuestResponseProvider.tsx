import { createContext, useContext } from "react";
import type { GuestResponse } from "@/lib/guest-link";
export const GuestResponseContext = createContext<{ response: GuestResponse | null; token?: string | undefined; name?: string | undefined }>({ response: null });
export const useGuestResponse = () => useContext(GuestResponseContext);