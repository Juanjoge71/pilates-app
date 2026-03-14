'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getMembers() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, membership_status, created_at')
    .eq('role', 'client')
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error(error)
    return []
  }
  return data
}

export async function addMember(formData: FormData) {
  // Use generic @supabase/supabase-js to avoid setting session cookies automatically
  // and logging out the current admin.
  const { createClient: createSupabaseClient } = await import('@supabase/supabase-js')
  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  
  const fullName = formData.get('fullName') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const password = formData.get('password') as string

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      }
    }
  })

  if (error) {
    return { error: error.message }
  }
  
  // If the user was created, update phone number in the newly created profile
  if (data.user && phone) {
    // using the secure server client for updating the profile as admin
    const secureSupabase = await createClient()
    await secureSupabase.from('profiles').update({ phone }).eq('id', data.user.id)
  }

  revalidatePath('/admin/members')
  return { success: true }
}
