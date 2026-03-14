import { DataTable } from './data-table'
import { columns } from './columns'
import { getMembers } from './actions'
import { AddMemberDialog } from './add-member-dialog'

export default async function MembersPage() {
  const data = await getMembers()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Members</h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            Manage your studio members and memberships.
          </p>
        </div>
        <AddMemberDialog />
      </div>
      
      <div className="bg-white dark:bg-zinc-950 p-6 rounded-lg shadow-sm border">
        {/* We pass empty array if no data or error temporarily for UI */}
        <DataTable columns={columns} data={data || []} />
      </div>
    </div>
  )
}
