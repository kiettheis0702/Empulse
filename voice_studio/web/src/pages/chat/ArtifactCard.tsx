import { FileVideo } from 'lucide-react'
export function ArtifactCard({ title }: { title: string }) {
  return (
    <div className="surface padded flex items-center gap-3">
      <FileVideo aria-hidden />
      <strong>{title || 'Tệp kết quả'}</strong>
    </div>
  )
}
