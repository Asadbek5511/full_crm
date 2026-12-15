import PeopleTable from './PeopleTable'
import type { PersonPayload } from './PersonFormDialog'
import type { PersonEditPayload } from './PersonEditDialog'
import { assistantsApi } from '../../api'

const api = {
  list: assistantsApi.list,
  remove: assistantsApi.remove,
  create: (body: PersonPayload) => assistantsApi.create(body),
  update: (id: number | string, body: PersonEditPayload) => assistantsApi.update(id, body),
}

export default function AssistantsAdminPage() {
  return (
    <PeopleTable
      crumbs={['Foydalanuvchilar', 'Assistentlar']}
      title="Assistentlar"
      roleLabel="ASSISTANT"
      api={api}
      searchPlaceholder="Assistent qidirish..."
      viewTitle="Assistent haqida"
    />
  )
}
