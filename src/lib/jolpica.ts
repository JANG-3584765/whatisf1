// Jolpica(F1 데이터 API) 호출을 한 곳에서 처리한다.
//
// 왜 필요한가:
// - Jolpica 앞단(Cloudflare)은 짧은 시간에 요청이 몰리면 403/429로 거부한다.
//   실제로 동시에 4개 이상 보내면 4번째부터 403이 오고, 이어서 IP가 잠시 차단되는 것을 확인했다.
// - 순위·결과 페이지는 한 번 렌더링할 때 여러 요청을 동시에 보내서 이 제한에 걸리기 쉽다.
//
// 그래서 여기서
// 1) 동시에 나가는 요청 수를 제한하고 (MAX_CONCURRENT)
// 2) 403/429/5xx가 오면 잠시 기다렸다 다시 시도하고
// 3) 그래도 실패하면 상태 코드를 로그로 남긴다 (Vercel 로그에서 원인 확인용)
//
// 참고: Jolpica는 limit을 최대 100까지만 받는다. 더 크게 줘도 응답의 MRData.limit이 "100"으로 잘려서 온다.

const BASE_URL = 'https://api.jolpi.ca/ergast/f1'
const MAX_CONCURRENT = 2
const RETRY_DELAYS_MS = [1500, 3000]
const RETRY_STATUSES = new Set([403, 429, 500, 502, 503, 504])

// 간단한 세마포어: 동시에 MAX_CONCURRENT개까지만 실행하고 나머지는 대기열에서 기다린다.
let active = 0
const waiting: (() => void)[] = []

async function acquire() {
  if (active >= MAX_CONCURRENT) {
    await new Promise<void>(resolve => waiting.push(resolve))
  }
  active++
}

function release() {
  active--
  waiting.shift()?.()
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Jolpica API를 호출한다. 응답(Response)을 그대로 돌려주므로 호출하는 쪽은 기존처럼 `res.ok`를 확인하면 된다.
 * @param path   `/ergast/f1/` 뒤의 경로. 예: `2026/driverStandings.json?limit=100`
 * @param revalidate Next.js 데이터 캐시 유지 시간(초)
 */
export async function jolpicaFetch(path: string, revalidate: number): Promise<Response> {
  await acquire()
  try {
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(`${BASE_URL}/${path}`, {
        next: { revalidate },
        signal: AbortSignal.timeout(10000),
      })
      if (res.ok || !RETRY_STATUSES.has(res.status) || attempt >= RETRY_DELAYS_MS.length) {
        if (!res.ok) console.warn(`[jolpica] ${res.status} ${path} (시도 ${attempt + 1}회)`)
        return res
      }
      await sleep(RETRY_DELAYS_MS[attempt])
    }
  } finally {
    release()
  }
}
