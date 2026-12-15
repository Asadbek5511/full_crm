import { useCallback, useState } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Button from '@mui/material/Button'
import { Link } from 'react-router-dom'
import { PageHeader, TableToolbar, StatusChip, DataState } from '../Admin/adminUi'
import { tableSx } from '../Admin/tableStyles'
import {
  apiErrorMessage,
  purchaseApi,
  type Payment,
  type PaymentStatus,
} from '../../api'
import { useApi } from '../../api/useApi'

const statusMeta: Record<PaymentStatus, { label: string; tone: 'success' | 'warning' | 'error' }> = {
  PAID: { label: 'To’langan', tone: 'success' },
  PENDING: { label: 'Kutilmoqda', tone: 'warning' },
  CANCELLED: { label: 'Bekor qilingan', tone: 'error' },
}

function formatAmount(amount: string) {
  const value = Number(amount)
  if (Number.isNaN(value)) return amount
  return `${value.toLocaleString('ru-RU').replace(/ /g, ' ')} UZS`
}

export default function PaymentsPage() {
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')

  const payments = useApi<Payment[]>(useCallback(() => purchaseApi.my(), []))

  const list = (payments.data ?? []).filter((p) =>
    (p.course?.name ?? '').toLowerCase().includes(search.trim().toLowerCase()),
  )

  /** Payme/Click orqali boshlangan, lekin tugallanmagan to'lovni yakunlash. */
  const finish = async (payment: Payment) => {
    setActionError('')
    try {
      await purchaseApi.confirm(payment.id)
      payments.reload()
    } catch (err) {
      setActionError(apiErrorMessage(err))
    }
  }

  return (
    <>
      <PageHeader
        homeTo="/student/dashboard"
        crumbs={['To’lovlar']}
        title="To’lovlar"
        action={
          <Button
            component={Link}
            to="/courses"
            variant="contained"
            sx={{ borderRadius: '8px', px: '18px', height: 44 }}
          >
            Yangi kurs olish
          </Button>
        }
      />

      <div className="admin-card">
        <TableToolbar placeholder="Kurs bo’yicha qidirish..." onSearch={setSearch} />

        {actionError && <p className="admin-datastate admin-datastate--error">{actionError}</p>}

        <DataState
          loading={payments.loading}
          error={payments.error}
          empty={list.length === 0}
          emptyText="Hozircha to‘lov qilinmagan"
          onRetry={payments.reload}
        >
          <div className="admin-tablewrap">
            <TableContainer>
              <Table sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Kurs</TableCell>
                    <TableCell>Summa</TableCell>
                    <TableCell>Sana</TableCell>
                    <TableCell>To’lov usuli</TableCell>
                    <TableCell>Holat</TableCell>
                    <TableCell align="right">Amal</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {list.map((p) => {
                    const meta = statusMeta[p.status]
                    return (
                      <TableRow key={p.id}>
                        <TableCell>
                          <span className="cell-strong">#{p.id}</span>
                        </TableCell>
                        <TableCell>{p.course?.name ?? '—'}</TableCell>
                        <TableCell>
                          <span className="cell-strong">{formatAmount(p.amount)}</span>
                        </TableCell>
                        <TableCell>
                          {p.paid_at
                            ? new Date(p.paid_at).toLocaleDateString('ru-RU')
                            : p.created_at
                              ? new Date(p.created_at).toLocaleDateString('ru-RU')
                              : '—'}
                        </TableCell>
                        <TableCell>{p.method ?? '—'}</TableCell>
                        <TableCell>
                          <StatusChip label={meta.label} tone={meta.tone} />
                        </TableCell>
                        <TableCell align="right">
                          {p.status === 'PENDING' && p.method !== 'CASH' && (
                            <Button size="small" onClick={() => finish(p)}>
                              Yakunlash
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </DataState>
      </div>
    </>
  )
}
