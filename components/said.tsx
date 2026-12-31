/** What somebody who worked with Daniel said, in words and with a name that they approved. */
export function Said({ children, who, wide }: { children: string; who: string; /** A stretch of the page of its own. */ wide?: boolean }) {
  return (
    <figure className={wide ? "said wide" : "said"}>
      <blockquote>
        <p>“{children}”</p>
      </blockquote>
      <figcaption>{who}</figcaption>
    </figure>
  );
}
