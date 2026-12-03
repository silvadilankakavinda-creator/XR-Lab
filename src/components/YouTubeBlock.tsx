import { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';

export default function YouTubeBlock({ id, title, caption }: { id: string; title: string; caption: string }) {
  const [playing, setPlaying] = useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;

  return <figure className="lesson-youtube">
    <div className="lesson-youtube-head"><span>WATCH & REFLECT</span><h3>{title}</h3></div>
    <div className="lesson-youtube-frame">
      {playing
        ? <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`}
            title={title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        : <button type="button" className="lesson-youtube-play" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
            <span className="lesson-youtube-play-icon"><Play size={32} fill="currentColor" /></span>
            <strong>Play video</strong>
            <small>Video loads when you press play</small>
          </button>}
    </div>
    <figcaption><p>{caption}</p><a href={watchUrl} target="_blank" rel="noopener noreferrer">Watch on YouTube <ExternalLink size={16} /></a></figcaption>
  </figure>;
}
