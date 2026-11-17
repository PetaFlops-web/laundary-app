import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button'
import { Textarea } from '../../../components/ui/Textarea'
import { messageSchema, type MessageFormInput } from '../types/chat.schema'

interface MessageComposerProps {
  /** Dipanggil dengan isi pesan. Selesai tanpa error → kolom dikosongkan. */
  onSend: (body: string) => Promise<void> | void
  /** Nonaktifkan input (mis. saat menyambung ulang). */
  disabled?: boolean
  placeholder?: string
  /** ID unik untuk `id`/`htmlFor` (beberapa composer bisa tampil bersamaan). */
  fieldId: string
}

/** Kolom kirim pesan (FR-61, FR-63, FR-64). */
export function MessageComposer({
  onSend,
  disabled = false,
  placeholder = 'Tulis pesan…',
  fieldId,
}: MessageComposerProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MessageFormInput>({
    resolver: zodResolver(messageSchema),
    defaultValues: { body: '' },
  })

  const submit = async (values: MessageFormInput) => {
    await onSend(values.body)
    reset({ body: '' })
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-2" noValidate>
      <Textarea
        id={fieldId}
        label="Pesan"
        rows={2}
        placeholder={placeholder}
        disabled={disabled}
        error={errors.body?.message}
        {...register('body')}
      />
      <div className="flex justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={disabled}
          isLoading={isSubmitting}
          leftIcon={<Send className="h-3.5 w-3.5" />}
        >
          Kirim
        </Button>
      </div>
    </form>
  )
}
