'use client'

import { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { ViewBookingsDialog } from './view-bookings-dialog'

export type ScheduleRecord = {
  id: string
  day_of_week: number
  start_time: string
  end_time: string
  max_capacity: number
  instructor_name: string
  classes: {
    name: string
    color_code: string
  }
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const columns: ColumnDef<ScheduleRecord>[] = [
  {
    accessorKey: 'day_of_week',
    header: 'Day',
    cell: ({ row }) => {
      return <span className="font-semibold">{DAYS[row.getValue('day_of_week') as number]}</span>
    }
  },
  {
    accessorKey: 'time',
    header: 'Time',
    cell: ({ row }) => {
      const schedule = row.original
      return <span>{schedule.start_time.substring(0,5)} - {schedule.end_time.substring(0,5)}</span>
    }
  },
  {
    accessorKey: 'classes.name',
    header: 'Class type',
    cell: ({ row }) => {
      const c = row.original.classes
      return (
        <Badge style={{ backgroundColor: c.color_code || '#666', color: '#fff' }}>
          {c.name}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'instructor_name',
    header: 'Instructor',
  },
  {
    id: 'actions',
    header: 'Registrations',
    cell: ({ row }) => {
      return <ViewBookingsDialog schedule={row.original} />
    }
  }
]
