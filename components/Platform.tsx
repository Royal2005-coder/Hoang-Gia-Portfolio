import { dataOpsFlow, platformBlocks, type PlatformBlock } from "@/content/data";
import { Reveal } from "./Reveal";
import { SectionHead } from "./SectionHead";
import { RemotionPlayer } from "./RemotionPlayer";
import { GitOpsPipeline, GITOPS_DURATION } from "@/remotion/compositions/GitOpsPipeline";

/** Linear data-flow diagram: nodes on a hairline, packets travelling by SMIL. */
function DataFlow() {
  return (
    <div className="flow" role="img" aria-label="DataOps flow: Kafka to Iceberg to Trino and dbt to Airflow to Superset">
      <svg className="flow-line" viewBox="0 0 1000 8" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="4" x2="1000" y2="4" stroke="rgba(216,213,207,0.28)" strokeWidth="1" />
        {[0, 1, 2].map((i) => (
          <circle key={i} r="3.5" cy="4" fill="#B5CB79">
            <animateMotion
              dur="7s"
              begin={`${i * 2.3}s`}
              repeatCount="indefinite"
              path="M -10 0 L 1010 0"
            />
          </circle>
        ))}
      </svg>
      <ol className="flow-nodes">
        {dataOpsFlow.map((node) => (
          <li key={node.label} className="flow-node">
            <span className="flow-node-label">{node.label}</span>
            <span className="flow-node-sub">{node.sub}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Block({ block, withPipeline }: { block: PlatformBlock; withPipeline?: boolean }) {
  return (
    <Reveal as="article" className="platform-block">
      <h3 className="platform-block-title">{block.title}</h3>
      <p className="platform-block-lead">{block.lead}</p>

      {withPipeline && (
        <RemotionPlayer
          component={GitOpsPipeline}
          durationInFrames={GITOPS_DURATION}
          className="player-frame platform-player"
          label="Animated CI/CD pipeline: local gate, MR gate, Kaniko, Trivy, Crane, Flux, production tag"
        />
      )}

      <div className="platform-points">
        {block.points.map((point) => (
          <div key={point.title} className="platform-point">
            <h4 className="platform-point-title">{point.title}</h4>
            <p className="platform-point-body">{point.body}</p>
          </div>
        ))}
      </div>

      {withPipeline && <DataFlow />}

      {block.footnote && <p className="platform-footnote">{block.footnote}</p>}
    </Reveal>
  );
}

export function Platform() {
  const [multiTenant, veluraDevops] = platformBlocks;
  return (
    <section className="section" id="platform" aria-labelledby="platform-heading">
      <div className="wrap">
        <SectionHead
          number="04"
          kicker="Platform & infrastructure"
          title="The platform underneath"
          lead="Case studies in running other people's systems safely: multi-tenant GitOps at BA-AILab, and supply-chain-hardened delivery for Velura."
          headingId="platform-heading"
        />
        <div className="platform-list">
          <Block block={multiTenant} withPipeline />
          <Block block={veluraDevops} />
        </div>
      </div>
    </section>
  );
}
