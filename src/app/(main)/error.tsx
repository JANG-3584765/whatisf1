'use client'

// (main) 아래 페이지에서 렌더링 중 에러가 나면 Next.js 기본 화면 대신 이 화면을 보여준다.
// error.tsx는 반드시 클라이언트 컴포넌트여야 한다.
// unstable_retry: 데이터를 다시 가져와서 다시 렌더링 (Next.js 16.2+, reset보다 권장됨)
// https://nextjs.org/docs/app/api-reference/file-conventions/error
import { useEffect } from 'react'
import Link from 'next/link'

export default function MainError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="px-4 py-16">
      <div className="max-w-[480px] mx-auto bg-[var(--card)] rounded-xl shadow-sm px-6 py-8 text-center flex flex-col gap-4">
        <h1 className="text-lg font-bold text-[var(--text)]">페이지를 불러오지 못했습니다</h1>
        <p className="text-sm text-[var(--muted)]">
          잠시 후 다시 시도해 주세요. 문제가 계속되면 피드백으로 알려 주세요.
        </p>
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white"
          >
            다시 시도
          </button>
          <Link
            href="/"
            className="rounded-md border border-[var(--border)] px-4 py-2 text-sm font-bold text-[var(--text)]"
          >
            홈으로
          </Link>
        </div>
      </div>
    </main>
  )
}
