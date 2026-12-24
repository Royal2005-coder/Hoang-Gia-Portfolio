export const profile = {
  name: "Nguyễn Tô Hoàng Gia",
  role: "AI & Data Platform Engineer",
  tagline: "Engineering intelligent systems.",
  location: "Ho Chi Minh City, Vietnam",
  email: "boygia757@gmail.com",
  github: "https://github.com/Royal2005-coder",
  linkedin: "https://www.linkedin.com/in/nguyen-to-hoang-gia/",
  cvDataEngineer: "/cv/CV_NguyenToHoangGia_Data_Engineer.pdf",
  cvMlops: "/cv/CV_NguyenToHoangGia.pdf",
  education:
    "Management Information Systems, University of Economics and Law, VNU-HCM (2023-2027) · GPA 9.06/10",
};

export type Metric = {
  value: string;
  countTo?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
};

export const metrics: Metric[] = [
  { value: "3M+", countTo: 3, suffix: "M+", label: "Flight records processed, 2019-2023" },
  { value: "39", countTo: 39, label: "Zero-PII JSON Schema 2020-12 contracts" },
  { value: "24", countTo: 24, label: "dbt Gold models in Iceberg Lakehouse" },
  { value: "148", countTo: 148, label: "Zero-PII cohort UTM campaigns synced" },
  { value: "97.3%", countTo: 97.3, decimals: 1, suffix: "%", label: "Text-to-SQL accuracy, 31 capabilities" },
  { value: "30s", countTo: 30, suffix: "s", label: "Live K3s worker roster & session sync" },
  { value: "RPO < 5 min", label: "PostgreSQL recovery point, WAL + Barman" },
  { value: "2×", countTo: 2, suffix: "×", label: "Hackathon Champion, 2025-2026" },
];

export type PipelineVariant = "lakehouse" | "attribution" | "sbook";

export type ProjectVisualKind =
  | "skyops"
  | "formailab"
  | "hr"
  | "medallion"
  | "social"
  | "harness"
  | "humanoid";

export type Project = {
  index: string;
  name: string;
  subtitle: string;
  year: string;
  description: string;
  metric: string;
  stack: string[];
  repo?: string;
  live?: string;
  autonomy?: boolean;
  pipeline?: PipelineVariant;
  visual?: ProjectVisualKind;
};

