import { useEffect, useState } from 'react'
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

  return (
    <main className="catalog-page page-width">
      <a className="back-link" href="#/">← Voltar ao início</a>
      <div className="catalog-heading">
        <p className="eyebrow">PORTFÓLIO · {selectedInstitution.toUpperCase()}</p>
        <h1>{selectedInstitution === 'Todas' ? 'Todas as atividades' : `Projetos do ${selectedInstitution}`}</h1>
        <p>Escolha uma categoria para encontrar o que você quer explorar.</p>
      </div>
      <div className="catalog-placeholder">
        <span className="placeholder-mark" aria-hidden="true">✳</span>
        <h2>Seu próximo projeto está por aqui.</h2>
        <p>As categorias e atividades serão organizadas nesta coleção.</p>
      </div>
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
