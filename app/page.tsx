import Image from "next/image";
import { ControlRoom } from "@/components/control-room";
import { NativeLink as Link } from "@/components/native-link";
import { Opening } from "@/components/opening";
import { PageFooter } from "@/components/page-footer";
import { Rail } from "@/components/rail";
import { Range } from "@/components/range";
import { Said } from "@/components/said";
import { SiteHeader } from "@/components/site-header";
import { Gate } from "@/components/gate";
import { Hall } from "@/components/hall";
import { Stage } from "@/components/stage";
import { TowerGame } from "@/components/tower-game";
import { publicPath } from "@/lib/paths";
import { range } from "@/lib/portfolio-projects";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Gate />
      <Stage />
      <SiteHeader />
      <main id="main-content" className="fx">
        <Opening
          claim={
            <>
              I make things people can read, click, book and <span className="gold">play.</span>
            </>
          }
          proof="Looking for analyst, marketing and operations roles in Manchester or remote. Native German speaker, available immediately."
          ways={
            <>
              <Link href="/cv" className="act">
                View CV
              </Link>
              <Link href="/work" className="act play">
                See my work
              </Link>
            </>
          }
          band={
            <nav className="band" aria-label="Kinds of work">
              {range.map(({ kind, name, shape }) => (
                <a key={kind} href={"#" + kind} data-kind={kind}>
                  <Image src={publicPath(`/objects/${shape}-450.avif`)} alt="" width={450} height={450} />
                  {name}
                </a>
              ))}
            </nav>
          }
        />

        <Range kinds={range.map(({ kind, name }) => ({ kind, name }))} />

        <TowerGame />

        <Hall />

        <ControlRoom />

        <section className="me" data-kind="shifts" id="jobs" aria-labelledby="me-title">
          <picture>
            <source type="image/avif" srcSet={publicPath("/photos/orange-sofa.avif")} />
            <img
              src={publicPath("/photos/orange-sofa.webp")}
              alt="Daniel Christopher sitting on an orange sofa in a walnut panelled room, looking at the camera"
              width={1024}
              height={1536}
              loading="lazy"
            />
          </picture>
          <div>
            <p className="which">
              <strong>Shift work</strong> Security, hospitality, food
            </p>
            <h2 id="me-title">I write the report, so the next shift knows what happened.</h2>
            <ul>
              <li>
                <Link href="/profile#experience">Security Officer</Link>
                <span>Constant Security Services, since October 2025</span>
                <p>I am SIA licensed and often work alone. I control access, watch the CCTV and help people.</p>
                <Said who="Security manager">I’ve never once had to chase Daniel to check something’s been done… Solid, polite, and genuinely switched on.</Said>
              </li>
              <li>
                <Link href="/profile#experience">Hospitality Host</Link>
                <span>Manchester United, 2023 to 2024</span>
                <p>I looked after guests in the matchday suites at Old Trafford.</p>
              </li>
              <li>
                <Link href="/profile#experience">Food Production Operative</Link>
                <span>Greggs, 2023 to 2024</span>
                <p>I picked and packed bread on shifts.</p>
              </li>
            </ul>
            <p>
              I grew up speaking German and moved to Manchester in Year 8. The
              campaign, website, app and German launch above were all made
              outside my degrees.
            </p>
            <p className="note">
              MSc Business Analytics, Merit. BA (Hons) Digital Marketing, 2:1.
            </p>
            <Link href="/profile" className="read">
              More about me
            </Link>
          </div>
        </section>
      </main>
      <Rail kinds={range.map(({ kind, name }) => ({ kind, name }))} />
      <PageFooter />
    </>
  );
}