export const projects: Project[] = [
  {
    index: "01",
    name: "ReadyX Streaming Lakehouse",
    subtitle: "Unified Product Analytics & Contract-Governed Iceberg Lakehouse",
    year: "2026",
    description:
      "Production 5-hop streaming lakehouse engineered at BA-AILab / ReadyX: Next.js edge telemetry (/_e/batch, /_t/e) streams through Strimzi Kafka 4.1.0 and Schema Registry 7.9.6 (Avro) into Apache Iceberg on Garage S3, queried via Trino, modelled by 24 dbt Gold SQL models on a 30m Airflow cadence, and served in a unified 3-tab Apache Superset 5.0 dashboard.",
    metric:
      "39 JSON Schema 2020-12 contracts (additionalProperties: false) · k >= 10 Decree 13 anonymity · truncated /24 & /48 IP prefixes · SHA-256 PII hashes",
    stack: [
      "Strimzi Kafka 4.1.0",
      "Schema Registry 7.9.6",
      "Apache Iceberg",
      "Garage S3",
      "Trino",
      "24 dbt Gold Models",
      "Apache Superset 5.0",
      "Airflow",
    ],
    live: "https://ai.readyx.net",
    pipeline: "lakehouse",
  },
  {
    index: "02",
    name: "ReadyX Attribution & Survey Gate",
    subtitle: "148-Campaign Zero-PII UTM Builder, Anti-Bot Gate & Apps Script CRM",
    year: "2026",
    description:
      "Production citizen survey and UEL Roundtable attribution platform featuring edge utm-tracker attribution, Dark Social detection, Adaptive Proof-of-Work anti-bot defense, Google OAuth Verified Email Gate, one-shot immutable receipt with Stalwart/SES SMTP, and read-only audit review. Built UEL Email UTM Builder v2.0 auditing 337 endpoints across 3 rosters with zero PII exposure.",
    metric:
      "148 Zero-PII cohort campaigns · 337 roster endpoints sanitized · bidirectional Google Sheets Apps Script CRM sync",
    stack: [
      "Next.js Edge",
      "Adaptive PoW",
      "Google OAuth Gate",
      "UTM Attribution",
      "Stalwart / SES SMTP",
      "Apps Script CRM",
      "K3s",
    ],
    live: "https://ai.readyx.net",
    pipeline: "attribution",
  },
  {
    index: "03",
    name: "ReadyX SBook DRM & 30s Sync",
    subtitle: "PostgreSQL BYTEA Watermarking, Proctoring Telemetry & Live K3s Worker",
    year: "2026",
    description:
      "16-chapter digital textbook DRM reader serving 160 pre-rasterized WebP pages from PostgreSQL (sbook_page_blob BYTEA) with dynamic server-side Pillow diagonal watermarking, Canvas createImageBitmap rendering with zero text layer, and CSS blur curtain. Emits 4 Zero-PII Kafka contracts into 6 dbt Gold marts computing speed_skim_flag and integrity_risk_score.",
    metric:
      "16 chapters · 160 WebP pages · 30s K3s sync worker (pg_advisory_lock + short DB transactions before HTTP I/O) across 5-tab roster & 23-col log",
    stack: [
      "PostgreSQL BYTEA",
      "Pillow Watermark",
      "Canvas createImageBitmap",
      "Kafka Contracts",
      "6 dbt Gold Marts",
      "K3s 30s Worker",
    ],
    live: "https://readyx.net/sbook",
    pipeline: "sbook",
  },
  {
    index: "04",
    name: "TonomyX",
    subtitle: "Autonomous Enterprise: Human x AI Digital Employees",
    year: "2026",
    description:
      "An operating system for the autonomous enterprise: humans and AI digital employees collaborate on one unified ERP core (Odoo 19 CE + Apollo Kit + tonomyx_bridge), joining HRM (records, attendance, payroll, hiring, training) with an AI-CRM that triages multi-channel leads behind Keycloak SSO, RBAC and MFA.",
    metric:
      "AI prepares and executes repetitive workflows; humans retain every legal and financial decision",
    stack: [
      "React 19",
      "TypeScript",
      "Odoo 19",
      "Python",
      "FastAPI",
      "PostgreSQL (CNPG)",
      "K3s",
      "Flux CD",
      "Keycloak",
      "SOPS/age",
    ],
    autonomy: true,
  },
  {
    index: "05",
    name: "SkyOps",
    subtitle: "Enterprise BI & DSS Flight Delay Platform",
    year: "2026",
    description:
      "Three million US flight records (2019-2023) modelled into a Kimball star schema (FactFlight, FactDelay, DimAirport, DimDate, DimAirline, DimAircraft) with dual dbt + DuckDB ETL, Power BI reporting and ML delay prediction, deployed to K3s through Flux CD.",
    metric: "validate_handoff.py proves 0 data drift across 8 marts",
    stack: ["dbt", "DuckDB", "Kimball", "Power BI / DAX", "K3s", "Flux CD"],
    repo: "https://github.com/Royal2005-coder/bi-dss-platform",
    visual: "skyops",
  },
];

export type SecondarySystem = {
  name: string;
  subtitle: string;
  year: string;
  summary: string;
  metric: string;
  stack: string[];
  repo?: string;
  live?: string;
};

