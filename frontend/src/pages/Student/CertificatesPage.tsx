import { useCallback } from 'react'
import Button from '@mui/material/Button'
import WorkspacePremiumOutlined from '@mui/icons-material/WorkspacePremiumOutlined'
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined'
import { PageHeader, DataState } from '../Admin/adminUi'
import { certificatesApi, type Certificate } from '../../api'
import { useApi } from '../../api/useApi'

export default function CertificatesPage() {
  const certificates = useApi<Certificate[]>(useCallback(() => certificatesApi.my(), []))
  const list = certificates.data ?? []

  return (
    <>
      <PageHeader homeTo="/student/dashboard" crumbs={['Sertifikatlar']} title="Sertifikatlar" />

      <DataState
        loading={certificates.loading}
        error={certificates.error}
        onRetry={certificates.reload}
      >
        {list.length === 0 ? (
          <div className="admin-panel">
            <h2>Hozircha sertifikat yo‘q</h2>
            <p>Kursni yakunlaganingizdan so‘ng sertifikat shu yerda paydo bo‘ladi.</p>
          </div>
        ) : (
          <div className="admin-cardgrid">
            {list.map((c) => (
              <div key={c.id} className="stud-cert">
                <div className="stud-cert__banner">
                  <WorkspacePremiumOutlined />
                </div>
                <div className="stud-cert__body">
                  <h3>{c.course?.name ?? 'Kurs'}</h3>
                  <div className="stud-cert__meta">
                    Berilgan:{' '}
                    {c.issued_at ? new Date(c.issued_at).toLocaleDateString('ru-RU') : '—'}
                  </div>
                  <div className="stud-cert__id">ID: {c.number}</div>
                  <div style={{ marginTop: 16 }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      href={`/certificate/${c.number}`}
                      target="_blank"
                      rel="noreferrer"
                      startIcon={<OpenInNewOutlined />}
                      sx={{
                        borderRadius: '8px',
                        height: 42,
                        color: '#344054',
                        borderColor: '#e0e3e6',
                      }}
                    >
                      Tekshirish sahifasi
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </DataState>
    </>
  )
}
