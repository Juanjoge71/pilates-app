import ClientCalendarUI from '@/components/client/ClientCalendarUI'
import { getClientSchedules } from '@/actions/bookings'

export default async function ClientCalendarPage({
  searchParams
}: {
  searchParams: { date?: string }
}) {
  // Use today's date if not provided in search params
  const today = new Date().toISOString().split('T')[0]
  const currentDate = searchParams.date || today
  
  const result = await getClientSchedules(currentDate)
  
  // If error or not authenticated, maybe handle gracefully. 
  // Middleware should've caught unauthenticated users.
  if (result.error || !result.schedules || !result.userId) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-zinc-500">Error loading schedule: {result.error}</p>
      </div>
    )
  }

  return (
    <ClientCalendarUI 
      initialSchedules={result.schedules as any} 
      initialBookings={result.bookings as any}
      userId={result.userId}
      currentDate={currentDate}
    />
  )
}
