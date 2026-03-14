import { columns } from './columns'
import { getSchedules } from '@/actions/schedules'
import { getClasses } from '@/app/(admin)/admin/classes/actions'
import { AddScheduleDialog } from './add-schedule-dialog'
// Reusing data-table from classes to save redundant code
import { DataTable } from '@/app/(admin)/admin/classes/data-table'

export default async function SchedulesPage() {
  const data = await getSchedules()
  // Fetch classes to pass to the additive dialog
  const classOptions = await getClasses()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-sidebar-foreground">Weekly Schedules</h1>
          <p className="text-muted-foreground mt-1">
            Manage your weekly class calendar and view who is registered.
          </p>
        </div>
        <AddScheduleDialog classes={classOptions} />
      </div>
      
      <div className="bg-white dark:bg-zinc-950 p-6 rounded-3xl shadow-sm border border-zinc-200 dark:border-zinc-800">
        <DataTable columns={columns} data={data || []} />
      </div>
    </div>
  )
}
