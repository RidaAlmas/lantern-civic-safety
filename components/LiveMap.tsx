"use client";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { AREAS } from "@/lib/store-areas";
type R = { id: string; area: string; status: string; confirmations: number; ticket: { severity: number; summary: string } };
type S = { id: string; name: string; lat: number; lng: number; status: string };

export default function LiveMap({ rs, spaces }: { rs: R[]; spaces: S[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const layer = useRef<any>(null);
  const sLayer = useRef<any>(null);
  const fitted = useRef(false);
  const [L, setL] = useState<any>(null);
  const [ready, setReady] = useState(0);

  useEffect(() => {
    let off = false;
    import("leaflet").then((m) => { if (!off) setL(m.default ?? m); });
    return () => { off = true; };
  }, []);

  useEffect(() => {
    if (!L || !el.current) return;
    const m = L.map(el.current).setView([17.539, 78.384], 15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(m);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    sLayer.current = L.layerGroup().addTo(m);
    fitted.current = false;
    setReady((n) => n + 1);
    return () => { m.remove(); map.current = null; layer.current = null; sLayer.current = null; };
  }, [L]);

  const key = JSON.stringify([rs.map((r) => [r.id, r.status, r.confirmations]), spaces.map((s) => [s.id, s.status])]);
  useEffect(() => {
    if (!L || !map.current || !layer.current || !sLayer.current) return;
    layer.current.clearLayers(); sLayer.current.clearLayers();
    const pts: [number, number][] = [];
    rs.forEach((r) => {
      const a = AREAS[r.area];
      if (!a) return;
      pts.push([a.lat, a.lng]);
      const color = r.status === "claimed_fixed" ? "#5B58D6" : r.ticket.severity > 0.7 ? "#D93025" : "#E0900B";
      L.circleMarker([a.lat, a.lng], { radius: 9 + Math.min(r.confirmations, 10) * 2, color, fillColor: color, fillOpacity: 0.5, weight: 2 })
        .bindTooltip(r.area + ": " + r.ticket.summary).addTo(layer.current);
    });
    spaces.forEach((s) => {
      const icon = L.divIcon({ className: "", iconSize: [16, 16], html: '<div style="width:16px;height:16px;background:#A5A3FF;border:2px solid #12131F;border-radius:4px"></div>' });
      L.marker([s.lat, s.lng], { icon }).bindTooltip("Safe space: " + s.name).addTo(sLayer.current);
    });
    if (pts.length && !fitted.current) { map.current.fitBounds(pts, { padding: [40, 40], maxZoom: 16 }); fitted.current = true; }
  }, [L, key, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} role="img" aria-label="Map of reported problems and safe spaces" />;
}
