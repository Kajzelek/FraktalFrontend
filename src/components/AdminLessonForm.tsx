import { MathText } from './MathText'
import type { FormEvent } from 'react'
import type { LessonFormRequest } from '../types/lesson'
import { extractCloudflareVideoId } from '../utils/cloudflare'

type AdminLessonFormProps = {
  value: LessonFormRequest
  loading: boolean
  submitLabel: string
  onChange: (value: LessonFormRequest) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel?: () => void
}

export function AdminLessonForm({
  value,
  loading,
  submitLabel,
  onChange,
  onSubmit,
  onCancel,
}: AdminLessonFormProps) {
  const cloudflare = value.videoProvider === 'CLOUDFLARE_STREAM'
  const pastedVideo = value.videoAssetId.trim()
  const recognizedId = pastedVideo ? extractCloudflareVideoId(pastedVideo) : null

  return (
    <form className="admin-form lesson-form" onSubmit={onSubmit}>
      <label>
        Tytuł lekcji
        <input
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
          required
        />
      </label>

      <label>
        Opis
        <textarea
          rows={5}
          value={value.description}
          onChange={(event) => onChange({ ...value, description: event.target.value })}
        />
        <span className="field-hint">
          Wzory wpisuj w LaTeX: w tekście <code>{'$x^2 + 1$'}</code>, w osobnej linii <code>{'$$\\frac{a}{b}$$'}</code>. Zwykły
          znak dolara zapisz jako <code>{'\\$'}</code>.
        </span>
      </label>

      {value.description && (
        <div className="math-preview">
          <span className="field-hint">Podgląd opisu</span>
          <MathText text={value.description} as="div" />
        </div>
      )}

      <div className="lesson-options-grid">
        <label>
          Pozycja
          <input
            type="number"
            min="0"
            value={value.position}
            onChange={(event) => onChange({ ...value, position: Number(event.target.value) })}
            required
          />
        </label>

        <label>
          Czas (min)
          <input
            type="number"
            min="0"
            value={value.durationMinutes ?? ''}
            onChange={(event) =>
              onChange({
                ...value,
                durationMinutes: event.target.value === '' ? null : Number(event.target.value),
              })
            }
          />
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={value.free}
            onChange={(event) => onChange({ ...value, free: event.target.checked })}
          />
          Darmowa lekcja
        </label>
      </div>

      <fieldset className="video-source">
        <legend>Wideo lekcji</legend>

        <div className="segmented" role="radiogroup" aria-label="Źródło wideo">
          <label className={cloudflare ? 'segment active' : 'segment'}>
            <input
              type="radio"
              name="videoProvider"
              checked={cloudflare}
              onChange={() => onChange({ ...value, videoProvider: 'CLOUDFLARE_STREAM' })}
            />
            Cloudflare Stream
            <small>zabezpieczone, do płatnych lekcji</small>
          </label>
          <label className={cloudflare ? 'segment' : 'segment active'}>
            <input
              type="radio"
              name="videoProvider"
              checked={!cloudflare}
              onChange={() => onChange({ ...value, videoProvider: 'EXTERNAL_URL' })}
            />
            Link do pliku wideo
            <small>publiczny adres, np. do testów</small>
          </label>
        </div>

        {cloudflare ? (
          <label>
            ID wideo z Cloudflare
            <input
              value={value.videoAssetId}
              onChange={(event) => onChange({ ...value, videoAssetId: event.target.value })}
              placeholder="np. ea95132c15732412d22c1476fa83f27a albo link z Cloudflare"
              spellCheck={false}
            />
            {!pastedVideo ? (
              <span className="field-hint">
                W panelu Cloudflare: Stream → kliknij film → skopiuj <strong>Video ID</strong>. Możesz też wkleić cały
                link do filmu. Po zapisaniu film będzie się odtwarzał tylko przez krótko ważne, podpisane linki.
              </span>
            ) : recognizedId ? (
              <span className="field-hint ok-hint">
                ✓ Rozpoznane ID: <code>{recognizedId}</code>
              </span>
            ) : (
              <span className="field-hint warn-hint">
                To nie wygląda na ID z Cloudflare (32 znaki: cyfry i litery a–f).
              </span>
            )}
          </label>
        ) : (
          <label>
            Link do pliku wideo
            <input
              value={value.videoUrl}
              onChange={(event) => onChange({ ...value, videoUrl: event.target.value })}
              placeholder="https://..."
            />
            <span className="field-hint">
              Taki link może otworzyć każdy, kto go zna. Do płatnych lekcji używaj Cloudflare Stream.
            </span>
          </label>
        )}
      </fieldset>

      <label>
        Link do notatek PDF
        <input
          value={value.pdfUrl}
          onChange={(event) => onChange({ ...value, pdfUrl: event.target.value })}
          placeholder="https://..."
        />
      </label>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="secondary-button" onClick={onCancel}>
            Anuluj
          </button>
        )}
        <button type="submit" disabled={loading}>
          {loading ? 'Zapisywanie...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
