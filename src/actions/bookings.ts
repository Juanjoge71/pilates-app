'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getClientSchedules(dateStr: string) {
  const supabase = await createClient()

  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) return { error: 'Not authenticated' }

  // We should return classes available for the date string, joining with how many bookings it has
  // Since we use gen_random_uuid in postgres, doing manual counts or Drizzle queries is better
  // Get the numeric day of the week (0 = Sunday, 6 = Saturday)
  const d = new Date(dateStr)
  // Ensure it parses the date specifically without timezone shifting issues if possible, but JS Date might shift it.
  // Using UTC or matching the timezone. 
  // For simplicity:
  const dayOfWeek = d.getUTCDay()

  const { data: schedules, error: schedErr } = await supabase
    .from('schedules')
    .select(`
      id,
      day_of_week,
      start_time,
      end_time,
      max_capacity,
      instructor_name,
      classes ( name, color_code, description )
    `)
    .eq('day_of_week', dayOfWeek)
  
  if (schedErr) return { error: schedErr.message }

  // Also query user bookings for this date and total bookings
  const { data: bookings } = await supabase
    .from('bookings')
    .select('schedule_id, profile_id')
    .eq('booking_date', dateStr)

  return {
    schedules, 
    bookings,
    userId: user.id
  }
}

export async function createBooking(scheduleId: string, bookingDate: string) {
  const supabase = await createClient()
  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) return { error: 'Not authenticated' }

  // Validations
  // 1. Is membership active?
  const { data: profile } = await supabase.from('profiles').select('membership_status').eq('id', user.id).single()
  if (!profile?.membership_status) {
    return { error: 'You need an active membership to book classes.' }
  }

  // 2. Is there capacity?
  const { data: schedule } = await supabase.from('schedules').select('max_capacity').eq('id', scheduleId).single()
  if (!schedule) return { error: 'Schedule not found' }

  const { count } = await supabase
    .from('bookings')
    .select('*', { count: 'exact', head: true })
    .eq('schedule_id', scheduleId)
    .eq('booking_date', bookingDate)
  
  if (count !== null && count >= schedule.max_capacity) {
    return { error: 'Class is full' }
  }

  // 3. Create booking
  const { error } = await supabase.from('bookings').insert({
    profile_id: user.id,
    schedule_id: scheduleId,
    booking_date: bookingDate,
    status: 'confirmed'
  })

  if (error) {
    if (error.code === '23505') {
      return { error: 'You are already booked for this class.' }
    }
    return { error: error.message }
  }

  revalidatePath('/client/calendar')
  return { success: true }
}

export async function cancelBooking(scheduleId: string, bookingDate: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('bookings')
    .delete()
    .match({ profile_id: user.id, schedule_id: scheduleId, booking_date: bookingDate })

  if (error) return { error: error.message }

  revalidatePath('/client/calendar')
  return { success: true }
}
