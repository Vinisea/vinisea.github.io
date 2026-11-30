import { useEffect, useState } from 'react'
import { getActivities, getActivity, getCategories, resolveImageUrl } from './api'
import './App.css'

const institutions = [
  {
    name: 'Todas',
    description: 'Explore a trajetória completa e todos os projetos.',
    icon: '✳',
  },
  {
    name: 'SESI',
    description: 'Atividades e projetos desenvolvidos no SESI.',
    icon: '◈',
  },
  {
    name: 'SENAI',
    description: 'Projetos técnicos e aprendizados no SENAI.',
    icon: '⌘',
  },
]

function readLocation() {
  const [path = '/', query = ''] = window.location.hash
    .replace(/^#/, '')
    .split('?')

  return {
    path: path || '/',
    institution: new URLSearchParams(query).get('instituicao') || 'Todas',
  }
}

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#/" aria-label="Meu Portfólio, página inicial">
        <span className="brand-mark" aria-hidden="true">v.</span>
        <span>Meu Portfólio</span>
      </a>
      <a className="admin-link" href="#/admin/login">
        Acesso administrativo <span aria-hidden="true">↗</span>
      </a>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <span>Feito com curiosidade e vontade de aprender.</span>
      <span>Vinicius Seabra · Portfólio</span>
    </footer>
  )
}

