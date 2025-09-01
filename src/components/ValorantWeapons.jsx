import { useMemo, useState } from "react";
import { useFetch } from "../hooks/useFetch";

const API_URL = "https://valorant-api.com/v1/weapons";

export default function ValorantWeapons() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const { data, loading, error } = useFetch(API_URL);

  const weapons = data?.data ?? [];

  const categories = useMemo(() => {
    const set = new Set(weapons.map((w) => w.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [weapons]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return weapons.filter((w) => {
      const byName = w.displayName?.toLowerCase().includes(q);
      const byCat = category === "all" ? true : w.category === category;
      return byName && byCat;
    });
  }, [weapons, query, category]);

  if (loading) return <p>Cargando armas...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: 16 }}>
      <h1>Valorant – Armas</h1>
      <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Buscar por nombre (ej. Vandal)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ padding: 8, flex: "1 1 280px" }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: 8 }}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "Todas las categorías" : c}
            </option>
          ))}
        </select>
      </div>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 16,
        }}
      >
        {filtered.map((w) => (
          <li
            key={w.uuid}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              padding: 12,
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              background: "#fff",
            }}
          >
            <h3 style={{ margin: "8px 0" }}>{w.displayName}</h3>
            {w.displayIcon && (
              <img
                src={w.displayIcon}
                alt={w.displayName}
                style={{
                  width: "100%",
                  height: 140,
                  objectFit: "contain",
                  background: "#f9fafb",
                  borderRadius: 8,
                }}
              />
            )}
            <p style={{ marginTop: 8, fontSize: 14, color: "#4b5563" }}>
              Categoría: <strong>{w.category || "N/D"}</strong>
            </p>
            {w.weaponStats && (
              <div
                style={{
                  marginTop: 8,
                  fontSize: 14,
                  color: "#374151",
                  display: "grid",
                  gap: 4,
                }}
              >
                <span>DPS (≈): <strong>{formatDps(w.weaponStats)}</strong></span>
                <span>Fire Rate: <strong>{to4(w.weaponStats.fireRate)} /s</strong></span>
                <span>Run Speed: <strong>{to4(w.weaponStats.runSpeedMultiplier)}</strong></span>
                <span>Equip Time: <strong>{to4(w.weaponStats.equipTimeSeconds)} s</strong></span>
                <span>Reload Time: <strong>{to4(w.weaponStats.reloadTimeSeconds)} s</strong></span>
                <span>Magazine: <strong>{w.weaponStats.magazineSize}</strong></span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatDps(stats) {
  try {
    const body = stats?.damageRanges?.[0]?.bodyDamage;
    if (!body || !stats.fireRate) return "N/D";
    const dps = Number(body) * Number(stats.fireRate);
    return to4(dps);
  } catch {
    return "N/D";
  }
}

function to4(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "N/D";
  return x.toFixed(4);
}
