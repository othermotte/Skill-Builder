import explainerVideo from '../assets/leadership-skill-builder.mp4';
import explainerPoster from '../assets/leadership-skill-builder-poster.jpg';

export function LeadershipExplainer() {
  return (
    <figure className="mt-8 max-w-3xl">
      <figcaption id="explainer-caption" className="mb-3 text-sm font-semibold text-gray-700">
        Leadership Skill Builder in 48 seconds
      </figcaption>
      <video
        aria-labelledby="explainer-caption"
        className="aspect-video w-full rounded-2xl bg-gray-900"
        controls
        playsInline
        preload="none"
        poster={explainerPoster}
        src={explainerVideo}
      />
    </figure>
  );
}
