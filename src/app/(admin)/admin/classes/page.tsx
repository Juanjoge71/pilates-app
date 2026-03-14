import { DataTable } from './data-table'
import { columns } from './columns'
import { getClasses } from './actions'
import { AddClassDialog } from './add-class-dialog'

export default async function ClassesPage() {
  const data = await getClasses()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Classes</h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            Manage the different types of classes you offer.
          </p>
        </div>
        <AddClassDialog />
      </div>
      
      <div className="bg-white dark:bg-zinc-950 p-6 rounded-lg shadow-sm border">
        <DataTable columns={columns} data={data || []} />
      </div>
    </div>
  )
}
