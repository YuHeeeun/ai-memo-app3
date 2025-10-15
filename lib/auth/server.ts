// lib/auth/server.ts
// 서버사이드 인증 관련 유틸리티
// Supabase 서버 클라이언트를 사용한 사용자 인증 처리
// 관련 파일: lib/supabase/server.ts, lib/notes/actions.ts

import { createClient } from '@/lib/supabase/server'

export async function getServerUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }
  
  return user
}

export async function requireAuth() {
  const user = await getServerUser()
  if (!user) {
    throw new Error('인증이 필요합니다')
  }
  return user
}