export const moreSystems: SecondarySystem[] = [
  {
    name: "Velura",
    subtitle: "AI Fashion E-Commerce",
    year: "2026",
    summary:
      "Angular storefront and Admin ERP on a Node API with Supabase PostgreSQL and pgvector, powering AI Stylist, RAG semantic search, Virtual Try-On, and L0-L3 support.",
    metric: "In production at velura.royalai.dev",
    stack: ["Angular", "Node API", "Supabase", "pgvector", "K3s"],
    repo: "https://github.com/Royal2005-coder/Velura-Angular",
    live: "https://velura.royalai.dev",
  },
  {
    name: "FormaiLab",
    subtitle: "Adaptive Survey & AI Assessment Platform",
    year: "2026",
    summary:
      "Next.js 15 and React 19 assessment engine with Adaptive Engine v2.0, LimeScript AST scoring, and a 120+ question test-bank importer.",
    metric: "Live at formailab.royalai.dev",
    stack: ["Next.js 15", "React 19", "Adaptive Engine", "AST scoring"],
    repo: "https://github.com/Royal2005-coder/formailab-v2",
    live: "https://formailab.royalai.dev",
  },
  {
    name: "HR Analytics AI System",
    subtitle: "Attrition Prediction & People Analytics",
    year: "2026",
    summary:
      "Random Forest attrition model served by FastAPI on K3s with a MinIO S3 feature store, PSI/KS-test drift monitoring, and WrenAI Text-to-SQL.",
    metric: "85.2% model accuracy · sub-100ms serving",
    stack: ["Random Forest", "FastAPI", "MinIO S3", "WrenAI", "K3s"],
    repo: "https://github.com/Royal2005-coder/hr-ai-project",
  },
  {
    name: "Enterprise Medallion Warehouse",
    subtitle: "Bronze -> Silver -> Gold Data Warehouse",
    year: "2026",
    summary:
      "Medallion warehouse on Parquet with dbt models and schema tests at every layer, Streamlit analytics dashboard, and ML risk scoring on Gold.",
    metric: "Three layers, schema-tested end to end",
    stack: ["Parquet", "dbt", "Streamlit", "ML risk scoring"],
  },
  {
    name: "Social Listening Data Platform",
    subtitle: "F&B Competitor Intelligence, Vietnam",
    year: "2025-2026",
    summary:
      "28,218 TikTok and Facebook records across Phúc Long, Highlands, and Katinat cleaned to ML-ready Grade A+ with PhoBERT sentiment classification.",
    metric: "28,218 records · 0 integrity errors",
    stack: ["PhoBERT", "NLP", "TikTok / Facebook data", "Data quality"],
    repo: "https://github.com/Royal2005-coder/Nhom7_data_digitalmarketing_Phuclong",
  },
  {
    name: "Oh My Anti",
    subtitle: "Enterprise Autonomous Engineering Harness",
    year: "2026",
    summary:
      "Autonomous engineering harness for Google Antigravity built on Harness², Spec Kit, and Elephant-Goldfish adversarial review loops.",
    metric: "Adversarial review built into the loop",
    stack: ["Harness²", "Spec Kit", "Antigravity", "Agent review"],
    repo: "https://github.com/Royal2005-coder/oh-my-anti",
  },
  {
    name: "HRC2026 Team 3",
    subtitle: "Global Humanoid Robot Challenge",
    year: "2026",
    summary:
      "Virtual qualifying round of the Global Humanoid Robot Challenge in NVIDIA Isaac Sim 5.1 with the Walker S2 humanoid, leading PM and integration.",
    metric: "NVIDIA Isaac Sim 5.1 · Walker S2",
    stack: ["Isaac Sim 5.1", "Humanoid robotics", "Integration"],
    repo: "https://github.com/Royal2005-coder/hrc2026-team3",
  },
];

