'use client'

import { useState, useTransition, useOptimistic } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { createBooking, cancelBooking } from '@/actions/bookings'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'

type ScheduleWithDetails = {
  id: string
  day_of_week: number
  start_time: string
  end_time: string
  max_capacity: number
  instructor_name: string
  classes: {
    name: string
    color_code: string
    description: string
  }
}

type Booking = {
  schedule_id: string
  profile_id: string
}

export default function ClientCalendarUI({
  initialSchedules,
  initialBookings,
  userId,
  currentDate
}: {
  initialSchedules: ScheduleWithDetails[]
  initialBookings: Booking[]
  userId: string
  currentDate: string
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const dateObj = parseISO(currentDate)
  
  // Optimistic bookings array
  const [optimisticBookings, setOptimisticBookings] = useOptimistic<Booking[], { action: 'book' | 'cancel', scheduleId: string }>(
    initialBookings,
    (state, { action, scheduleId }) => {
      if (action === 'book') {
        return [...state, { schedule_id: scheduleId, profile_id: userId }]
      } else {
        return state.filter(b => !(b.schedule_id === scheduleId && b.profile_id === userId))
      }
    }
  )

  const handleBooking = async (scheduleId: string, isBooked: boolean) => {
    if (isBooked) {
      startTransition(() => {
        setOptimisticBookings({ action: 'cancel', scheduleId })
      })
      const res = await cancelBooking(scheduleId, currentDate)
      if (res.error) toast.error(res.error)
      else toast.success('Booking cancelled.')
    } else {
      startTransition(() => {
        setOptimisticBookings({ action: 'book', scheduleId })
      })
      const res = await createBooking(scheduleId, currentDate)
      if (res.error) toast.error(res.error)
      else toast.success('Class booked successfully!')
    }
  }

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      // Create local date string YYYY-MM-DD
      const offset = date.getTimezoneOffset()
      const d = new Date(date.getTime() - (offset*60*1000))
      router.push(`?date=${d.toISOString().split('T')[0]}`)
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-8 h-full">
      {/* Left Column: Calendar & Overview */}
      <div className="lg:col-span-4 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-sidebar-foreground">Calendar</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Select a date to view available classes.
          </p>
        </div>
        
        <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-zinc-950 rounded-3xl">
          <CardContent className="p-4 flex justify-center">
            <Calendar
              mode="single"
              selected={dateObj}
              onSelect={handleDateSelect}
              className="rounded-md"
            />
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Today's Tasks / Classes */}
      <div className="lg:col-span-8 space-y-6">
        <div className="flex items-center justify-between mt-2 mb-8">
          <h2 className="text-xl font-bold tracking-tight bg-white dark:bg-zinc-900 px-6 py-2 rounded-full inline-block shadow-sm">
            Classes for {format(dateObj, 'MMMM do, yyyy')}
          </h2>
          <span className="text-sm font-medium text-sidebar-primary bg-sidebar-primary/10 px-3 py-1 rounded-full">
            {initialSchedules.length} Available
          </span>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {initialSchedules.map((schedule) => {
            const classBookings = optimisticBookings.filter(b => b.schedule_id === schedule.id)
            const currentCount = classBookings.length
            const isUserBooked = classBookings.some(b => b.profile_id === userId)
            const isFull = currentCount >= schedule.max_capacity

            return (
              <Card 
                key={schedule.id} 
                className={`relative overflow-hidden rounded-3xl border transition-all duration-200 hover:shadow-md ${isUserBooked ? 'border-sidebar-primary bg-sidebar-primary/5' : 'border-zinc-200 dark:border-zinc-800'}`}
              >
                {/* Accent Color Strip */}
                <div 
                  className="absolute left-0 top-0 bottom-0 w-2"
                  style={{ backgroundColor: schedule.classes.color_code || '#27272a' }}
                />
                
                <CardHeader className="pb-2 pt-5 pl-7 pr-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{schedule.classes.name}</CardTitle>
                      <CardDescription className="mt-1 font-medium text-sidebar-foreground/70">
                        {schedule.start_time.substring(0,5)} - {schedule.end_time.substring(0,5)}
                      </CardDescription>
                    </div>
                    {isUserBooked && (
                      <CheckCircle2 className="h-6 w-6 text-sidebar-primary" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pl-7 pr-6 pb-4">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4 h-10 line-clamp-2">
                    {schedule.classes.description || "Instructor: " + schedule.instructor_name}
                  </p>
                  <div className="flex items-center justify-between text-sm bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl">
                    <span className="font-medium text-sidebar-foreground/80">Spots</span>
                    <span className={isFull && !isUserBooked ? "text-red-600 font-bold" : "text-sidebar-foreground font-semibold"}>
                      {currentCount} / {schedule.max_capacity}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="pl-7 pr-6 pb-5">
                  <form className="w-full" action={() => handleBooking(schedule.id, isUserBooked)}>
                    <Button 
                      type="submit"
                      variant={isUserBooked ? "outline" : (isFull ? "secondary" : "default")}
                      className={`w-full rounded-xl py-6 font-bold ${!isUserBooked && !isFull ? 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90' : ''}`}
                      disabled={(!isUserBooked && isFull) || isPending}
                    >
                      {isUserBooked ? "Cancel Booking" : (isFull ? "Class Full" : "Book Class")}
                    </Button>
                  </form>
                </CardFooter>
              </Card>
            )
          })}
          
          {initialSchedules.length === 0 && (
            <div className="col-span-full py-16 text-center text-zinc-400 border-2 rounded-3xl border-dashed bg-zinc-50 dark:bg-zinc-900/50">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No classes today</p>
              <p className="text-sm mt-1">Try selecting another date on the calendar.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
