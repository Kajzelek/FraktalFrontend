type CourseCoverProps = {
  title: string
  thumbnailUrl?: string | null
  className?: string
}

export function CourseCover({ title, thumbnailUrl, className = '' }: CourseCoverProps) {
  if (thumbnailUrl) {
    return <img className={`course-cover ${className}`} src={thumbnailUrl} alt="" />
  }

  return (
    <div className={`course-cover course-cover-fallback ${className}`} aria-hidden="true">
      <span className="course-cover-formula">f(x) = ax² + bx + c</span>
      <strong>{title}</strong>
    </div>
  )
}
