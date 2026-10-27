import { fetchF1News } from '@/lib/newsApi'
import NewsClient from './NewsClient'

// 서버에서 auth()(쿠키)를 읽으면 페이지 전체가 매 요청 렌더링으로 바뀌어 revalidate가 무시된다.
// 그래서 관리자 여부는 NewsClient에서 useSession으로 판단하고, 이 페이지는 5분 ISR로 캐시한다.
export const revalidate = 300

export default async function NewsPage() {
  const news = await fetchF1News()
  return (
    <main className="px-4 py-6">
      <NewsClient news={news} />
    </main>
  )
}
