import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined'
import {
  ListPage,
  AdminButton,
  StatusChip,
  RowActions,
  DataState,
  usePagedList,
  useConfirm,
  exportXls,
  rowStagger,
} from './adminUi'
import { tableSx } from './tableStyles'
import { apiErrorMessage, paymentsApi, type Payment, type PaymentStatus } from '../../api'
import { useApi } from '../../api/useApi'

const initials = (n: string) =>
  n
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

const statusMeta: Record<PaymentStatus, { label: string; tone: 'success' | 'warning' | 'error' }> = {
  PAID: { label: 'To’landi', tone: 'success' },
  PENDING: { label: 'Kutilmoqda', tone: 'warning' },
  CANCELLED: { label: 'Bekor qilingan', tone: 'error' },
}

function formatAmount(amount: string) {
  const value = Number(amount)
  if (Number.isNaN(value)) return amount
  return value.toLocaleString('ru-RU').replace(/ /g, ' ')
}

const formatDate = (p: Payment) => {
  const iso = p.paid_at ?? p.created_at
  if (!iso) return '—'
  const d = new Date(iso)
  return `${d.toLocaleDateString('ru-RU')} - ${d.toLocaleTimeString('ru-RU')}`
}

export default function PaymentsAdminPage() {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const confirm = useConfirm()

  const payments = useApi<Payment[]>(useCallback(() => paymentsApi.list(), []))

  const list = (payments.data ?? []).filter((p) =>
    `${p.student?.fullname ?? ''} ${p.student?.email ?? ''} ${p.course?.name ?? ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )
  const paged = usePagedList(list)

  const paidTotal = list
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0)

  /** Kutilayotgan to'lovni admin qo'lda "To'langan" ga o'tkazadi. */
  const markPaid = async (payment: Payment) => {
    setActionError('')
    try {
      await paymentsApi.update(payment.id, { status: 'PAID' })
      payments.reload()
    } catch (err) {
      setActionError(apiErrorMessage(err))
    }
  }

  const askDelete = (payment: Payment) =>
    confirm.ask({
      text: `${payment.student?.fullname ?? 'To‘lov'} — ${formatAmount(payment.amount)} so‘m`,
      run: async () => {
        setActionError('')
        try {
          await paymentsApi.remove(payment.id)
          payments.reload()
        } catch (err) {
          setActionError(apiErrorMessage(err))
          throw err
        }
      },
    })

  const handleExport = () =>
    exportXls(
      'To’lovlar',
      ['ID', 'Sotib oluvchi', 'Kurs nomi', 'Summa', 'Sana', 'Usul', 'Holat'],
      list.map((p) => [
        p.id,
        p.student?.fullname ?? '',
        p.course?.name ?? '',
        formatAmount(p.amount),
        formatDate(p),
        p.method ?? '',
        statusMeta[p.status].label,
      ]),
    )

  return (
    <>
      <ListPage
        title="To’lovlar"
        crumbs={['To’lovlar']}
        searchPlaceholder="O’quvchi yoki kurs bo’yicha qidirish..."
        onSearch={(v) => {
          setSearch(v)
          paged.reset()
        }}
        filters={
          <span className="cell-muted">
            To’langan: <b style={{ color: '#116a53' }}>{formatAmount(String(paidTotal))}</b> so’m
          </span>
        }
        pager={paged}
        onExport={handleExport}
      >
        {actionError && <p className="admin-datastate admin-datastate--error">{actionError}</p>}

        <DataState
          loading={payments.loading}
          error={payments.error}
          empty={list.length === 0}
          emptyText={search ? 'Qidiruv bo‘yicha topilmadi' : 'Hozircha to‘lov yo‘q'}
          onRetry={payments.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Sotib oluvchi</TableCell>
                    <TableCell>Kurs nomi</TableCell>
                    <TableCell>Summa</TableCell>
                    <TableCell>Sana</TableCell>
                    <TableCell>Holat</TableCell>
                    <TableCell>Amallar</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.rows.map((p, i) => {
                    const meta = statusMeta[p.status]
                    return (
                      <TableRow key={p.id} style={rowStagger(i)}>
                        <TableCell>{p.id}</TableCell>
                        <TableCell>
                          <div className="cell-user">
                            <span className="cell-avatar">
                              {initials(p.student?.fullname ?? '—')}
                            </span>
                            <span className="cell-strong">{p.student?.fullname ?? '—'}</span>
                          </div>
                        </TableCell>
                        <TableCell>{p.course?.name ?? '—'}</TableCell>
                        <TableCell>{formatAmount(p.amount)}</TableCell>
                        <TableCell>{formatDate(p)}</TableCell>
                        <TableCell>
                          <StatusChip label={meta.label} tone={meta.tone} />
                        </TableCell>
                        <TableCell>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {p.status === 'PENDING' && (
                              <AdminButton
                                variant="outline"
                                size="sm"
                                startIcon={<DoneAllOutlined />}
                                onClick={() => markPaid(p)}
                              >
                                Tasdiqlash
                              </AdminButton>
                            )}
                            <RowActions onDelete={() => askDelete(p)} />
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </ListPage>

      {confirm.node}
    </>
  )
}