export const architectureNotes = [
  {
    title: "Medallion layers",
    body: "Raw events and files land in Bronze, are modelled and contract-tested in Silver with dbt, DuckDB, Trino, and Apache Iceberg, and served from reconciled Gold marts.",
  },
  {
    title: "GitOps delivery",
    body: "Every service ships to K3s through Flux CD. Cluster state is git history: reviewable, revertible, and reproducible with zero CI cluster credentials.",
  },
  {
    title: "Reliability by default",
    body: "CloudNativePG PostgreSQL with WAL archiving and Barman backups to S3 holds RPO under five minutes at 99.5% availability.",
  },
];

export type Role = {
  period: string;
  title: string;
  org: string;
  description: string;
  stack: string;
  visual?: "texttosql";
  transformer?: boolean;
};

export const experience: Role[] = [
  {
    period: "2025-2026",
    title: "Data Infrastructure & Lab Systems Administrator",
    org: "UEL AI Lab, Faculty of Information Systems, VNU-HCM",
    description:
      "Runs the lab GPU and data platform for 50+ researchers: NVIDIA RTX 5880 Ada 48GB nodes on K3s, CloudNativePG PostgreSQL with WAL archiving and Barman S3 backups (RPO < 5 min), Flux CD GitOps, Keycloak SSO, and Tailscale access.",
    stack: "K3s · CloudNativePG · Flux CD · Keycloak · Tailscale",
  },
  {
    period: "Jul 2025 - Jan 2026",
    title: "AI Consultant Intern",
    org: "Tuan Loc Commodities (TLC)",
    description:
      "Built a Text-to-SQL semantic layer covering 31 analytical capabilities at 97.3% accuracy, cut reporting from 2-3 days to 3.2 seconds, and authored data contracts for 397 business requirements.",
    stack: "Text-to-SQL · Semantic layer · Data contracts",
    visual: "texttosql",
    transformer: true,
  },
  {
    period: "Jul 2024 - Jun 2025",
    title: "Digital Operations & Data Automation Specialist",
    org: "Lalasol, France (Remote)",
    description:
      "Webhook-based ETL automation that removed 70-80% of manual data entry and supported 20-30% revenue growth across digital operations.",
    stack: "Webhook ETL · Automation · Operations data",
  },
  {
    period: "May-Aug 2024",
    title: "Digital Marketing Intern",
    org: "STK Digital Media",
    description: "Grew the fanpage from 390K to 440K followers with data-led content operations.",
    stack: "Content operations · Audience analytics",
  },
];

export const certifications = [
  { name: "Associate Cloud Engineer", issuer: "Google Cloud Certified", year: "2026" },
  { name: "Fabric Data Engineer Associate (DP-700)", issuer: "Microsoft", year: "2026" },
  { name: "Fabric Analytics Engineer Associate (DP-600)", issuer: "Microsoft", year: "2026" },
  { name: "S/4HANA Business Process Integration (TS410)", issuer: "SAP", year: "2026" },
  { name: "Gemini Certified University Student", issuer: "Google", year: "2025" },
  { name: "TOEIC (CEFR B2)", issuer: "IIG Vietnam", year: "2025" },
];

export const honors = [
  { name: "Champion", detail: "5th Inter-University Fintech-Blockchain Hackathon", year: "2026" },
  { name: "Champion, University Track", detail: "AI in Business Season 2", year: "2025" },
  { name: "Top 24 Nationwide", detail: "Hack <CX> Together (HUST x Techcombank)", year: "2025" },
  { name: "HLA Scholarship", detail: "Academic scholarship", year: "2025" },
  { name: "Co-author", detail: 'SR-ICYREB: "Application of AI Agents in E-commerce"', year: "2025" },
  { name: "Technology transfer", detail: "GC Food · TLC · An Nhon", year: "2025" },
  { name: "Exhibitor", detail: "GRECO 2025", year: "2025" },
  { name: "Google Student Ambassador", detail: "Campus programme", year: "2025-2026" },
];

