"use client";

import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";
import VantaNet from "./VantaNet";

interface ProviderProps {
    children: ReactNode;
}

export default function Providers({ children }: ProviderProps) {
    return (
        <SessionProvider>
            <VantaNet />
            <div className="app-content">{children}</div>
        </SessionProvider>
    );
}
