import { useQuery } from '@tanstack/react-query'
import { getContacts } from '../api/eleveApi'
import { useSchool } from '../../../context/SchoolContext'
export function useEleves() {
  const { session, active, get } = useSchool()
  const { data: contacts = {} } = useQuery({
    queryKey: ['contacts', session.user.id],
    queryFn: () => getContacts(session.token),
    enabled: session.user.role === 'ENSEIGNANT',
  })
  return { contacts, active, get }
}
