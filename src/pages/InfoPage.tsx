type InfoPageProps = {
  title: string
  description: string
}

export function InfoPage({ title, description }: InfoPageProps) {
  return (
    <section className="info-page">
      <p className="eyebrow">Informacje</p>
      <h2>{title}</h2>
      <p className="muted">{description}</p>
    </section>
  )
}
