import PeopleTable from './PeopleTable'
import type { PersonPayload } from './PersonFormDialog'
import type { PersonEditPayload } from './PersonEditDialog'
import { usersApi } from '../../api'

const api = {
  list: usersApi.list,
  remove: usersApi.remove,
  create: (body: PersonPayload) => usersApi.create(body),
  update: (id: number | string, body: PersonEditPayload) => usersApi.update(id, body),
}

export default function AdministratorsAdminPage() {
  return (
    <PeopleTable
      crumbs={['Foydalanuvchilar', 'Administratorlar']}
      title="Administratorlar"
      roleLabel="ADMIN"
      api={api}
      searchPlaceholder="Administrator qidirish..."
      viewTitle="Administrator haqida"
    />
  )
}
