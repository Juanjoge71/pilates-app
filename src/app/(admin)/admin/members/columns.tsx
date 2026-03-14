'use client'

import { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'

export type Member = {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  membership_status: boolean
  created_at: string
}

export const columns: ColumnDef<Member>[] = [
  {
    accessorKey: 'full_name',
    header: 'Name',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }) => {
      const p = row.getValue('phone') as string
      return p ? p : <span className="text-zinc-400">Not provided</span>
    }
  },
  {
    accessorKey: 'membership_status',
    header: 'Status',
    cell: ({ row }) => {
      const active = row.getValue('membership_status') as boolean
      return (
        <Badge variant={active ? 'default' : 'secondary'} className={active ? 'bg-green-600' : ''}>
          {active ? 'Active' : 'Inactive'}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'created_at',
    header: 'Joined',
    cell: ({ row }) => {
      return new Date(row.getValue('created_at')).toLocaleDateString()
    }
  }
]
