/* The hero picture: an example product on a desktop and a phone. Drawn in SVG so it stays sharp at every size. */

const ink = "#10201d";
const soft = "#4b5f5a";
const rule = "#d8e0dd";
const green = "#00463c";
const lime = "#e6f5c8";
const coral = "#ff6f59";

const queue = [
  { name: "Office supplies", note: "Ready to approve", total: "$1,845.00" },
  { name: "Freight", note: "Ready to approve", total: "$620.00" },
  { name: "Packaging", note: "Order doesn't match", total: "$2,310.00" },
  { name: "Equipment hire", note: "Reading document", total: "" },
];

function Paper() {
  return (
    <g>
      <rect x="6" y="8" width="290" height="430" rx="4" fill="#00352e" opacity="0.14" />
      <rect width="290" height="430" rx="4" fill="#fff" stroke={rule} />
      <text x="24" y="44" fontSize="21" fontWeight="700" fill={ink}>
        Invoice 2048
      </text>
      <rect x="24" y="62" width="120" height="7" rx="3.5" fill={rule} />
      <rect x="24" y="77" width="88" height="7" rx="3.5" fill={rule} />
      <circle cx="248" cy="44" r="17" fill="#6fbfa9" />
      {[
        ["Desks", "$1,200.00"],
        ["Chairs", "$345.00"],
        ["Delivery", "$300.00"],
      ].map(([item, price], i) => (
        <g key={item} transform={`translate(0 ${126 + i * 38})`} fontSize="14" fill={ink}>
          <path d="M24 14H266" stroke={rule} />
          <text x="24">{item}</text>
          <text x="266" textAnchor="end">
            {price}
          </text>
        </g>
      ))}
      <rect x="138" y="232" width="138" height="38" rx="6" fill={lime} stroke={coral} strokeWidth="2.5" />
      <text x="266" y="257" fontSize="17" fontWeight="700" textAnchor="end" fill={ink}>
        $1,845.00
      </text>
      <text x="24" y="257" fontSize="15" fontWeight="600" fill={ink}>
        Total
      </text>
      <rect x="24" y="312" width="200" height="7" rx="3.5" fill={rule} />
      <rect x="24" y="328" width="150" height="7" rx="3.5" fill={rule} />
    </g>
  );
}

function Phone() {
  return (
    <g>
      <rect x="10" y="14" width="252" height="520" rx="42" fill="#001f1b" opacity="0.35" />
      <rect width="252" height="520" rx="42" fill="#0b1714" />
      <rect x="1.5" y="1.5" width="249" height="517" rx="40.5" fill="none" stroke="#5a6f69" strokeWidth="1.5" />
      <rect x="10" y="10" width="232" height="500" rx="33" fill="#fff" />
      <rect x="92" y="20" width="68" height="19" rx="9.5" fill="#0b1714" />
      <text x="28" y="84" fontSize="23" fontWeight="700" fill={ink}>
        2 to approve
      </text>
      {queue.slice(0, 2).map((q, i) => (
        <g key={q.name} transform={`translate(22 ${106 + i * 146})`}>
          <rect width="208" height="132" rx="14" fill={i ? "#f3f7f1" : lime} />
          <text x="16" y="30" fontSize="15" fill={ink}>
            {q.name}
          </text>
          <text x="16" y="59" fontSize="23" fontWeight="700" fill={ink}>
            {q.total}
          </text>
          <rect x="16" y="78" width="104" height="38" rx="19" fill={green} />
          <text x="68" y="102" fontSize="15" fontWeight="600" textAnchor="middle" fill="#fff">
            Approve
          </text>
          <text x="158" y="102" fontSize="15" fontWeight="600" textAnchor="middle" fill={green}>
            Open
          </text>
        </g>
      ))}
    </g>
  );
}

function Desktop() {
  return (
    <g>
      <rect x="10" y="16" width="960" height="560" rx="14" fill="#001f1b" opacity="0.35" />
      <rect width="960" height="560" rx="14" fill="#fff" />
      <path d="M14 0H946A14 14 0 0 1 960 14V58H0V14A14 14 0 0 1 14 0Z" fill="#f3f7f1" />
      <path d="M0 58H960" stroke={rule} />
      <text x="26" y="37" fontSize="19" fontWeight="700" fill={ink}>
        Invoices to review
      </text>
      <text x="232" y="37" fontSize="15" fill={soft}>
        4 waiting
      </text>

      <path d="M250 58V560" stroke={rule} />
      {queue.map((q, i) => (
        <g key={q.name} transform={`translate(0 ${58 + i * 82})`}>
          {i === 0 && <rect width="250" height="82" fill={lime} />}
          <path d="M0 82H250" stroke={rule} />
          <text x="26" y="35" fontSize="16" fontWeight="600" fill={ink}>
            {q.name}
          </text>
          <text x="26" y="58" fontSize="14" fill={i === 2 ? "#a3211a" : soft}>
            {q.note}
          </text>
        </g>
      ))}

      <g transform="translate(282 88)">
        <Paper />
      </g>

      <g transform="translate(622 88)" fill={ink}>
        <text y="20" fontSize="18" fontWeight="700">
          Read from the document
        </text>
        {[
          ["Supplier", "Office supplies"],
          ["Due", "January 30"],
          ["Matches order", "7731"],
        ].map(([label, value], i) => (
          <g key={label} transform={`translate(0 ${62 + i * 58})`}>
            <text fontSize="14" fill={soft}>
              {label}
            </text>
            <text y="23" fontSize="17" fontWeight="600">
              {value}
            </text>
          </g>
        ))}
        <rect y="226" width="236" height="50" rx="8" fill={lime} stroke={coral} strokeWidth="2.5" />
        <text x="16" y="257" fontSize="15">
          Total
        </text>
        <text x="220" y="258" fontSize="19" fontWeight="700" textAnchor="end">
          $1,845.00
        </text>
        <rect y="304" width="124" height="44" rx="22" fill={green} />
        <text x="62" y="331" fontSize="16" fontWeight="600" textAnchor="middle" fill="#fff">
          Approve
        </text>
        <text x="180" y="331" fontSize="16" fontWeight="600" textAnchor="middle" fill={green}>
          Send back
        </text>
      </g>
      {/* The figure on the paper, traced to the figure in the app. */}
      <path d="M558 339H622" stroke={coral} strokeWidth="4" />
      <circle cx="558" cy="339" r="6" fill={coral} />
      <circle cx="622" cy="339" r="6" fill={coral} />
    </g>
  );
}

const alt =
  "Example software: an invoice is read automatically, its total is traced back to the document, and a person approves it on a computer or phone.";

export function ProductScene() {
  return (
    <figure className="scene">
      <svg className="scene-wide" viewBox="0 0 1184 450" role="img" aria-label={alt}>
        <Desktop />
        <g transform="translate(920 34)">
          <Phone />
        </g>
      </svg>
      <svg className="scene-tall" viewBox="0 0 342 400" role="img" aria-label={alt}>
        <g transform="translate(0 44)">
          <Paper />
        </g>
        <g transform="translate(90 6)">
          <Phone />
        </g>
      </svg>
      <figcaption>
        <p className="wrap">An example of the software we build: it reads an invoice, checks the order and asks a person to approve.</p>
      </figcaption>
    </figure>
  );
}
