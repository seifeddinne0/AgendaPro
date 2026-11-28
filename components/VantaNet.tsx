"use client";

import { useEffect, useRef } from "react";

declare global {
    interface Window {
        VANTA?: {
            NET: (options: Record<string, unknown>) => { destroy: () => void };
        };
    }
}

export default function VantaNet() {
    const vantaRef = useRef<HTMLDivElement>(null);
    const effectRef = useRef<{ destroy: () => void } | null>(null);

    useEffect(() => {
        let isMounted = true;

        const loadScript = (src: string) => new Promise<void>((resolve, reject) => {
            const existingScript = document.querySelector(`script[src="${src}"]`);
            if (existingScript) {
                if (existingScript.getAttribute("data-loaded") === "true") resolve();
                else existingScript.addEventListener("load", () => resolve(), { once: true });
                return;
            }

            const script = document.createElement("script");
            script.src = src;
            script.async = true;
            script.onload = () => {
                script.setAttribute("data-loaded", "true");
                resolve();
            };
            script.onerror = () => reject(new Error(`Unable to load ${src}`));
            document.body.appendChild(script);
        });

        const initialize = async () => {
            try {
                await loadScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js");
                await loadScript("https://cdnjs.cloudflare.com/ajax/libs/vanta/0.5.21/vanta.net.min.js");
                if (isMounted && vantaRef.current && window.VANTA?.NET) {
                    effectRef.current = window.VANTA.NET({
                        el: vantaRef.current,
                        mouseControls: false,
                        touchControls: true,
                        gyroControls: false,
                        minHeight: 200,
                        minWidth: 200,
                        scale: 1,
                        scaleMobile: 1,
                        color: 0x6a5af5,
                        backgroundColor: 0x0c0f1f,
                        backgroundAlpha: 0,
                        points: 9,
                        maxDistance: 18,
                        spacing: 24,
                    });
                }
            } catch (error) {
                console.error("Failed to initialize Vanta background", error);
            }
        };

        initialize();
        return () => {
            isMounted = false;
            effectRef.current?.destroy();
            effectRef.current = null;
        };
    }, []);

    return <div ref={vantaRef} className="vanta-background" aria-hidden="true" />;
}