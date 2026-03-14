'use client'

import { ColumnDef } from '@tanstack/react-table'

export type ClassRecord = {
  id: string
  name: string
  description: string | null
  color_code: string | null
  created_at: string
}

export const columns: ColumnDef<ClassRecord>[] = [
  {
    accessorKey: 'name',
    header: 'Class Name',
    cell: ({ row }) => {
      const color = row.getValue('color_code') as string
      return (
        <div className="flex items-center space-x-2">
          {color && (
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: color }}
            />
          )}
          <span>{row.getValue('name')}</span>
        </div>
      )
    }
  },
  {
    accessorKey: 'description',
    header: 'Description',
    cell: ({ row }) => {
      const desc = row.getValue('description') as string
      return desc ? desc : <span className="text-zinc-400">No description</span>
    }
  },
  {
    accessorKey: 'color_code',
    header: 'Color Code',
  },
  {
    accessorKey: 'created_at',
    header: 'Created On',
    cell: ({ row }) => {
      return new Date(row.getValue('created_at')).toLocaleDateString()
    }
  }
]
