import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { isAdminEmail } from '@/lib/admin'

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { articleUrl, isPublished } = await req.json() as { articleUrl?: string; isPublished?: unknown }

  if (!articleUrl) {
    return NextResponse.json({ error: 'articleUrl 필요' }, { status: 400 })
  }
  // 값이 빠지면 is_published에 null이 저장되므로 boolean만 허용
  if (typeof isPublished !== 'boolean') {
    return NextResponse.json({ error: 'isPublished는 true/false여야 합니다' }, { status: 400 })
  }

  const { error } = await supabaseAdmin
    .from('news_translations')
    .update({ is_published: isPublished })
    .eq('article_url', articleUrl)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  revalidatePath('/news')
  revalidatePath('/news/[slug]', 'page')

  return NextResponse.json({ ok: true })
}