export const skillGroups = [
  {
    title: "Data engineering",
    items: [
      "Python (Polars, Pandas, PyArrow)",
      "SQL",
      "dbt",
      "Strimzi Kafka",
      "Apache Iceberg",
      "Trino",
      "DuckDB",
      "Apache Superset 5.0",
      "JSON Schema 2020-12",
      "Text-to-SQL",
    ],
  },
  {
    title: "MLOps & platforms",
    items: [
      "Kubernetes (K3s)",
      "Docker",
      "Flux CD",
      "FastAPI",
      "PostgreSQL / CNPG",
      "Garage S3 / MinIO",
      "LiteLLM / vLLM",
      "Linux",
    ],
  },
  {
    title: "Cloud & applications",
    items: [
      "GCP (BigQuery, GCS, Vertex AI)",
      "Microsoft Fabric",
      "Power BI / DAX",
      "SAP S/4HANA",
      "TypeScript",
      "Angular",
      "Next.js",
      "Apps Script / n8n",
    ],
  },
];

export const about = [
  "I study Management Information Systems at the University of Economics and Law, VNU-HCM (2023-2027, GPA 9.06/10) and build data platforms that hold up in production: contract-enforced streaming lakehouses, validated marts, GitOps delivery, and recovery points measured in minutes.",
  "My research on AI agents in e-commerce was published at SR-ICYREB 2025, and systems I built have been transferred to GC Food, TLC, and An Nhon. I exhibit at GRECO and serve as a Google Student Ambassador for 2025-2026.",
];

export type ShowcaseVideo = {
  src: string;
  poster: string;
  title: string;
  detail: string;
  duration: string;
  tags: string[];
};

export const showcaseVideos: ShowcaseVideo[] = [
  {
    src: "/videos/showcase-1.mp4",
    poster: "/videos/poster-1.jpg",
    title: "Velura: Governed AI in production",
    detail: "Multimodal decision engine, AI Stylist, and human-reviewed support replies",
    duration: "3:38",
    tags: ["Angular", "Supabase", "RAG", "Virtual Try-On", "K3s"],
  },
  {
    src: "/videos/showcase-2.mp4",
    poster: "/videos/poster-2.jpg",
    title: "AI automation workflows",
    detail: "n8n pipelines: social listening, AI replies with human approval, Reddit idea mining",
    duration: "1:25",
    tags: ["n8n", "Social listening", "Human approval", "LLM workflows"],
  },
];

export const autonomyLadder = [
  { level: "L1", label: "Suggest", body: "AI proposes; the human decides everything." },
  { level: "L2", label: "Draft & approve", body: "AI drafts the decision card; a human approves before anything binds." },
  { level: "L3", label: "Act & sample", body: "AI executes within policy; humans sample-check the trail." },
  { level: "STOP", label: "hard_stop", body: "Money and people decisions stay human-only. No self-approval, kill switch armed." },
];

export const grafana = {
  url: "https://grafana.royalai.dev/dashboards",
  stack: [
    {
      title: "Metrics & alerting",
      body: "VictoriaMetrics with vmalert and Alertmanager watches the cluster; kube-prometheus-stack covers pods, GPU nodes, latency, and 5xx errors.",
    },
    {
      title: "Logs, the current way",
      body: "Grafana Alloy ships logs with strict label discipline into Loki, read back in Grafana 11.6.5: one place for metrics, logs, and AI Gateway cost.",
    },
    {
      title: "AI Gateway telemetry",
      body: "LiteLLM quota, RPM, and spend per tenant key are dashboarded alongside infrastructure, so model cost is an operational signal, not a surprise.",
    },
  ],
};

export type PlatformBlock = {
  id: string;
  title: string;
  lead: string;
  points: { title: string; body: string }[];
  footnote?: string;
};

