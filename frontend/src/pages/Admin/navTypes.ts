import type { ReactNode } from 'react'

export type NavLeaf = { label: string; to: string; icon?: ReactNode }
export type NavGroup = { label: string; icon: ReactNode; children: NavLeaf[] }
export type NavEntry = NavLeaf | NavGroup
export type NavConfig = { sectionLabel: string; entries: NavEntry[] }

export const isNavGroup = (e: NavEntry): e is NavGroup => 'children' in e
