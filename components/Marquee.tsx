const ITEMS = [
  "dbt",
  "DuckDB",
  "Kubernetes",
  "Flux CD",
  "Kafka",
  "Apache Iceberg",
  "LiteLLM",
  "vLLM",
  "Trivy",
  "Cosign",
  "CloudNativePG",
  "Text-to-SQL",
  "Keycloak",
  "SOPS / age",
  "Grafana",
  "VictoriaMetrics",
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <div className="marquee-row" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <span className="marquee-item" key={item}>
          {item}
          <span className="marquee-dot" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
}

export function Marquee() {
  return (
    <div className="marquee" role="presentation">
      <div className="marquee-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
