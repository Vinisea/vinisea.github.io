import { useEffect, useState } from 'react'
import {
  getActivities,
  getActivity,
  getCategories,
  createActivity,
  createCategory,
  deleteCategory,
  deleteActivity,
  login,
  registerAccount,
  resolveImageUrl,
  updateActivity,
  updateCategory,
} from './api'
import {
  addSessionListener,
  clearSession,
  getSessionName,
  hasSession,
  saveSession,
} from './session'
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

function Header({ authenticated, onLogout }) {
  return (
    <header className="site-header">
      <a className="brand" href="#/" aria-label="Meu Portfólio, página inicial">
        <span className="brand-mark" aria-hidden="true">v.</span>
        <span>Meu Portfólio</span>
      </a>
      {authenticated ? (
        <div className="header-actions">
          <a className="admin-link" href="#/admin">Painel administrativo <span aria-hidden="true">↗</span></a>
          <button className="logout-button" type="button" onClick={onLogout}>Sair</button>
        </div>
      ) : (
        <a className="admin-link" href="#/admin/login">
          Acesso administrativo <span aria-hidden="true">↗</span>
        </a>
      )}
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

function PasswordField({ id, label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className="password-input">
        <input
          autoComplete={autoComplete}
          id={id}
          minLength={id === 'password' ? 8 : undefined}
          onChange={onChange}
          required
          type={visible ? 'text' : 'password'}
          value={value}
        />
        <button
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setVisible(!visible)}
          type="button"
        >
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
    </div>
  )
}

function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isRegister && password !== confirmPassword) {
      setError('As senhas não correspondem.')
      return
    }

    setSubmitting(true)

    try {
      const session = isRegister
        ? await registerAccount({ nome: name, email, senha: password, verificarSenha: confirmPassword })
        : await login({ email, senha: password })

      saveSession(session)
      window.location.hash = '#/admin'
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível concluir o acesso.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page page-width">
      <section className="auth-card">
        <a className="back-link" href="#/">← Voltar ao portfólio</a>
        <p className="eyebrow">{isRegister ? 'CONFIGURAÇÃO INICIAL' : 'ÁREA RESTRITA'}</p>
        <h1>{isRegister ? 'Criar conta de administrador' : 'Boas-vindas de volta.'}</h1>
        <p className="auth-description">
          {isRegister
            ? 'Cadastre a conta que será usada para gerenciar seu portfólio.'
            : 'Entre para cuidar das atividades e categorias do seu portfólio.'}
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-field">
              <label htmlFor="name">Nome</label>
              <input
                autoComplete="name"
                id="name"
                maxLength={100}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </div>
          )}
          <div className="form-field">
            <label htmlFor="email">E-mail</label>
            <input
              autoComplete="email"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>
          <PasswordField
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            id="password"
            label="Senha"
            onChange={(event) => setPassword(event.target.value)}
            value={password}
          />
          {isRegister && (
            <PasswordField
              autoComplete="new-password"
              id="confirm-password"
              label="Confirme a senha"
              onChange={(event) => setConfirmPassword(event.target.value)}
              value={confirmPassword}
            />
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark auth-submit" disabled={submitting} type="submit">
            {submitting ? 'Aguarde…' : isRegister ? 'Criar conta' : 'Entrar'}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? 'Já tem uma conta?' : 'Primeiro acesso?'}
          {' '}
          <a href={isRegister ? '#/admin/login' : '#/admin/cadastro'}>
            {isRegister ? 'Entrar' : 'Criar a conta inicial'}
          </a>
        </p>
      </section>
    </main>
  )
}

function getTodayString() {
  const date = new Date()
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 10)
}

