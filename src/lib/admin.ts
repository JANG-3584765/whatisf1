// 관리자 판별을 한 곳에서 처리한다.
// ADMIN_EMAIL이 비어 있으면 아무도 관리자가 아니다.
// (`email === process.env.ADMIN_EMAIL`로 직접 비교하면, 둘 다 undefined일 때 비로그인 방문자가 관리자로 판정됨)
export function isAdminEmail(email: string | null | undefined): boolean {
  const adminEmail = process.env.ADMIN_EMAIL
  return !!adminEmail && !!email && email === adminEmail
}
