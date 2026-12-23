import { go, useRoute } from '../../shell/route'
import { WorkBar } from '../../shared/work'

export default function Create() {
  const { params } = useRoute()
  return (
    <main className="work" aria-label="Dựng mới">
      {params.get('du-an') ? (
        <WorkBar back="Về Dựng mới" onBack={() => go('dung-moi')} title={params.get('du-an')!} />
      ) : (
        <div className="work-scroll">
          <h1>{params.get('mau') ? 'Lấy nhịp từ video nào?' : 'Video mới nói về gì?'}</h1>
        </div>
      )}
    </main>
  )
}