export const platformBlocks: PlatformBlock[] = [
  {
    id: "multi-tenant",
    title: "Multi-Tenant GitOps Platform (BA-AILab)",
    lead: "One shared Kubernetes platform, many isolated tenants: a Root Fleet owns the common layer, every team ships inside a contract it cannot break.",
    points: [
      {
        title: "Root Fleet + Tenant Contract",
        body: "K3s on a KVM hypervisor with dedicated GPU nodes (RTX 5880 Ada). infra/fleet is the single source of truth; each tenant gets RBAC-scoped Flux (targetNamespace), a ValidatingAdmissionPolicy hostname allowlist, and its own SOPS age key: the root key cannot read tenant secrets, and vice versa.",
      },
      {
        title: "Four-stage shared pipeline",
        body: "Local gate -> MR quality gate (hadolint, gitleaks, OpenAPI contract-drift checks) -> rootless Kaniko build -> Trivy scan -> immutable digest push via Crane. Staging auto-rolls from main; production takes tagged releases only, validated with kubeconform -strict, zero-downtime with maxUnavailable: 0.",
      },
      {
        title: "DataOps on contracts",
        body: "Strimzi Kafka with Schema Registry feeds Apache Iceberg Bronze -> Silver -> Gold on Garage S3, queried by Trino, modelled by dbt, orchestrated by Airflow, served in Superset. Versioned data contracts with additionalProperties: false stop schema drift at the source; CloudNativePG PostgreSQL 17 with WAL archiving and Barman S3 snapshots keeps recovery honest.",
      },
      {
        title: "AIOps with a governor",
        body: "A central LiteLLM gateway syncs tenant keys and quotas from Git and routes classify/draft work to self-hosted Qwen3.8-27B-FP8 on vLLM: zero marginal cost, no RPM ceiling. The agent gateway enforces tiered autonomy (L0-L3, hard_stop), no-self-decision, and an append-only audit log.",
      },
    ],
  },
  {
    id: "velura-devops",
    title: "Velura: DevOps & Supply Chain Security",
    lead: "The production platform under Velura: GitOps delivery where CI never touches the cluster, and every image is scanned, signed, and verified before it can run.",
    points: [
      {
        title: "K3s, security by default",
        body: "K3s v1.30 across 7 namespaces with Pod Security Standards restricted enforced everywhere, zero-trust NetworkPolicies (default-deny, allowlist only), PriorityClasses, and ResourceQuotas that ban NodePort and LoadBalancer services outright.",
      },
      {
        title: "FluxCD v2, layered ownership",
        body: "Four independent Kustomizations (root, infra, production, ai-worker) with Kustomize v5.6 config-hash rollouts. All secrets are SOPS + age encrypted in Git, split between a cluster key and an offline recovery key.",
      },
      {
        title: "Supply chain, end to end",
        body: "GitHub Actions builds with Docker Buildx (SPDX SBOM + provenance), Trivy scans the exact digest (HIGH/CRITICAL fail the gate), Sigstore Cosign signs keyless via OIDC and verifies before merge. Promotion is zero-cluster-credential: a GitHub App short-lived token opens the PR that pins @sha256: digests; Flux does the rest.",
      },
      {
        title: "Edge, identity, observability",
        body: "Terraform + Atlantis manage Cloudflare DNS; Cloudflare Tunnel means no inbound ports at all; Keycloak + OAuth2-Proxy guard identity. VictoriaMetrics, Grafana Alloy, Loki, and Grafana 11.6.5 run the observability stack, with a custom velura-ops CLI for doctor, health, and rollback planning.",
      },
    ],
    footnote:
      "Honest edges: the GPU dcgm-exporter runs at scale 0 (it needs root, which the restricted Pod Security level forbids), and the CloudNativePG database cutover is a declared opt-in blueprint, not yet the live path.",
  },
];

export const dataOpsFlow = [
  { label: "Kafka", sub: "Strimzi · Schema Registry" },
  { label: "Iceberg", sub: "Garage S3 · Bronze -> Gold" },
  { label: "Trino · dbt", sub: "Query · 24 Gold models" },
  { label: "Airflow", sub: "30m Orchestration" },
  { label: "Superset 5.0", sub: "RBAC · k >= 10 BI" },
];
