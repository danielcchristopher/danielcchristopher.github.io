import { CreatorCompare } from "@/components/campaign-details";
import { NativeLink } from "@/components/native-link";
import Image from "next/image";
import { publicPath } from "@/lib/paths";
import { EvidenceFrame } from "@/components/evidence-frame";
import { SpiegelruhArtwork } from "@/components/spiegelruh-artwork";
import { CaseOpening, NextCase } from "@/components/case-opening";
import { PageFooter } from "@/components/page-footer";
import { SiteHeader } from "@/components/site-header";
import { pageMetadata } from "@/lib/page-metadata";

const creators = [
  {
    slug: "mara",
    name: "Mara am Spiegel",
    platform: "Instagram Reels · Schminkroutinen vor der Arbeit",
    reason: "Zeigt ihre Routine oft am selben Schminkplatz. So lassen sich die drei Lichtstufen in einer Einstellung zeigen, ohne dass der Schnitt den Unterschied erzeugt.",
    sessions: 640,
    orders: 28,
  },
  {
    slug: "jule",
    name: "Jule räumt um",
    platform: "Instagram Reels · Kleine Wohnungen, wenig Stellfläche",
    reason: "Kann zeigen, wie der Spiegel auf eine schmale Ablage passt. Ihre Videos erreichen auch Menschen, die gerade keinen Schminkspiegel suchen.",
    sessions: 820,
    orders: 17,
  },
  {
    slug: "tessa",
    name: "Tessa packt leicht",
    platform: "TikTok · Packlisten für Kurztrips",
    reason: "Packt im Video nur das ein, was sie auf Kurztrips wirklich braucht. Mit ihr ließe sich testen, ob ein klappbarer Spiegel auch fürs Reisen interessant ist.",
    sessions: 750,
    orders: 6,
  },
];

