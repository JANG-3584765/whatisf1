import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('.env.local에 SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY가 없습니다.')
}

// Supabase가 느리거나 죽었을 때 페이지·API가 무한정 기다리지 않도록 모든 요청에 시간 제한을 건다.
const REQUEST_TIMEOUT_MS = 5000

export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  {
    auth: {
      // 서버 전용 클라이언트라 브라우저 세션이 없음 — 토큰 자동갱신/세션 저장 기능이 불필요해서 끔
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      // supabase-js가 내부에서 쓰는 fetch를 감싸서 타임아웃을 붙인다.
      // 호출하는 쪽이 이미 signal을 넘겼다면(.abortSignal()) 둘 중 먼저 끝나는 쪽으로 취소된다.
      // AbortSignal.any / timeout: https://developer.mozilla.org/docs/Web/API/AbortSignal/any_static
      fetch: (input, init) => {
        const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
        const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout
        return fetch(input, { ...init, signal })
      },
    },
  },
)
