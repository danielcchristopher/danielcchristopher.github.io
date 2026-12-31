import { Game } from "@/components/games";
import { Gate } from "@/components/gate";
import { GymClip } from "@/components/gym-clip";
import { Blocks } from "@/components/mark";
import { Monitor } from "@/components/monitor";
import { NativeLink as Link } from "@/components/native-link";
import { Opening } from "@/components/opening";
import { PageFooter } from "@/components/page-footer";
import { Steps } from "@/components/scenes";
import { SiteHeader } from "@/components/site-header";
import { Stage } from "@/components/stage";
import { TowerGame } from "@/components/tower-game";
import { Visit } from "@/components/visit";
import { jobs } from "@/lib/jobs";
import { pageMetadata } from "@/lib/page-metadata";
import { publicPath } from "@/lib/paths";

type Params = { params: Promise<{ kind: string }> };
const find = async ({ params }: Params) => {
  const { kind } = await params;
  return jobs.find((k) => k.kind === kind)!;
};

export const dynamicParams = false;
export const generateStaticParams = () => jobs.map(({ kind }) => ({ kind }));
export async function generateMetadata(props: Params) {
  const { kind, job, proofs } = await find(props);
  return pageMetadata(`For ${job}`, `What Daniel Christopher would show you first for ${job}: ${proofs.map((p) => p.name).join(", ")}.`, `/for/${kind}/`);
}

export default async function JobPage(props: Params) {
  const { kind, job, claim, proofs, facts } = await find(props),
    tower = kind === "campaigns";
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Gate />
      <Stage />
      <SiteHeader />
      <main id="main-content" className="fx" data-kind={kind}>
        <Opening
          kind={kind}
          job={job}
          claim={
            <>
              <span lang={kind === "german" ? "de" : undefined}>{claim[0]}</span> <span className="gold">{claim[1]}</span>
            </>
          }
          proof={`For ${job}. Based in Manchester, available immediately.`}
          ways={
            <>
              <Link href="/cv" className="act">
                View CV
              </Link>
              <a href={tower ? "#play" : "#game"} className="act play">
                <Blocks />
                Play a quick game
              </a>
            </>
          }
          band={
            <nav className="band" aria-label="Other jobs">
              {jobs.map((k) => (
                <Link key={k.kind} href={`/for/${k.kind}`} data-kind={k.kind} aria-current={k.kind === kind ? "page" : undefined}>
                  {k.label}
                </Link>
              ))}
            </nav>
          }
        />
        <section className="proofs follow room" data-kind={kind} data-scene="" id="first" aria-labelledby="first-title">
          {/* Before the words, so that its pause button is one step back from the proof it belongs to. */}
          <Monitor kind={kind} proofs={proofs} />
          <Steps>
            <header data-step="" data-pick="0">
              <h2 id="first-title">What I would show you first</h2>
            </header>
            {proofs.map(({ name, why, whose, href, picture, clip }, i) => (
              <article key={name} data-step="" data-pick={i + 1}>
                {clip && <GymClip name={clip} />}
                {/* eslint-disable-next-line @next/next/no-img-element -- already the size it is shown at */}
                {picture && !clip && <img src={publicPath(`/covers/small/${picture}.webp`)} alt="" width={900} height={600} loading="lazy" />}
                <h3>
                  <Link href={href}>{name}</Link>
                </h3>
                <p>{why}</p>
                <small>{whose}</small>
              </article>
            ))}
            <div data-step="" data-pick="0">
              <h2>Seen enough?</h2>
              <dl>
                {facts.map(([what, text]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <div className="ways">
                <Link href="/contact" className="act">
                  Say hello
                </Link>
                <Link href="/cv" className="read">
                  View CV
                </Link>
              </div>
            </div>
          </Steps>
        </section>
        {tower ? <TowerGame /> : <Game kind={kind} />}
        {kind === "data" && <Visit />}
      </main>
      <PageFooter />
    </>
  );
}
