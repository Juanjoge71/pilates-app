'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getSchedules() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('schedules')
    .select('*, classes (name, color_code)')
    .order('day_of_week')
    .order('start_time')
    
  if (error) {
    console.error(error)
    return []
  }
  return data
}

export async function addSchedule(formData: FormData) {
  const supabase = await createClient()
  
  const class_id = formData.get('class_id') as string
  const day_of_week = parseInt(formData.get('day_of_week') as string, 10)
  const start_time = formData.get('start_time') as string
  const end_time = formData.get('end_time') as string
  const max_capacity = parseInt(formData.get('max_capacity') as string, 10)
  const instructor_name = formData.get('instructor_name') as string

  const { error } = await supabase.from('schedules').insert({
    class_id,
    day_of_week,
    start_time,
    end_time,
    max_capacity,
    instructor_name
  })

  if (error) return { error: error.message }

  revalidatePath('/admin/schedules')
  return { success: true }
}

export async function getScheduleBookings(scheduleId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      id,
      booking_date,
      profiles ( full_name, email, phone )
    `)
    .eq('schedule_id', scheduleId)
    .order('booking_date', { ascending: false })

  if (error) {
    console.error(error)
    return []
  }
  return data
}
