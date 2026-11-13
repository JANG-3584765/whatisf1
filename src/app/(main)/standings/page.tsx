import { fetchEnrichedStandings } from '@/lib/f1StandingsApi'
import StandingsClient from './StandingsClient'

export const revalidate = 3600

const CURRENT_YEAR = new Date().getFullYear()
const SEASONS = Array.from({ length: CURRENT_YEAR - 1950 + 1 }, (_, i) => CURRENT_YEAR - i)

export default async function StandingsPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>
}) {
  const params = await searchParams
  const requested = SEASONS.includes(Number(params.season)) ? Number(params.season) : null
  let selectedSeason = requested ?? CURRENT_YEAR
  let { drivers, constructors } = await fetchEnrichedStandings(selectedSeason)

  // 시즌을 직접 고르지 않았는데 올해 순위가 비어 있으면(예: 1월~개막 전) 작년 시즌을 기본으로 보여준다.
  // 직접 고른 시즌(?season=)은 비어 있어도 그대로 둔다.
  if (requested === null && !drivers) {
    const previous = await fetchEnrichedStandings(CURRENT_YEAR - 1)
    if (previous.drivers) {
      selectedSeason = CURRENT_YEAR - 1
      ;({ drivers, constructors } = previous)
    }
  }

  return (
    <main className="min-h-screen bg-[var(--bg-2)] px-4 py-10">
      <div className="mx-auto flex max-w-[980px] flex-col gap-4">
        <h1 className="text-xl font-black text-[var(--text)]">드라이버 / 컨스트럭터 순위</h1>

        <StandingsClient
          seasons={SEASONS}
          selectedSeason={selectedSeason}
          drivers={drivers}
          constructors={constructors}
        />
      </div>
    </main>
  )
}
