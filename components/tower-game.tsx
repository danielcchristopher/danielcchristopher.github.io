import { facts } from "@/lib/tower-facts";
import { NativeLink as Link } from "./native-link";
import { Spot } from "./spot";
import { Tower } from "./tower";

/** The game of the homepage. It is the quick game behind the key for campaigns as well. */
export function TowerGame() {
  return (
    <section className="game room" id="play" aria-labelledby="play-title">
      <div>
        <p className="which">
          <strong>The tower</strong> A game made of my work
        </p>
        <h2 id="play-title">Can you keep it standing?</h2>
        <Tower />
        <p className="note tower-flat">This browser cannot draw the tower in 3D, so this is a picture of it.</p>
      </div>
      <Spot shape="tower" turn={-0.7} sizes="(max-width: 860px) 100vw, 60vw" />
      <details className="facts">
        <summary>What is in the tower?</summary>
        <p>
          My team at Birmingham City University explained{" "}
          <Link href="/bcu#mailchimp">a Mailchimp campaign idea</Link> with a
          tower of wooden blocks. This one you can play.
        </p>
        <ul>
          {facts.map(([word, text, href]) => (
            <li key={word}>
              <Link href={href}>{text}</Link>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
