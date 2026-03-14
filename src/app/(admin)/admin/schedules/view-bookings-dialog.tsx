'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Eye, Users } from 'lucide-react'
import { getScheduleBookings } from '@/actions/schedules'

export function ViewBookingsDialog({ schedule }: { schedule: any }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [bookings, setBookings] = useState<any[]>([])

  async function loadBookings() {
    setLoading(true)
    const data = await getScheduleBookings(schedule.id)
    setBookings(data || [])
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val)
      if (val) loadBookings()
    }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="rounded-full">
          <Eye className="mr-2 h-4 w-4" />
          View
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Registrations for {schedule.classes.name}</DialogTitle>
          <DialogDescription>
            Showing all bookings for this schedule slot.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {loading ? (
            <p className="text-center text-zinc-500 py-8">Loading registrations...</p>
          ) : bookings.length === 0 ? (
            <div className="text-center text-zinc-500 py-12 border border-dashed rounded-xl">
              <Users className="mx-auto h-8 w-8 mb-2 opacity-20" />
              Nobody has registered for this class yet.
            </div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border">
                <div>
                  <p className="font-semibold text-sm">{b.profiles.full_name}</p>
                  <p className="text-xs text-zinc-500">{b.profiles.email || 'No email'}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs bg-sidebar-primary/10 text-sidebar-primary px-2 py-1 rounded-full font-medium inline-block">
                    {new Date(b.booking_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
