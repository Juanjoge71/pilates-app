'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getClasses() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('classes')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) {
    console.error(error)
    return []
  }
  return data
}

export async function addClass(formData: FormData) {
  const supabase = await createClient()
  
  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const color_code = formData.get('color_code') as string

  const { error } = await supabase.from('classes').insert({
    name,
    description,
    color_code
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/admin/classes')
  return { success: true }
}