function HomePage() {
  return (
    <main>
      <section className="hero page-width">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> PORTFÓLIO DE APRENDIZAGEM</p>
          <h1>Ideias que viram experiências.</h1>
          <p className="hero-description">
            Um espaço para compartilhar o que venho criando, descobrindo e
            aprendendo pelo caminho.
          </p>
          <a className="text-link" href="#instituicoes">
            Conheça meus projetos <span aria-hidden="true">↓</span>
          </a>
        </div>

        <aside className="profile-card" aria-label="Sobre o autor">
          <div className="profile-card-top">
            <div className="avatar" aria-hidden="true">VS</div>
            <div>
              <p className="profile-label">UM POUCO SOBRE MIM</p>
              <h2>Vinicius de Araújo Ferreira Seabra</h2>
            </div>
          </div>
          <p className="profile-description">
            Olá, meu nome é Vinicius. Curso o itinerário formativo de Informática
            para a Internet e gosto muito de jogar e usar o Twitter.
          </p>
          {/* Para adicionar sua foto, substitua o avatar por: <img src="/sua-foto.jpg" alt="Vinicius de Araújo Ferreira Seabra" className="profile-photo" /> */}
          <div className="profile-card-bottom">
            <span>Curioso por tecnologia</span>
            <span className="profile-spark" aria-hidden="true">✳</span>
          </div>
        </aside>
      </section>

      <section className="institution-section page-width" id="instituicoes">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ENCONTRE SEU CAMINHO</p>
            <h2>Por onde quer começar?</h2>
          </div>
          <p>Escolha uma instituição para explorar as atividades.</p>
        </div>
        <div className="institution-grid">
          {institutions.map((institution, index) => (
            <a
              className={`institution-card${index === 0 ? ' institution-card-featured' : ''}`}
              href={`#/catalogo?instituicao=${institution.name}`}
              key={institution.name}
            >
              <span className="institution-icon" aria-hidden="true">{institution.icon}</span>
              <span className="institution-card-copy">
                <span className="institution-name">
                  {index === 0 ? 'Todas as atividades' : institution.name}
                </span>
                <span className="institution-description">{institution.description}</span>
              </span>
              <span className="institution-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}

function CatalogPage({ institution }) {
  const selectedInstitution = institutions.find((item) => item.name === institution)
    ? institution
    : 'Todas'
  const [activities, setActivities] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([getActivities(), getCategories()])
      .then(([activityData, categoryData]) => {
        if (!active) return
        setActivities(activityData)
        setCategories(categoryData)
        setError('')
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar o portfólio.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const matchingActivities = activities.filter((activity) => {
    const matchesInstitution = selectedInstitution === 'Todas'
      || activity.instituicao === selectedInstitution
    const matchesCategory = selectedCategory === 'Todas'
      || String(activity.id_categoria) === selectedCategory

    return matchesInstitution && matchesCategory
  })

  return (
    <main className="catalog-page page-width">
      <a className="back-link" href="#/">← Voltar ao início</a>
      <div className="catalog-heading">
        <p className="eyebrow">PORTFÓLIO · {selectedInstitution.toUpperCase()}</p>
        <h1>{selectedInstitution === 'Todas' ? 'Todas as atividades' : `Projetos do ${selectedInstitution}`}</h1>
        <p>Explore os projetos e aprendizados organizados por categoria.</p>
      </div>

      <section className="category-filter" aria-label="Filtrar por categoria">
        <button
          className={`filter-chip${selectedCategory === 'Todas' ? ' filter-chip-active' : ''}`}
          type="button"
          aria-pressed={selectedCategory === 'Todas'}
          onClick={() => setSelectedCategory('Todas')}
        >
          Todas
        </button>
        {categories.map((category) => (
          <button
            className={`filter-chip${selectedCategory === String(category.id_categoria) ? ' filter-chip-active' : ''}`}
            type="button"
            aria-pressed={selectedCategory === String(category.id_categoria)}
            key={category.id_categoria}
            onClick={() => setSelectedCategory(String(category.id_categoria))}
          >
            {category.nome}
          </button>
        ))}
      </section>

      {loading ? (
        <p className="catalog-message" role="status">Carregando atividades e categorias…</p>
      ) : error ? (
        <div className="catalog-message catalog-message-error" role="alert">
          <p>Não foi possível carregar o portfólio: {error}</p>
          <button className="filter-chip" type="button" onClick={() => window.location.reload()}>
            Tentar novamente
          </button>
        </div>
      ) : matchingActivities.length ? (
        <div className="activity-grid">
          {matchingActivities.map((activity) => (
            <ActivityCard activity={activity} key={activity.id_atividade} />
          ))}
        </div>
      ) : (
        <div className="catalog-message catalog-empty">
          <span className="placeholder-mark" aria-hidden="true">✳</span>
          <h2>Nenhuma atividade por aqui ainda.</h2>
          <p>
            {selectedCategory !== 'Todas'
              ? 'Experimente outra categoria para continuar explorando.'
              : 'Novos projetos aparecerão nesta coleção em breve.'}
          </p>
        </div>
      )}
    </main>
  )
}

function formatDate(date) {
  if (!date) return 'Data não informada'

  const parsedDate = new Date(`${date}T12:00:00`)
  return Number.isNaN(parsedDate.getTime())
    ? 'Data não informada'
    : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(parsedDate)
}

function ActivityCard({ activity }) {
  const [imageError, setImageError] = useState(false)

  return (
    <article className="activity-card">
      <a className="activity-image-link" href={`#/atividade/${activity.id_atividade}`}>
        {activity.img_url && !imageError ? (
          <img
            className="activity-image"
            src={resolveImageUrl(activity.img_url)}
            alt=""
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="activity-image-fallback" aria-label="Imagem indisponível">
            <span aria-hidden="true">✳</span>
            <span>Imagem indisponível</span>
          </div>
        )}
      </a>
      <div className="activity-card-content">
        <div className="activity-card-meta">
          <span>{activity.categoria?.nome || 'Atividade'}</span>
          <span>{activity.instituicao}</span>
        </div>
        <h2><a href={`#/atividade/${activity.id_atividade}`}>{activity.titulo}</a></h2>
        <p>{activity.descricao}</p>
        <div className="activity-card-footer">
          <span>{formatDate(activity.dataEntrega)}</span>
          <a href={`#/atividade/${activity.id_atividade}`} aria-label={`Ver detalhes de ${activity.titulo}`}>
            Explorar <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </article>
  )
}

function ActivityDetailPage({ id }) {
  const [activity, setActivity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    let active = true

    getActivity(id)
      .then((activityData) => {
        if (active) setActivity(activityData)
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar a atividade.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return <main className="catalog-page page-width"><p className="catalog-message" role="status">Carregando atividade…</p></main>
  }

  if (error || !activity) {
    return (
      <main className="catalog-page page-width">
        <a className="back-link" href="#/">← Voltar ao início</a>
        <div className="catalog-message catalog-message-error" role="alert">
          {error || 'Atividade não encontrada.'}
        </div>
      </main>
    )
  }

  const institution = activity.instituicao || 'Todas'
  const skills = activity.habilidades?.split(',').map((skill) => skill.trim()).filter(Boolean) || []

  return (
    <main className="detail-page page-width">
      <a className="back-link" href={`#/catalogo?instituicao=${institution}`}>← Voltar aos projetos</a>
      <article className="activity-detail">
        <div className="detail-cover">
          {activity.img_url && !imageError ? (
            <img
              src={resolveImageUrl(activity.img_url)}
              alt={activity.titulo}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="activity-image-fallback" aria-label="Imagem indisponível">
              <span aria-hidden="true">✳</span>
              <span>Imagem indisponível</span>
            </div>
          )}
        </div>
        <div className="detail-content">
          <div className="activity-card-meta">
            <span>{activity.categoria?.nome || 'Atividade'}</span>
            <span>{institution}</span>
            <span>{formatDate(activity.dataEntrega)}</span>
          </div>
          <h1>{activity.titulo}</h1>
          <p className="detail-description">{activity.descricao}</p>
          {activity.tecnologias && (
            <section className="detail-section">
              <h2>Tecnologias</h2>
              <p>{activity.tecnologias}</p>
            </section>
          )}
          {skills.length > 0 && (
            <section className="detail-section">
              <h2>Habilidades praticadas</h2>
              <div className="skill-list">
                {skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}
              </div>
            </section>
          )}
        </div>
      </article>
    </main>
  )
}

function AdminPlaceholder() {
  return (
    <main className="catalog-page page-width">
      <a className="back-link" href="#/">← Voltar ao portfólio</a>
      <div className="catalog-placeholder admin-placeholder">
        <span className="placeholder-mark" aria-hidden="true">✳</span>
        <h1>Área administrativa</h1>
        <p>Entre para organizar as atividades do portfólio.</p>
        <a className="button button-dark" href="#/admin/login">Continuar para entrar</a>
      </div>
    </main>
  )
}

function App() {
  const [location, setLocation] = useState(readLocation)

  useEffect(() => {
    const updateLocation = () => setLocation(readLocation())
    window.addEventListener('hashchange', updateLocation)
    return () => window.removeEventListener('hashchange', updateLocation)
  }, [])

  return (
    <div className="app-shell">
      <Header />
      {location.path === '/catalogo' ? (
        <CatalogPage institution={location.institution} />
      ) : location.path.startsWith('/atividade/') ? (
        <ActivityDetailPage id={location.path.split('/')[2]} />
      ) : location.path.startsWith('/admin') ? (
        <AdminPlaceholder />
      ) : (
        <HomePage />
      )}
      <Footer />
    </div>
  )
}

export default App
