import type { FetchedVideo } from '@/lib/youtubeApi'
import PreviewSectionHeader from './PreviewSectionHeader'

interface Props {
  videos: FetchedVideo[]
}

export default function HighlightsPreviewSection({ videos }: Props) {
  if (videos.length === 0) return null

  return (
    <section className="flex flex-col gap-4">
      <PreviewSectionHeader title="최신 하이라이트" moreHref="/highlights" />

      <div className="flex flex-col sm:grid sm:grid-cols-3 gap-3">
        {videos.map(video => (
          <a
            key={video.id}
            href={video.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[var(--card)] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-row sm:flex-col"
          >
            {video.thumbnailUrl ? (
              // loading="lazy": NewsPreviewSection과 같은 이유 (홈 미리 불러오기 때 preload 경고 방지)
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={video.thumbnailUrl}
                alt=""
                loading="lazy"
                className="w-[72px] h-[72px] sm:w-full sm:h-auto sm:aspect-video object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-[72px] h-[72px] sm:w-full sm:aspect-video flex items-center justify-center flex-shrink-0 bg-[var(--border)]">
                <span className="text-[var(--muted)] text-[10px] font-bold">F1</span>
              </div>
            )}

            <div className="px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col gap-1 sm:gap-1.5 flex-1 justify-center sm:justify-start">
              <span className="text-[10px] font-bold text-[var(--accent)]">{video.channelTitle}</span>
              <p className="text-sm font-semibold text-[var(--text)] leading-snug line-clamp-1 sm:line-clamp-2">
                {video.title}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
