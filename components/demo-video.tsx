import { publicPath } from "@/lib/paths";

export function RouteDemoVideo() {
  return (
    <figure className="cover-video">
      <video
        src={publicPath("/media/route-and-margin-demo.mp4")}
        poster={publicPath("/media/route-and-margin-poster.webp")}
        controls
        muted
        playsInline
        preload="none"
        aria-label="Route and Margin demo recording"
        aria-describedby="route-recording-description"
      />
      <figcaption>
        <strong>Demo recording</strong>
        <span id="route-recording-description">
          Compare four dispatch plans, replay a route and inspect stops and costs. The evidence on this page is also available in text.
        </span>
      </figcaption>
    </figure>
  );
}
