"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Stage } from "@/lib/domain/stages";

type Pin = {
  id: string;
  name: string;
  city: string;
  stage: Stage;
  lat: number;
  lng: number;
};

const PIN_COLOUR: Record<Stage, string> = {
  interest: "#ba9275",
  forming: "#497e64",
  active: "#5488b2",
  funded: "#be8fa9",
};

declare global {
  interface Window {
    google?: typeof google;
    __scisMapsReady?: Promise<void>;
    __scisMapsInit?: () => void;
  }
}

function loadMaps(key: string) {
  window.__scisMapsReady ??= new Promise<void>((resolve, reject) => {
    window.__scisMapsInit = () => {
      Promise.all([
        google.maps.importLibrary("maps"),
        google.maps.importLibrary("marker"),
      ]).then(() => resolve(), reject);
    };
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=__scisMapsInit`;
    script.async = true;
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.append(script);
  });
  return window.__scisMapsReady;
}

export function GoogleMap({ pins, apiKey }: { pins: Pin[]; apiKey: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pinsKey = JSON.stringify(pins);

  useEffect(() => {
    let cancelled = false;
    const container = ref.current;
    const markers: google.maps.marker.AdvancedMarkerElement[] = [];
    let map: google.maps.Map | undefined;
    loadMaps(apiKey)
      .then(() => {
        if (cancelled || !container || !window.google) return;
        const maps = window.google.maps;
        const pins: Pin[] = JSON.parse(pinsKey);
        map = new maps.Map(container, {
          mapId: "scis-initiatives",
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative",
        });
        const bounds = new maps.LatLngBounds();
        for (const pin of pins) {
          const position = { lat: pin.lat, lng: pin.lng };
          bounds.extend(position);
          const dot = document.createElement("span");
          dot.style.cssText = `display:block;width:22px;height:22px;border-radius:50%;background:${PIN_COLOUR[pin.stage]};border:3px solid #fff;box-shadow:0 2px 6px rgb(0 0 0 / .25)`;
          const marker = new maps.marker.AdvancedMarkerElement({
            map,
            position,
            title: `${pin.name}, ${pin.city}`,
            content: dot,
          });
          marker.addEventListener("gmp-click", () => {
            router.push(`/initiatives/${pin.id}`);
          });
          markers.push(marker);
        }
        if (pins.length === 1) {
          map.setCenter(bounds.getCenter());
          map.setZoom(11);
        } else if (pins.length > 1) {
          map.fitBounds(bounds, 48);
        } else {
          map.setCenter({ lat: 48.4284, lng: -123.3656 });
          map.setZoom(9);
        }
      })
      .catch((error) => console.error(error));
    return () => {
      cancelled = true;
      for (const marker of markers) {
        window.google?.maps.event.clearInstanceListeners(marker);
        marker.map = null;
      }
      if (map) window.google?.maps.event.clearInstanceListeners(map);
      container?.replaceChildren();
    };
  }, [apiKey, pinsKey, router]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Map of initiatives. The list beside the map has the same initiatives."
      style={{ width: "100%", aspectRatio: "10 / 11", borderRadius: 20 }}
    />
  );
}
