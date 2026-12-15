import type { Category } from "@/types/market";
export const sectors: Record<Category, [string, string]> = {
  "Industrial & Robotics AI": ["Industrial & robotics", "#945b33"],
  "Fintech & Trading AI": ["Finance & trading", "#058369"],
  "Legal & Compliance AI": ["Legal & compliance", "#b35724"],
  "Cybersecurity AI": ["Cybersecurity", "#414d93"],
  "Media, Ads & Creative AI": ["Media & creative", "#c54d84"],
  "Health & Clinical AI": ["Healthcare", "#008899"],
  "Life Sciences AI": ["Life sciences", "#69982a"],
  "AI-Native Consumer & Social": ["Consumer & social", "#bd4c37"],
  "Agent Infrastructure": ["Agent infrastructure", "#355ed0"],
  "Model Tools & Dev Platform": ["Developer tools", "#7155bf"],
  "Enterprise GTM & RevOps AI": ["Enterprise software", "#a56b09"],
  "Data & Memory Layer": ["Data & memory", "#397bc8"],
  "Personal AI": ["Personal AI", "#9f4987"],
};
export function Sector({ category }: { category: Category }) {
  const [name, color] = sectors[category];
  return (
    <span className="sector">
      <i style={{ background: color }} />
      {name}
    </span>
  );
}
