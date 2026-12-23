import { memo } from 'react'

type Look = { id: string; matrix?: number[] }

export const lookFilter = (look?: Look) =>
  look?.matrix?.length === 20 && look.id !== 'none' ? 'url(#studio-look-' + look.id + ')' : 'none'

/** Only one focused view is mounted. Its thumbnails and stage reference these same matrices. */
export const LookFilters = memo(function LookFilters({ looks }: { looks: Look[] }) {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
      <defs>
        {looks.map((look) =>
          lookFilter(look) === 'none' ? null : (
            <filter key={look.id} id={'studio-look-' + look.id} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={look.matrix!.join(' ')} />
            </filter>
          ),
        )}
      </defs>
    </svg>
  )
})
