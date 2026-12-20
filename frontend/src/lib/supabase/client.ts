import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
const googleAuthFlag = process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH ?? ''

export const isSupabaseConfigured =
  supabaseUrl.startsWith('https://') &&
  supabaseAnonKey.length > 20

export const isGoogleAuthEnabled = googleAuthFlag.toLowerCase() === 'true'

export function createClient() {
  return createBrowserClient(
    isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
    isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key',
  )
}