function AdminActivityList() {
  const [activities, setActivities] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [selectedInstitution, setSelectedInstitution] = useState('Todas')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(
    () => window.sessionStorage.getItem('portfolio-activity-feedback') || '',
  )
  const pageSize = 8

  useEffect(() => {
    let active = true

    Promise.all([getActivities(), getCategories()])
      .then(([activityData, categoryData]) => {
        if (!active) return
        setActivities(activityData)
        setCategories(categoryData)
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar as atividades.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    window.sessionStorage.removeItem('portfolio-activity-feedback')
  }, [])

  const matchingActivities = activities.filter((activity) => {
    const matchesCategory = selectedCategory === 'Todas'
      || String(activity.id_categoria) === selectedCategory
    const matchesInstitution = selectedInstitution === 'Todas'
      || activity.instituicao === selectedInstitution
    const searchText = `${activity.titulo} ${activity.categoria?.nome || ''}`.toLowerCase()

    return matchesCategory
      && matchesInstitution
      && searchText.includes(search.trim().toLowerCase())
  })
  const totalPages = Math.max(1, Math.ceil(matchingActivities.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visibleActivities = matchingActivities.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  async function handleDelete(activity) {
    if (!window.confirm(`Excluir "${activity.titulo}"? Essa ação não pode ser desfeita.`)) return

    setDeletingId(activity.id_atividade)
    setError('')

    try {
      await deleteActivity(activity.id_atividade)
      setActivities((current) => current.filter((item) => item.id_atividade !== activity.id_atividade))
      setNotice('Atividade excluída com sucesso.')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível excluir a atividade.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="admin-page page-width">
      <a className="back-link" href="#/admin">← Voltar ao painel</a>
      <div className="admin-heading admin-list-heading">
        <p className="eyebrow">CONTEÚDO DO PORTFÓLIO</p>
        <h1>Atividades cadastradas</h1>
        <p>Busque, filtre, edite ou remova atividades do seu portfólio.</p>
      </div>
      <div className="admin-list-toolbar">
        <label className="search-field">
          <span className="visually-hidden">Buscar atividade</span>
          <input
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Buscar atividade"
            type="search"
            value={search}
          />
        </label>
        <label className="toolbar-select">
          <span className="visually-hidden">Filtrar por categoria</span>
          <select
            onChange={(event) => {
              setSelectedCategory(event.target.value)
              setPage(1)
            }}
            value={selectedCategory}
          >
            <option value="Todas">Todas as categorias</option>
            {categories.map((category) => (
              <option key={category.id_categoria} value={String(category.id_categoria)}>{category.nome}</option>
            ))}
          </select>
        </label>
        <label className="toolbar-select">
          <span className="visually-hidden">Filtrar por instituição</span>
          <select
            onChange={(event) => {
              setSelectedInstitution(event.target.value)
              setPage(1)
            }}
            value={selectedInstitution}
          >
            <option value="Todas">Todas as instituições</option>
            <option value="SESI">SESI</option>
            <option value="SENAI">SENAI</option>
          </select>
        </label>
        <a className="button button-dark" href="#/admin/atividades/nova">＋ Nova atividade</a>
      </div>
      {notice && <p className="form-success" role="status">{notice}</p>}
      {error && <p className="form-error" role="alert">Não foi possível concluir a operação: {error}</p>}
      {loading ? (
        <p className="catalog-message" role="status">Carregando atividades…</p>
      ) : matchingActivities.length ? (
        <>
          <div className="table-wrap">
            <table className="activity-table">
              <thead>
                <tr>
                  <th scope="col">Área</th>
                  <th scope="col">Atividade</th>
                  <th scope="col">Instituição</th>
                  <th scope="col">Data</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {visibleActivities.map((activity) => (
                  <tr key={activity.id_atividade}>
                    <td>{activity.categoria?.nome || 'Sem categoria'}</td>
                    <td>{activity.titulo}</td>
                    <td>{activity.instituicao}</td>
                    <td>{formatDate(activity.dataEntrega)}</td>
                    <td>
                      <div className="table-actions">
                        <a className="small-action" href={`#/admin/atividades/${activity.id_atividade}`}>Editar</a>
                        <button
                          className="small-action small-action-danger"
                          disabled={deletingId === activity.id_atividade}
                          onClick={() => handleDelete(activity)}
                          type="button"
                        >
                          {deletingId === activity.id_atividade ? 'Excluindo…' : 'Excluir'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            <span>
              Mostrando {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, matchingActivities.length)} de {matchingActivities.length} atividades
            </span>
            <div className="pagination-actions">
              <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} type="button">← Anterior</button>
              <span>{currentPage} / {totalPages}</span>
              <button disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} type="button">Próxima →</button>
            </div>
          </div>
        </>
      ) : (
        <div className="catalog-message catalog-empty">
          <span className="placeholder-mark" aria-hidden="true">✳</span>
          <h2>{activities.length ? 'Nenhuma atividade encontrada.' : 'Seu portfólio ainda está vazio.'}</h2>
          <p>{activities.length ? 'Ajuste os filtros ou a busca.' : 'Crie a primeira atividade para começar a compartilhar seus projetos.'}</p>
        </div>
      )}
    </main>
  )
}

function ActivityForm({ activityId }) {
  const isEditing = Boolean(activityId)
  const [categories, setCategories] = useState([])
  const [fields, setFields] = useState({
    titulo: '',
    descricao: '',
    tecnologias: '',
    instituicao: 'SENAI',
    habilidades: '',
    dataEntrega: getTodayString(),
    id_categoria: '',
  })
  const [activity, setActivity] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [existingImageError, setExistingImageError] = useState(false)
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const activityRequest = activityId ? getActivity(activityId) : Promise.resolve(null)
    Promise.all([getCategories(), activityRequest])
      .then(([categoryData, activityData]) => {
        if (!active) return
        setCategories(categoryData)
        if (activityData) {
          setActivity(activityData)
          setFields({
            titulo: activityData.titulo || '',
            descricao: activityData.descricao || '',
            tecnologias: activityData.tecnologias || '',
            instituicao: activityData.instituicao || 'SENAI',
            habilidades: activityData.habilidades || '',
            dataEntrega: activityData.dataEntrega || getTodayString(),
            id_categoria: String(activityData.id_categoria || ''),
          })
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar os dados da atividade.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [activityId])

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function updateField(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
  }

  function chooseImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Escolha uma imagem PNG, JPEG ou WebP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 5 MB.')
      return
    }

    setError('')
    setPreviewUrl(URL.createObjectURL(file))
    setImageFile(file)
    setExistingImageError(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!isEditing && !imageFile) {
      setError('Adicione uma imagem para cadastrar a atividade.')
      return
    }

    const formData = new FormData()
    Object.entries(fields).forEach(([name, value]) => {
      if (name !== 'tecnologias' || value.trim()) {
        formData.append(name, value.trim())
      }
    })
    if (imageFile) formData.append('imagem', imageFile)

    setSaving(true)

    try {
      if (isEditing) {
        await updateActivity(activityId, formData)
      } else {
        await createActivity(formData)
      }

      window.sessionStorage.setItem(
        'portfolio-activity-feedback',
        isEditing ? 'Atividade atualizada com sucesso.' : 'Atividade criada com sucesso.',
      )
      window.location.hash = '#/admin/atividades'
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível salvar a atividade.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <main className="admin-page page-width"><p className="catalog-message" role="status">Carregando dados da atividade…</p></main>
  }

  if (error && isEditing && !activity) {
    return (
      <main className="admin-page page-width">
        <a className="back-link" href="#/admin/atividades">← Voltar às atividades</a>
        <p className="form-error" role="alert">Não foi possível abrir esta atividade: {error}</p>
      </main>
    )
  }

  return (
    <main className="admin-page page-width">
      <a className="back-link" href="#/admin/atividades">← Voltar às atividades</a>
      <div className="admin-heading admin-list-heading">
        <p className="eyebrow">{isEditing ? 'ATUALIZE SEU PORTFÓLIO' : 'NOVO PROJETO'}</p>
        <h1>{isEditing ? 'Editar atividade' : 'Cadastrar atividade'}</h1>
        <p>{isEditing ? 'Atualize os dados e mantenha seu conteúdo organizado.' : 'Conte um pouco sobre o que você desenvolveu e aprendeu.'}</p>
      </div>

      {categories.length === 0 && (
        <p className="form-error" role="alert">
          Cadastre uma categoria antes de criar atividades. <a href="#/admin/categorias">Gerenciar categorias</a>
        </p>
      )}

      <form className="activity-form" onSubmit={handleSubmit}>
        <div className="activity-form-main">
          <div className="form-field">
            <label htmlFor="titulo">Título da atividade</label>
            <input id="titulo" maxLength={150} minLength={4} name="titulo" onChange={updateField} required value={fields.titulo} />
          </div>
          <div className="form-field">
            <label htmlFor="descricao">Descrição</label>
            <textarea id="descricao" name="descricao" onChange={updateField} required rows={5} value={fields.descricao} />
          </div>
          <div className="form-field">
            <label htmlFor="tecnologias">Tecnologias</label>
            <input id="tecnologias" maxLength={40} minLength={2} name="tecnologias" onChange={updateField} value={fields.tecnologias} />
            <span className="field-hint">Opcional · até 40 caracteres</span>
          </div>
        </div>
        <div className="activity-form-side">
          <div className="image-upload-card">
            <div className="image-preview">
              {previewUrl ? (
                <img alt="Prévia da nova imagem" src={previewUrl} />
              ) : activity?.img_url && !existingImageError ? (
                <img
                  alt="Imagem atual da atividade"
                  onError={() => setExistingImageError(true)}
                  src={resolveImageUrl(activity.img_url)}
                />
              ) : (
                <div className="upload-placeholder"><span aria-hidden="true">＋</span><span>Adicionar uma imagem</span></div>
              )}
            </div>
            <label className="file-picker">
              <input accept="image/png,image/jpeg,image/webp" onChange={chooseImage} type="file" />
              <span>{imageFile ? 'Trocar imagem' : activity?.img_url ? 'Trocar imagem' : 'Escolher imagem'}</span>
            </label>
            <span className="field-hint">PNG, JPEG ou WebP · até 5 MB {isEditing && '· opcional'}</span>
          </div>
          <div className="form-field">
            <label htmlFor="dataEntrega">Data da atividade</label>
            <input id="dataEntrega" max={getTodayString()} name="dataEntrega" onChange={updateField} required type="date" value={fields.dataEntrega} />
          </div>
          <div className="form-field">
            <label htmlFor="instituicao">Instituição</label>
            <select id="instituicao" name="instituicao" onChange={updateField} required value={fields.instituicao}>
              <option value="SESI">SESI</option>
              <option value="SENAI">SENAI</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="id_categoria">Área de conhecimento</label>
            <select id="id_categoria" name="id_categoria" onChange={updateField} required value={fields.id_categoria}>
              <option disabled value="">Selecione uma categoria</option>
              {categories.map((category) => (
                <option key={category.id_categoria} value={String(category.id_categoria)}>{category.nome}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="habilidades">Habilidades</label>
            <input id="habilidades" maxLength={15} minLength={2} name="habilidades" onChange={updateField} required value={fields.habilidades} />
            <span className="field-hint">De 2 a 15 caracteres, conforme a validação da API</span>
          </div>
        </div>
        {error && <p className="form-error activity-form-error" role="alert">{error}</p>}
        <div className="activity-form-footer">
          <p>As alterações serão refletidas no portfólio após salvar.</p>
          <div>
            <a className="button button-light" href="#/admin/atividades">Cancelar</a>
            <button className="button button-dark" disabled={saving || categories.length === 0} type="submit">
              {saving ? 'Salvando…' : isEditing ? 'Salvar alterações' : 'Criar atividade'}
            </button>
          </div>
        </div>
      </form>
    </main>
  )
}

function AdminCategoryManager() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true

    getCategories()
      .then((categoryData) => {
        if (active) setCategories(categoryData)
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar as categorias.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function resetForm() {
    setEditingId(null)
    setName('')
    setDescription('')
    setError('')
  }

  function startEditing(category) {
    setEditingId(category.id_categoria)
    setName(category.nome)
    setDescription(category.descricao || '')
    setError('')
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    const formattedName = name.trim()
    if (formattedName.length < 2 || formattedName.length > 100) {
      setError('O nome da categoria deve ter entre 2 e 100 caracteres.')
      return
    }
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/.test(formattedName)) {
      setError('O nome da categoria deve conter apenas letras e espaços.')
      return
    }
    if (description.trim().length > 200) {
      setError('A descrição pode conter até 200 caracteres.')
      return
    }

    setSaving(true)

    try {
      const payload = { nome: formattedName, descricao: description.trim() }
      if (editingId) {
        const response = await updateCategory(editingId, payload)
        setCategories((current) => current.map((category) => (
          category.id_categoria === editingId ? response.categoria : category
        )))
        setNotice('Categoria atualizada com sucesso.')
      } else {
        const response = await createCategory(payload)
        setCategories((current) => [...current, response.categoria])
        setNotice('Categoria criada com sucesso.')
      }

      resetForm()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível salvar a categoria.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Excluir a categoria "${category.nome}"? Essa ação não pode ser desfeita.`)) return

    setDeletingId(category.id_categoria)
    setError('')
    setNotice('')

    try {
      await deleteCategory(category.id_categoria)
      setCategories((current) => current.filter((item) => item.id_categoria !== category.id_categoria))
      if (editingId === category.id_categoria) resetForm()
      setNotice('Categoria excluída com sucesso.')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível excluir a categoria.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="admin-page page-width">
      <a className="back-link" href="#/admin">← Voltar ao painel</a>
      <div className="admin-heading admin-list-heading">
        <p className="eyebrow">ORGANIZAÇÃO DO PORTFÓLIO</p>
        <h1>Áreas de conhecimento</h1>
        <p>Crie categorias para agrupar atividades e facilitar a exploração dos projetos.</p>
      </div>
      {notice && <p className="form-success" role="status">{notice}</p>}
      {error && <p className="form-error category-error" role="alert">{error}</p>}
      <div className="category-management-layout">
        <form className="category-form" onSubmit={handleSubmit}>
          <p className="eyebrow">{editingId ? 'ATUALIZE UMA ÁREA' : 'NOVA ÁREA'}</p>
          <h2>{editingId ? 'Editar categoria' : 'Criar categoria'}</h2>
          <div className="form-field">
            <label htmlFor="category-name">Nome</label>
            <input
              autoComplete="off"
              id="category-name"
              maxLength={100}
              minLength={2}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
            <span className="field-hint">Use letras e espaços, entre 2 e 100 caracteres.</span>
          </div>
          <div className="form-field">
            <label htmlFor="category-description">Descrição <span>(opcional)</span></label>
            <textarea
              id="category-description"
              maxLength={200}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              value={description}
            />
            <span className="field-hint">{description.length}/200 caracteres</span>
          </div>
          <div className="category-form-actions">
            {editingId && <button className="button button-light" onClick={resetForm} type="button">Cancelar</button>}
            <button className="button button-dark" disabled={saving} type="submit">
              {saving ? 'Salvando…' : editingId ? 'Salvar alterações' : 'Criar categoria'}
            </button>
          </div>
        </form>

        <section className="category-list" aria-labelledby="category-list-heading">
          <div className="category-list-heading">
            <div>
              <p className="eyebrow">CATEGORIAS CADASTRADAS</p>
              <h2 id="category-list-heading">Suas áreas</h2>
            </div>
            <span className="category-count">{categories.length}</span>
          </div>
          {loading ? (
            <p className="catalog-message" role="status">Carregando categorias…</p>
          ) : categories.length ? (
            <div className="category-card-list">
              {categories.map((category) => (
                <article className="category-management-card" key={category.id_categoria}>
                  <div>
                    <h3>{category.nome}</h3>
                    <p>{category.descricao || 'Sem descrição adicional.'}</p>
                  </div>
                  <div className="category-card-actions">
                    <button
                      aria-label={`Editar ${category.nome}`}
                      className="small-action"
                      onClick={() => startEditing(category)}
                      type="button"
                    >
                      Editar
                    </button>
                    <button
                      className="small-action small-action-danger"
                      disabled={deletingId === category.id_categoria}
                      onClick={() => handleDelete(category)}
                      type="button"
                    >
                      {deletingId === category.id_categoria ? 'Excluindo…' : 'Excluir'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="catalog-message catalog-empty">
              <span className="placeholder-mark" aria-hidden="true">✳</span>
              <h2>Comece pela primeira categoria.</h2>
              <p>Ela ficará disponível para filtrar atividades no portfólio.</p>
            </div>
          )}
          <p className="category-delete-hint">
            Uma categoria vinculada a atividades pode não ser removida pela API.
          </p>
        </section>
      </div>
    </main>
  )
}

function AdminDashboard() {
  const [counts, setCounts] = useState({ activities: null, categories: null })
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([getActivities(), getCategories()])
      .then(([activities, categories]) => {
        if (active) setCounts({ activities: activities.length, categories: categories.length })
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Não foi possível carregar o resumo.')
        }
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main className="admin-page page-width">
      <div className="admin-heading">
        <p className="eyebrow">ESPAÇO DO CRIADOR</p>
        <h1>Painel administrativo</h1>
        <p>Olá, {getSessionName()}. Gerencie o conteúdo do seu portfólio em um só lugar.</p>
      </div>
      <section className="dashboard-stats" aria-label="Resumo do portfólio">
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">◷</span>
          <strong>{counts.activities ?? '—'}</strong>
          <span>atividades cadastradas</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">◈</span>
          <strong>{counts.categories ?? '—'}</strong>
          <span>categorias cadastradas</span>
        </article>
      </section>
      {error && <p className="form-error" role="alert">Não foi possível atualizar o resumo: {error}</p>}
      <section className="admin-actions" aria-label="Ações administrativas">
        <a className="admin-action-card" href="#/admin/atividades/nova">
          <span className="admin-action-icon" aria-hidden="true">＋</span>
          <span className="admin-action-copy">
            <strong>Criar atividade</strong>
            <span>Compartilhe um novo projeto ou aprendizado.</span>
          </span>
          <span className="institution-arrow" aria-hidden="true">↗</span>
        </a>
        <a className="admin-action-card" href="#/admin/atividades">
          <span className="admin-action-icon" aria-hidden="true">✎</span>
          <span className="admin-action-copy">
            <strong>Editar atividades</strong>
            <span>Atualize projetos já publicados no portfólio.</span>
          </span>
          <span className="institution-arrow" aria-hidden="true">↗</span>
        </a>
        <a className="admin-action-card" href="#/admin/categorias">
          <span className="admin-action-icon" aria-hidden="true">▦</span>
          <span className="admin-action-copy">
            <strong>Gerenciar categorias</strong>
            <span>Organize as áreas de conhecimento do portfólio.</span>
          </span>
          <span className="institution-arrow" aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  )
}

function App() {
  const [location, setLocation] = useState(readLocation)
  const [authenticated, setAuthenticated] = useState(hasSession)

  useEffect(() => {
    const updateLocation = () => setLocation(readLocation())
    window.addEventListener('hashchange', updateLocation)
    return () => window.removeEventListener('hashchange', updateLocation)
  }, [])

  useEffect(() => addSessionListener(() => setAuthenticated(hasSession())), [])

  const isRegisterPage = location.path === '/admin/cadastro'
  const adminPage = location.path.startsWith('/admin')

  return (
    <div className="app-shell">
      <Header
        authenticated={authenticated}
        onLogout={() => {
          clearSession()
          window.location.hash = '#/'
        }}
      />
      {adminPage && !authenticated && !isRegisterPage ? (
        <AuthPage mode="login" />
      ) : adminPage && !authenticated && isRegisterPage ? (
        <AuthPage mode="register" />
      ) : location.path === '/admin/atividades' ? (
        <AdminActivityList />
      ) : location.path === '/admin/atividades/nova' ? (
        <ActivityForm />
      ) : location.path.startsWith('/admin/atividades/') ? (
        <ActivityForm activityId={location.path.split('/')[3]} />
      ) : location.path === '/admin/categorias' ? (
        <AdminCategoryManager />
      ) : adminPage ? (
        <AdminDashboard />
      ) : location.path === '/catalogo' ? (
        <CatalogPage institution={location.institution} />
      ) : location.path.startsWith('/atividade/') ? (
        <ActivityDetailPage id={location.path.split('/')[2]} />
      ) : (
        <HomePage />
      )}
      <Footer />
    </div>
  )
}

export default App
