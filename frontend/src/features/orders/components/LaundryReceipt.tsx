import { usePublicSettings } from '../../settings/hooks/usePublicSettings'
import { paymentMethodLabel } from '../../payments/types/payment.schema'
import type { Payment } from '../../payments/types/payment.dto'
import type { Order } from '../types/order.dto'
import { formatDateTime, formatIDR } from '../../../utils/format'

interface LaundryReceiptProps {
  order: Order
  payment?: Payment | null
}

/**
 * Format Nota / Struk Kasir Laundry Otentik (Thermal & Cetak Standar).
 * Mengikuti tata letak struk laundry resmi Indonesia:
 * - Kop Usaha & Kontak Lengkap
 * - No. Nota, Tanggal & Identitas Pelanggan
 * - Rincian Cucian (Layanan, Berat/Item, Tarif Satuan, Subtotal)
 * - Bukti Pembayaran LUNAS / PAID (Metode & Ref Midtrans)
 * - Syarat & Ketentuan Layanan Laundry Konsumen
 * - Kode Barcode / Tanda Terima
 */
export function LaundryReceipt({ order, payment }: LaundryReceiptProps) {
  const { data: settings } = usePublicSettings()

  const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'
  const grossAmount = payment?.grossAmount ?? order.totalPrice ?? '0'
  const servicePrice = order.service?.price ?? '0'
  const isPaid = payment?.status === 'PAID' || order.status === 'PAID'

  // Estimasi selesai cucian standar (24 jam untuk kilat/express, 48 jam untuk reguler)
  const isExpress =
    order.service?.name?.toLowerCase().includes('express') ||
    order.service?.name?.toLowerCase().includes('kilat') ||
    order.service?.name?.toLowerCase().includes('one day')
  const estimatedHours = isExpress ? 24 : 48
  const estimatedDate = new Date(
    new Date(order.createdAt).getTime() + estimatedHours * 60 * 60 * 1000,
  )

  const businessName = settings?.businessName || 'ACHILLA LAUNDRY'
  const businessAddress =
    settings?.businessAddress && settings.businessAddress !== 'Belum diatur'
      ? settings.businessAddress
      : 'Jl. Pramuka No. 60, Depan Universitas Malahayati, Bandar Lampung'
  const businessPhone =
    settings?.whatsappNumber || settings?.businessPhone || '6282375123393'

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-line-soft bg-surface p-6 font-mono text-xs text-navy shadow-md sm:p-7 print:m-0 print:w-full print:max-w-none print:rounded-none print:border-none print:bg-white print:p-0 print:text-black print:shadow-none">
      {/* ─── KOP NOTA LAUNDRY ─── */}
      <div className="text-center">
        <h2 className="text-base font-extrabold tracking-wider uppercase sm:text-lg">
          {businessName}
        </h2>
        <p className="mt-0.5 text-[11px] font-sans text-muted print:text-black">
          Layanan Cuci Kiloan &amp; Satuan Berkualitas
        </p>
        <p className="mt-1 text-[10px] text-muted leading-tight print:text-black">
          {businessAddress}
        </p>
        <p className="mt-0.5 text-[10px] text-muted print:text-black">
          Telp / WA: {businessPhone}
        </p>
      </div>

      {/* Garis batas tebal putus-putus kop */}
      <div className="my-3 border-b-2 border-dashed border-line print:border-black" />

      {/* ─── DATA TRANSAKSI & PELANGGAN ─── */}
      <div className="space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-muted print:text-black">No. Nota</span>
          <span className="font-bold">{order.code}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Tgl Masuk</span>
          <span>{formatDateTime(order.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Est. Selesai</span>
          <span className="font-semibold">{formatDateTime(estimatedDate.toISOString())}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Kasir / Kanal</span>
          <span>{payment?.provider ? 'Midtrans Online' : 'Kasir Outlet'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Pelanggan</span>
          <span className="font-semibold">{order.customerName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">No. HP</span>
          <span>{order.customerPhone}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Tipe Order</span>
          <span>{order.deliveryAddress ? 'Antar ke Alamat' : 'Ambil di Outlet'}</span>
        </div>
        {order.deliveryAddress && (
          <div className="flex justify-between pt-0.5">
            <span className="text-muted print:text-black shrink-0">Alamat Antar</span>
            <span className="text-right text-[10px] leading-tight max-w-[200px]">
              {order.deliveryAddress}
            </span>
          </div>
        )}
      </div>

      {/* Garis batas item cucian */}
      <div className="my-3 border-b border-dashed border-line print:border-black" />

      {/* ─── RINCIAN CUCIAN ─── */}
      <div>
        <div className="flex justify-between pb-1.5 font-bold uppercase text-[10px] text-muted tracking-wider print:text-black">
          <span>Rincian Layanan</span>
          <span>Subtotal</span>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-bold text-[11px]">{order.service?.name ?? 'Cuci Reguler'}</p>
              <p className="text-[10px] text-muted print:text-black">
                {order.weightKg ?? '1'} {unit} x {formatIDR(servicePrice)}
              </p>
            </div>
            <p className="font-bold text-[11px]">{formatIDR(grossAmount)}</p>
          </div>

          {order.notes && (
            <p className="rounded bg-tint px-2 py-1 text-[10px] italic text-muted print:bg-transparent print:p-0 print:text-black">
              Catatan: &ldquo;{order.notes}&rdquo;
            </p>
          )}
        </div>
      </div>

      {/* Garis batas ringkasan pembayaran */}
      <div className="my-3 border-b border-dashed border-line print:border-black" />

      {/* ─── PERHITUNGAN & STATUS PEMBAYARAN ─── */}
      <div className="space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Subtotal</span>
          <span>{formatIDR(grossAmount)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Diskon / Promo</span>
          <span>Rp 0</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted print:text-black">Biaya Pengantaran</span>
          <span>Rp 0 (Gratis)</span>
        </div>

        <div className="flex justify-between pt-1 font-extrabold text-[12px] border-t border-line/60 print:border-black">
          <span>TOTAL TAGIHAN</span>
          <span>{formatIDR(grossAmount)}</span>
        </div>

        <div className="flex justify-between pt-1">
          <span className="text-muted print:text-black">Metode Bayar</span>
          <span className="font-semibold">
            {payment?.method ? paymentMethodLabel(payment.method) : 'Midtrans Online'}
          </span>
        </div>

        <div className="flex justify-between items-center pt-0.5">
          <span className="text-muted print:text-black">Status Bayar</span>
          <span className="inline-flex items-center gap-1 font-black text-emerald-700 print:text-black">
            {isPaid ? '[ LUNAS / PAID ]' : '[ MENUNGGU PEMBAYARAN ]'}
          </span>
        </div>

        {payment?.paidAt && (
          <div className="flex justify-between text-[10px]">
            <span className="text-muted print:text-black">Waktu Bayar</span>
            <span>{formatDateTime(payment.paidAt)}</span>
          </div>
        )}

        {(payment?.providerTransactionId || payment?.providerOrderId) && (
          <div className="flex justify-between text-[9px] text-muted print:text-black">
            <span>Ref. Transaksi</span>
            <span className="font-mono">
              {payment.providerTransactionId || payment.providerOrderId}
            </span>
          </div>
        )}
      </div>

      {/* ─── STEMPEL CAP LUNAS (VISUAL STAMP) ─── */}
      {isPaid && (
        <div className="my-4 flex justify-center">
          <div className="rotate-[-3deg] rounded-lg border-2 border-emerald-600 px-4 py-1.5 text-center text-emerald-700 print:border-black print:text-black">
            <p className="text-[12px] font-black uppercase tracking-widest">★ LUNAS ★</p>
            <p className="text-[9px] font-semibold tracking-wider">ACHILLA LAUNDRY OFFICIAL</p>
          </div>
        </div>
      )}

      {/* Garis pemisah syarat & ketentuan */}
      <div className="my-3 border-b-2 border-dashed border-line print:border-black" />

      {/* ─── SYARAT & KETENTUAN KONSUMEN ─── */}
      <div className="space-y-1 text-[9px] text-muted leading-tight print:text-black">
        <p className="font-bold uppercase tracking-wider text-navy print:text-black text-[10px]">
          Syarat &amp; Ketentuan Laundry:
        </p>
        <ol className="list-decimal pl-3 space-y-0.5">
          <li>Nota ini merupakan bukti sah penerimaan cucian &amp; pembayaran resmi.</li>
          <li>Pengambilan cucian wajib menunjukkan nota ini atau bukti digital.</li>
          <li>Komplain cucian diterima maksimal 1x24 jam setelah barang diserahkan/diterima.</li>
          <li>Kerusakan / luntur akibat sifat dasar pakaian di luar tanggung jawab laundry.</li>
          <li>Pakaian yang tidak diambil lebih dari 30 hari di luar tanggung jawab kami.</li>
          <li>Perhitungan berat dihitung resmi berdasarkan timbangan outlet.</li>
        </ol>
      </div>

      {/* Garis pemisah tanda tangan */}
      <div className="my-3 border-b border-dashed border-line print:border-black" />

      {/* ─── TANDA TANGAN PENYERAHAN ─── */}
      <div className="my-3 grid grid-cols-2 text-center text-[10px]">
        <div>
          <p className="text-muted print:text-black">Petugas Kasir</p>
          <div className="h-8 print:h-10" />
          <p className="font-semibold underline underline-offset-2">( Kasir Outlet )</p>
        </div>
        <div>
          <p className="text-muted print:text-black">Pelanggan</p>
          <div className="h-8 print:h-10" />
          <p className="font-semibold underline underline-offset-2">
            ( {order.customerName ? order.customerName.slice(0, 16) : 'Pelanggan'} )
          </p>
        </div>
      </div>

      {/* Garis penutup */}
      <div className="my-3 border-b border-dashed border-line print:border-black" />

      {/* ─── KAKI STRUK & BARCODE ─── */}
      <div className="text-center space-y-1">
        <p className="text-[10px] font-bold tracking-wider uppercase">
          *** TERIMA KASIH ATAS KEPERCAYAAN ANDA ***
        </p>
        <p className="text-[9px] text-muted print:text-black">
          Pakaian Bersih, Rapi, Harum &amp; Higienis
        </p>

        {/* Barcode representasi visual presisi */}
        <div className="pt-2 flex flex-col items-center justify-center">
          <svg
            className="h-8 w-44 text-navy print:text-black"
            viewBox="0 0 176 32"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="0" y="0" width="3" height="32" />
            <rect x="5" y="0" width="1" height="32" />
            <rect x="8" y="0" width="2" height="32" />
            <rect x="12" y="0" width="4" height="32" />
            <rect x="18" y="0" width="1" height="32" />
            <rect x="21" y="0" width="3" height="32" />
            <rect x="26" y="0" width="2" height="32" />
            <rect x="30" y="0" width="4" height="32" />
            <rect x="36" y="0" width="2" height="32" />
            <rect x="40" y="0" width="1" height="32" />
            <rect x="43" y="0" width="3" height="32" />
            <rect x="48" y="0" width="2" height="32" />
            <rect x="52" y="0" width="4" height="32" />
            <rect x="58" y="0" width="1" height="32" />
            <rect x="61" y="0" width="3" height="32" />
            <rect x="66" y="0" width="2" height="32" />
            <rect x="70" y="0" width="1" height="32" />
            <rect x="73" y="0" width="4" height="32" />
            <rect x="79" y="0" width="2" height="32" />
            <rect x="83" y="0" width="3" height="32" />
            <rect x="88" y="0" width="1" height="32" />
            <rect x="91" y="0" width="4" height="32" />
            <rect x="97" y="0" width="2" height="32" />
            <rect x="101" y="0" width="1" height="32" />
            <rect x="104" y="0" width="3" height="32" />
            <rect x="109" y="0" width="4" height="32" />
            <rect x="115" y="0" width="2" height="32" />
            <rect x="119" y="0" width="1" height="32" />
            <rect x="122" y="0" width="3" height="32" />
            <rect x="127" y="0" width="2" height="32" />
            <rect x="131" y="0" width="4" height="32" />
            <rect x="137" y="0" width="1" height="32" />
            <rect x="140" y="0" width="3" height="32" />
            <rect x="145" y="0" width="2" height="32" />
            <rect x="149" y="0" width="4" height="32" />
            <rect x="155" y="0" width="2" height="32" />
            <rect x="159" y="0" width="1" height="32" />
            <rect x="162" y="0" width="3" height="32" />
            <rect x="167" y="0" width="2" height="32" />
            <rect x="171" y="0" width="3" height="32" />
          </svg>
          <p className="mt-1 font-mono text-[9px] tracking-widest text-muted print:text-black">
            *{order.code}*
          </p>
        </div>
      </div>
    </div>
  )
}
