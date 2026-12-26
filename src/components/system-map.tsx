/* A typical system drawn as a transit map. Two layouts: wide screens and narrow screens. */

type Station = { x: number; y: number; name: string; lx: number; ly: number; anchor?: "middle" | "start"; shared?: "h" | "v" };

const wide: Station[] = [
  { x: 120, y: 90, name: "Web app", lx: 120, ly: 56 },
  { x: 320, y: 90, name: "Mobile app", lx: 320, ly: 56 },
  { x: 580, y: 180, name: "API", lx: 580, ly: 222 },
  { x: 820, y: 90, name: "Database", lx: 820, ly: 56 },
  { x: 1060, y: 90, name: "Reports", lx: 1060, ly: 56 },
  { x: 120, y: 330, name: "Your documents", lx: 120, ly: 374 },
  { x: 320, y: 330, name: "Search index", lx: 320, ly: 374 },
  { x: 520, y: 330, name: "Language model", lx: 520, ly: 374 },
  { x: 830, y: 180, name: "Human review", lx: 830, ly: 236, shared: "h" },
  { x: 1080, y: 180, name: "Business systems", lx: 1080, ly: 236, shared: "h" },
];

const tall: Station[] = [
  { x: 40, y: 40, name: "Web app", lx: 64, ly: 46, anchor: "start" },
  { x: 40, y: 110, name: "Mobile app", lx: 64, ly: 116, anchor: "start" },
  { x: 40, y: 190, name: "API", lx: 64, ly: 196, anchor: "start" },
  { x: 40, y: 270, name: "Database", lx: 64, ly: 276, anchor: "start" },
  { x: 200, y: 40, name: "Your documents", lx: 224, ly: 46, anchor: "start" },
  { x: 200, y: 110, name: "Search index", lx: 224, ly: 116, anchor: "start" },
  { x: 200, y: 190, name: "Language model", lx: 224, ly: 196, anchor: "start" },
  { x: 40, y: 410, name: "Human review", lx: 78, ly: 416, anchor: "start", shared: "v" },
  { x: 40, y: 480, name: "Business systems", lx: 78, ly: 486, anchor: "start", shared: "v" },
];

function Stations({ list }: { list: Station[] }) {
  return list.map((s) => (
    <g key={s.name}>
      {s.shared ? (
        <rect
          x={s.x - 11}
          y={s.y - 11}
          width={s.shared === "v" ? 34 : 22}
          height={s.shared === "h" ? 34 : 22}
          rx={11}
          className="station"
        />
      ) : (
        <circle cx={s.x} cy={s.y} r={10} className="station" />
      )}
      <text x={s.lx} y={s.ly} textAnchor={s.anchor ?? "middle"}>
        {s.name}
      </text>
    </g>
  ));
}

const alt =
  "Diagram of a typical system. Web and mobile apps connect to an API, which feeds a database and reports. Documents pass through a search index and a language model to human review, then on to business systems.";

export function SystemMap() {
  return (
    <figure className="map">
      <svg className="map-wide" viewBox="0 20 1240 370" role="img" aria-label={alt}>
        <path className="line mint" d="M580 180 670 90H3000" />
        <path className="line lime" d="M-2000 90H400L490 180H3000" />
        <path className="line coral" d="M-2000 330H610L748 192H3000" />
        <Stations list={wide} />
      </svg>
      <svg className="map-tall" viewBox="0 20 360 490" role="img" aria-label={alt}>
        <path className="line lime" d="M40 40V480" />
        <path className="line coral" d="M200 40V230L52 378V480" />
        <Stations list={tall} />
      </svg>
    </figure>
  );
}
