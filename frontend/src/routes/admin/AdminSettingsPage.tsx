import { SettingsForm } from '../../features/settings/components/SettingsForm'

/** FR-15: kelola pengaturan usaha (admin). */
export function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Pengaturan Usaha</h1>
        <p className="mt-1 text-sm text-muted">
          Perubahan langsung berlaku pada halaman publik dan aturan bisnis.
        </p>
      </div>

      <SettingsForm />
    </div>
  )
}