const currency = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const percent = new Intl.NumberFormat("de-DE", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const samplePrice = 79;

const script = [
  ["0 bis 4 s", "Kamera bleibt am Schminkplatz. Das Deckenlicht ist an, der Spiegel noch aus.", "„Morgens ist es hier ziemlich dunkel.“", "Mein Schminkplatz um sieben"],
  ["4 bis 12 s", "Nahaufnahme der Taste. Nacheinander durch alle drei Lichtstufen schalten. Die Belichtung bleibt unverändert.", "„Mit einem Tipp schalte ich das Licht an. Mit dem nächsten wird’s heller.“", "Drei Lichtstufen"],
  ["12 bis 19 s", "Spiegel kippen, Wimperntusche auftragen und den Spiegel danach zuklappen.", "„Ich kippe ihn ein Stück zu mir. Nach dem Schminken klappe ich ihn zu.“", "Aufklappen. Einstellen. Zuklappen."],
  ["19 bis 25 s", "Zurück zur Totalen. Produktname und den Hinweis zum Link im Profil einblenden.", "„Wenn du dir den Spiegel genauer ansehen willst, tippe auf den Link in meinem Profil.“", "Spiegelruh ansehen · Link im Profil"],
] as const;

export const metadata = pageMetadata(
  "Spiegelruh | German creator launch",
  "Independent German market launch concept with original German campaign copy, three fictional creator profiles and a clearly labelled synthetic attribution report.",
  "/spiegelruh/",
  { url: "/og-spiegelruh.png", alt: "Spiegelruh German creator launch by Daniel Christopher" },
);

export default function SpiegelruhPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="marketing-case">
        <CaseOpening edition="mirror"
          back={{ href: "/work/?interest=marketing#projects", label: "Marketing" }}
          category="German launch · fictional brand"
          title={<em>Spiegelruh</em>}
          brief="A German creator campaign for a compact makeup mirror, made for small or dimly lit spaces."
          artwork={<figure className="vanity"><Image src={publicPath("/covers/spiegelruh.webp")} alt="Concept mirror in a sunlit room" width={1200} height={675} priority/></figure>}
          action={{ href: "#spiegelruh-hero", label: "See the German creative" }}
          contribution="I chose three creator angles, wrote the campaign in German and built a sample report to decide who should get a second brief."
        />
        <section className="shell campaign-section" lang="de" aria-labelledby="spiegelruh-hero">
          <h2 id="spiegelruh-hero">Entwurf für die Produktseite</h2>
          <p lang="en">In English: a draft of the product page. Try the three light levels and tilt the mirror.</p>
          <EvidenceFrame caption="Aufklappen, Licht einstellen, fertig machen. Danach lässt sich der Spiegel wieder zuklappen und wegräumen." variant="creative">
            <SpiegelruhArtwork />
          </EvidenceFrame>
        </section>

        <section className="shell campaign-section" lang="de" aria-labelledby="spiegelruh-creator">
          <h2 id="spiegelruh-creator">Drei Creator für den Start</h2>
          <p lang="en">In English: three invented creators. Mara uses the mirror in a morning routine, Jule at a cramped dressing table, and Tessa packs it for a short trip.</p>
          <p>Die drei Profile sind erfunden. Mara zeigt den Spiegel in ihrer Morgenroutine, Jule an einem engen Schminkplatz und Tessa beim Packen für einen Kurztrip.</p>
          <ul className="creator-list">
            {creators.map((creator) => (
              <li key={creator.slug}>
                <h3>{creator.name}</h3>
                <p className="campaign-note">{creator.platform}</p>
                <p>{creator.reason}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="shell campaign-section" lang="de" aria-labelledby="spiegelruh-email">
          <h2 id="spiegelruh-email">Mailentwurf für Mara</h2>
          <p lang="en">In English: a friendly email offering Mara a paid Reel. Mara names a fee and decides how to tell the story. It was never sent.</p>
          <p>Beispiel für eine bezahlte Zusammenarbeit. Die Mail wurde nie verschickt.</p>
          <article className="campaign-letter">
            <dl className="campaign-email-details">
              <dt>Betreff</dt><dd>Passt Spiegelruh in deine Morgenroutine?</dd>
            </dl>
            <p>Hi Mara,</p>
            <p>
              in deinen Reels sieht man, wie du dich morgens vor der Arbeit fertig machst. Genau dafür haben wir bei Spiegelruh einen klappbaren Schminkspiegel mit drei Lichtstufen entworfen.
            </p>
            <p>
              Hättest du Lust auf ein bezahltes Reel mit Spiegelruh? Die Idee: Du zeigst den Spiegel an deinem üblichen Platz und schaltest einmal durch die drei Stufen. Wie du die Szene erzählst, entscheidest du.
            </p>
            <p>
              Wenn das zu dir passt, schick mir gern dein Honorar für das Reel. Der Kampagnenlink soll sieben Tage lang in deinem Profil stehen. Den Entwurf gehen wir vorher gemeinsam durch.
            </p>
            <p>Liebe Grüße<br />Daniel von Spiegelruh</p>
          </article>
        </section>

        <section className="shell campaign-section" lang="de" aria-labelledby="spiegelruh-brief">
          <h2 id="spiegelruh-brief">Briefing für das Reel</h2>
          <p lang="en">In English: the goal, format, content, approval steps and advertising label for the Reel.</p>
          <dl className="campaign-plan">
            <dt>Ziel</dt>
            <dd>Zeig gleich zu Beginn, wie der Spiegel an einem kleinen oder schlecht beleuchteten Schminkplatz eingesetzt werden kann. Der Link im Profil führt zur Produktseite.</dd>
            <dt>Format</dt>
            <dd>Ein Reel im Hochformat, 20 bis 30 Sekunden, mit deutschen Untertiteln. Lass den Kampagnenlink ab Veröffentlichung sieben Tage lang in deinem Profil stehen. Rechte für eine mögliche weitere Nutzung vorab separat vereinbaren.</dd>
            <dt>Inhalt</dt>
            <dd>Am eigenen Schminkplatz zeigen, wie sich das Licht umschalten und der Spiegel zuklappen lässt. Bei allen drei Stufen dieselbe Kamerabelichtung verwenden. Keine Wirkungsversprechen, Hautvergleiche oder retuschierten Ergebnisse.</dd>
            <dt>Freigabe</dt>
            <dd>Erst Ablauf und Aussagen abstimmen, dann Rohschnitt, Untertitel, Caption, Musikrechte und Link im letzten Entwurf prüfen. Veröffentlichung erst nach schriftlicher Freigabe und eigenem Check durch den Creator.</dd>
            <dt>Kennzeichnung</dt>
            <dd>
              „Werbung“ während des gesamten Reels gut lesbar einblenden und die Caption damit beginnen. Vorab die Platzierung im Hochformat und das Werkzeug für bezahlte Partnerschaften prüfen.
              {" "}<a href="https://www.die-medienanstalten.de/service/merkblaetter-und-leitfaeden/leitfaden-werbekennzeichnung-bei-online-medien/">Leitfaden der Medienanstalten</a>
            </dd>
          </dl>
        </section>

        <section className="shell campaign-section" lang="de" aria-labelledby="spiegelruh-script">
          <h2 id="spiegelruh-script">Drehbuch für Mara, 25 Sekunden</h2>
          <p lang="en">In English: a shot by shot script with the spoken lines and on screen text. The word for “advertisement” stays visible throughout.</p>
          <p>„Werbung“ steht ab dem ersten Bild durchgehend gut lesbar im Video.</p>
          <ol className="script-timeline">
            {script.map(([time, visual, speech, overlay]) => (
              <li key={time}>
                <strong>{time}</strong>
                <dl>
                  <div><dt>Einstellung</dt><dd>{visual}</dd></div>
                  <div><dt>Gesprochen</dt><dd>{speech}</dd></div>
                  <div><dt>Texteinblendung</dt><dd>{overlay}</dd></div>
                </dl>
              </li>
            ))}
          </ol>
        </section>

        <section className="shell campaign-section" aria-label="Campaign decision">
<h2>Who gets a second brief?</h2>
<p>In this fictional launch, Jule attracted more visits, but Mara’s visitors bought more often. I’d brief Mara again and compare the two videos with the same audience, placement and budget. These synthetic results can’t tell us how many purchases the campaign caused.</p>
<CreatorCompare data={creators.map(({name, sessions, orders})=>({name, sessions, orders}))} />
<NativeLink href="#spiegelruh-report" className="portfolio-text-link">See the German report</NativeLink>
</section>
<section className="shell campaign-section" lang="de" aria-labelledby="spiegelruh-report">
          <p className="portfolio-eyebrow">Synthetische Daten · Beispielreport</p>
          <h2 id="spiegelruh-report">Wer bekommt ein zweites Briefing?</h2>
          <p lang="en">In English: visits, purchases, purchase rate and revenue for each creator, then how I would measure it and what I would test next. All the numbers are invented.</p>
          <table className="campaign-report">
            <caption>Beispiel für die ersten sieben Tage nach Veröffentlichung</caption>
            <thead>
              <tr>
                <th scope="col">Creator</th>
                <th scope="col">Besuche</th>
                <th scope="col">Käufe</th>
                <th scope="col">Kaufrate</th>
                <th scope="col">Umsatz</th>
              </tr>
            </thead>
            <tbody>
              {creators.map((creator) => (
                <tr key={creator.slug}>
                  <th scope="row">{creator.name.split(" ")[0]}</th>
                  <td>{creator.sessions}</td>
                  <td>{creator.orders}</td>
                  <td>{percent.format(creator.orders / creator.sessions)}</td>
                  <td>{currency.format(samplePrice * creator.orders)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="campaign-plan">
            <dt>Messung</dt>
            <dd>Besuche sind Sitzungen über den jeweiligen Link im Profil. Per UTM erfasse ich Plattform, Kampagne und Profil. Die Kaufrate gibt an, welcher Anteil dieser Sitzungen zu einem Kauf geführt hat. Im Beispiel finden alle zugeordneten Käufe in der jeweiligen Klicksitzung statt. Jede dieser Sitzungen enthält eine Bestellung über {currency.format(samplePrice)}. Umsatz ist der zugeordnete Bruttowarenwert ohne Versand, vor Retouren.</dd>
            <dt>Zuordnung</dt>
            <dd>Je Bestellung zählt der letzte Klick auf einen markierten Profillink innerhalb von sieben Tagen. Jede Bestellnummer zählt nur einmal. Aufrufe ohne Klick, fehlende Einwilligung, geteilte Links und Gerätewechsel können die Zuordnung verzerren. Wie viele Käufe die Kampagne zusätzlich ausgelöst hat, müsste ein separater Test zeigen.</dd>
            <dt>Entscheidung</dt>
            <dd>Mara für die nächste Runde auswählen. Über Maras Link war der Anteil der Besuche mit Kauf am höchsten. Jule bleibt für einen Vergleich auf Instagram im Rennen. Tessas Profil vorerst pausieren: Es bringt im Beispiel viele Besuche, aber wenige Käufe. TikTok, die reiseinteressierte Zielgruppe und der andere Einstieg können den Unterschied mit erklären.</dd>
            <dt>Vergleich im nächsten Test</dt>
            <dd>Für Mara und Jule dieselbe Plattform, Platzierung, Zielgruppe, Laufzeit und dasselbe Budget wählen. Den Link, die Produktseite, den Preis und den Aufruf unverändert lassen. Dann lässt sich die Wirkung der beiden Videos besser vergleichen. Soll nur der Aufruf getestet werden, dafür zwei Fassungen desselben Reels verwenden.</dd>
          </dl>
        </section>
        <details className="shell credits"><summary>Image credits</summary><p>The mirror image is generated artwork for this fictional launch.</p></details>
        <NextCase href="/cotton-and-crumb" />
      </main>
      <PageFooter />
    </>
  );
}
