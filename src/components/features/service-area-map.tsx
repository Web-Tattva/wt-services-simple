import type { Area } from "@/lib/schema";

type ServiceAreaMapProps = {
  areas: Pick<Area, "slug" | "name" | "geo">[];
  office: { lat: number; lng: number };
  title: string;
  officeLabel: string;
  /** Highlight one area (area pages). */
  activeSlug?: string;
};

const VIEW_W = 560;
const VIEW_H = 360;
const PAD = 60;

/**
 * Static schematic map of the service areas, drawn from lat/lng in data/areas.json.
 * A few hundred bytes of inline SVG, no map tiles, no JavaScript: it is the always-on
 * fallback, and the real Google map (MapEmbed) loads only on click.
 */
export function ServiceAreaMap({ areas, office, title, officeLabel, activeSlug }: ServiceAreaMapProps) {
  const points = [...areas.map((a) => a.geo), office];
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const spanX = Math.max((maxLng - minLng) * kx, 1e-6);
  const spanY = Math.max(maxLat - minLat, 1e-6);
  const scale = Math.min((VIEW_W - PAD * 2) / spanX, (VIEW_H - PAD * 2) / spanY);
  const offX = (VIEW_W - spanX * scale) / 2;
  const offY = (VIEW_H - spanY * scale) / 2;
  const project = (p: { lat: number; lng: number }) => ({
    x: offX + (p.lng - minLng) * kx * scale,
    y: offY + (maxLat - p.lat) * scale,
  });
  const o = project(office);

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={title} className="h-auto w-full rounded-xl border bg-surface">
      <defs>
        <pattern id="area-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="currentColor" strokeOpacity="0.07" />
        </pattern>
      </defs>
      <rect width={VIEW_W} height={VIEW_H} fill="url(#area-grid)" className="text-foreground" />
      {areas.map((area) => {
        const p = project(area.geo);
        const active = area.slug === activeSlug;
        return (
          <g key={area.slug} className={active ? "text-primary" : "text-highlight"}>
            <circle cx={p.x} cy={p.y} r={active ? 30 : 22} fill="currentColor" fillOpacity={active ? 0.18 : 0.1} />
            <circle cx={p.x} cy={p.y} r={active ? 8 : 6} fill="currentColor" />
            <text x={p.x} y={p.y - 16} textAnchor="middle" className="fill-foreground text-[20px] font-semibold">
              {area.name}
            </text>
          </g>
        );
      })}
      <g className="text-primary">
        <rect x={o.x - 9} y={o.y - 9} width="18" height="18" rx="4" fill="currentColor" transform={`rotate(45 ${o.x} ${o.y})`} />
        <text x={o.x} y={o.y + 34} textAnchor="middle" className="fill-muted-foreground text-[17px] font-medium">
          {officeLabel}
        </text>
      </g>
    </svg>
  );
}
