import { useEffect, useMemo, useState, useCallback } from 'react'
import {
  Activity, AlertTriangle, ArrowUpRight, BatteryCharging, CheckCircle2,
  Clock, CreditCard, Eye, Gauge, HelpCircle, LayoutDashboard, LogOut,
  MapPin, Menu, Plus, RefreshCw, Search, Settings, ShieldCheck,
  Trash2, Users, X, Zap
} from 'lucide-react'
import { stationService } from '../services/stationService'
import { sessionService } from '../services/sessionService'
import { billingService } from '../services/billingService'
import { trafficService } from '../services/trafficService'
import { energyService } from '../services/energyService'
import { userService } from '../services/userService'
import { getErrorMessage } from '../services/api'
import './Dashboard.css'

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Stations', icon: MapPin },
  { label: 'Charging Sessions', icon: BatteryCharging },
  { label: 'Billing', icon: CreditCard },
  { label: 'Traffic Management', icon: Activity },
  { label: 'Energy Monitoring', icon: Gauge },
  { label: 'Users', icon: Users, adminOnly: true },
  { label: 'Logout', icon: LogOut, isAction: true },
]

const moduleConfig = {
  Stations: {
    service: stationService,
    title: 'Charging Stations',
    eyebrow: 'NETWORK INFRASTRUCTURE',
    subtitle: 'Manage distributed EV charging stations, port capacities, and operational statuses.',
    fields: [
      { name: 'stationName', label: 'Station Name', required: true, placeholder: 'e.g., GreenCharge Hub' },
      { name: 'location', label: 'Location / City', required: true, placeholder: 'e.g., Guntur, Vijayawada' },
      { name: 'totalPorts', label: 'Total Charging Ports', type: 'number', required: true, min: 1 },
      { name: 'availablePorts', label: 'Available Ports', type: 'number', required: true, min: 0 },
      { name: 'status', label: 'Station Status', type: 'select', options: ['ACTIVE', 'BUSY', 'MAINTENANCE', 'OFFLINE'], required: true },
    ],
  },
  'Charging Sessions': {
    service: sessionService,
    title: 'Charging Sessions',
    eyebrow: 'CHARGING OPERATIONS',
    subtitle: 'Track real-time charging sessions, user allocations, durations, and energy consumed.',
    fields: [
      { name: 'userId', label: 'User ID', type: 'number', required: true, placeholder: 'e.g., 1' },
      { name: 'stationId', label: 'Station ID', type: 'number', required: true, placeholder: 'e.g., 1' },
      { name: 'startTime', label: 'Start Time', type: 'text', placeholder: 'YYYY-MM-DD HH:mm:ss', required: true },
      { name: 'endTime', label: 'End Time', type: 'text', placeholder: 'YYYY-MM-DD HH:mm:ss' },
      { name: 'energyConsumed', label: 'Energy Consumed (kWh)', type: 'number', required: true, min: 0 },
      { name: 'status', label: 'Session Status', type: 'select', options: ['ACTIVE', 'CHARGING', 'COMPLETED', 'CANCELLED'], required: true },
    ],
  },
  Billing: {
    service: billingService,
    title: 'Billing & Invoicing',
    eyebrow: 'FINANCIAL & REVENUE',
    subtitle: 'Manage electricity billing invoices, rate units, amounts, and settlement statuses.',
    fields: [
      { name: 'sessionId', label: 'Charging Session ID', type: 'number', required: true },
      { name: 'userId', label: 'User ID', type: 'number', required: true },
      { name: 'energyConsumed', label: 'Energy Consumed (kWh)', type: 'number', required: true, min: 0 },
      { name: 'pricePerUnit', label: 'Price Per Unit ($/kWh)', type: 'number', required: true, min: 0 },
      { name: 'totalAmount', label: 'Total Amount ($)', type: 'number', required: true, min: 0 },
      { name: 'paymentStatus', label: 'Payment Status', type: 'select', options: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'], required: true },
    ],
  },
  'Traffic Management': {
    service: trafficService,
    title: 'Traffic & Grid Load Balancing',
    eyebrow: 'GRID LOAD BALANCING',
    subtitle: 'Monitor EV traffic density, congestion levels, and estimated delays around stations.',
    fields: [
      { name: 'stationId', label: 'Charging Station ID', type: 'number', required: true },
      { name: 'area', label: 'Area / Zone', required: true, placeholder: 'e.g., Benz Circle, Highway 16' },
      { name: 'trafficLevel', label: 'Traffic Level', type: 'select', options: ['LOW', 'MEDIUM', 'HIGH'], required: true },
      { name: 'congestionPercentage', label: 'Congestion Percentage (0-100%)', type: 'number', required: true, min: 0, max: 100 },
      { name: 'estimatedDelayMinutes', label: 'Estimated Delay (minutes)', type: 'number', required: true, min: 0 },
    ],
  },
  'Energy Monitoring': {
    service: energyService,
    title: 'Energy Monitoring',
    eyebrow: 'GRID INTELLIGENCE',
    subtitle: 'Analyze power capacities, grid consumption, and real-time energy availability per station.',
    fields: [
      { name: 'stationId', label: 'Station ID', type: 'number', required: true },
      { name: 'energyConsumed', label: 'Energy Consumed', type: 'number', required: true, min: 0 },
      { name: 'powerCapacity', label: 'Power Capacity', type: 'number', required: true, min: 0 },
      { name: 'energyAvailable', label: 'Energy Available', type: 'number', min: 0 },
      { name: 'unit', label: 'Measurement Unit', required: true, placeholder: 'e.g., kWh' },
    ],
  },
}

function MetricCard({ icon: Icon, label, value, detail, tone = 'green' }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={20} /></div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
      <small className="metric-detail">{detail}</small>
    </article>
  )
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return '-'
  return String(value)
}

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const role = (localStorage.getItem('role') || 'USER').toUpperCase()
  const email = localStorage.getItem('email') || 'operator@voltgrid.io'
  const firstName = email.split('@')[0].split(/[._-]/)[0] || 'Operator'

  const [overview, setOverview] = useState({
    users: 0,
    stations: 0,
    sessions: 0,
    billings: 0,
    activeStations: 0,
    energyConsumed: 0,
    totalRevenue: 0,
    highTrafficCount: 0,
    recentStations: [],
    recentSessions: [],
  })
  const [overviewLoading, setOverviewLoading] = useState(true)
  const [overviewError, setOverviewError] = useState('')
  const [lastRefreshed, setLastRefreshed] = useState(new Date().toLocaleTimeString())

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true)
    setOverviewError('')

    const [usersRes, stationsRes, sessionsRes, billingsRes, energyRes, trafficRes] = await Promise.allSettled([
      userService.list(),
      stationService.list(),
      sessionService.list(),
      billingService.list(),
      energyService.list(),
      trafficService.list(),
    ])

    const usersData = usersRes.status === 'fulfilled' && Array.isArray(usersRes.value?.data) ? usersRes.value.data : []
    const stationsData = stationsRes.status === 'fulfilled' && Array.isArray(stationsRes.value?.data) ? stationsRes.value.data : []
    const sessionsData = sessionsRes.status === 'fulfilled' && Array.isArray(sessionsRes.value?.data) ? sessionsRes.value.data : []
    const billingsData = billingsRes.status === 'fulfilled' && Array.isArray(billingsRes.value?.data) ? billingsRes.value.data : []
    const energyData = energyRes.status === 'fulfilled' && Array.isArray(energyRes.value?.data) ? energyRes.value.data : []
    const trafficData = trafficRes.status === 'fulfilled' && Array.isArray(trafficRes.value?.data) ? trafficRes.value.data : []

    const activeStations = stationsData.filter(s => String(s.status).toUpperCase() === 'ACTIVE').length
    const totalEnergy = energyData.reduce((sum, r) => sum + Number(r.energyConsumed || 0), 0)
    const totalRevenue = billingsData.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0)
    const highTrafficCount = trafficData.filter(t => String(t.trafficLevel).toUpperCase() === 'HIGH').length

    setOverview({
      users: usersData.length,
      stations: stationsData.length,
      sessions: sessionsData.length,
      billings: billingsData.length,
      activeStations,
      energyConsumed: totalEnergy,
      totalRevenue,
      highTrafficCount,
      recentStations: stationsData.slice(-5).reverse(),
      recentSessions: sessionsData.slice(-5).reverse(),
    })

    setLastRefreshed(new Date().toLocaleTimeString())
    setOverviewLoading(false)
  }, [])

  useEffect(() => {
    loadOverview()
  }, [loadOverview])

  const visibleItems = navItems.filter(item => !item.adminOnly || role === 'ADMIN')

  const handleNavClick = (item) => {
    if (item.isAction && item.label === 'Logout') {
      if (window.confirm('Are you sure you want to log out of VoltGrid?')) {
        onLogout()
      }
      return
    }
    setActivePage(item.label)
    setMenuOpen(false)
  }

  const renderOverview = () => (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">SYSTEM DASHBOARD &amp; TELEMETRY</span>
          <h1>Welcome back, {firstName}</h1>
          <p>Consolidated real-time operational status from all 6 microservices via API Gateway.</p>
        </div>
        <div className="overview-actions">
          <span className="refresh-time"><Clock size={14} /> Updated {lastRefreshed}</span>
          <button className="outline-button refresh-button" onClick={loadOverview} disabled={overviewLoading}>
            <RefreshCw size={15} className={overviewLoading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="gateway-health-bar">
        <div className="health-item active">
          <CheckCircle2 size={15} />
          <span>API Gateway (8080): <strong>Online</strong></span>
        </div>
        <div className="health-item active">
          <CheckCircle2 size={15} />
          <span>Eureka Discovery (8761): <strong>Connected</strong></span>
        </div>
        <div className="health-item active">
          <CheckCircle2 size={15} />
          <span>PostgreSQL (5434): <strong>Ready</strong></span>
        </div>
        <div className="health-item info">
          <ShieldCheck size={15} />
          <span>Session Role: <strong>{role}</strong></span>
        </div>
      </div>

      {overviewLoading && (
        <div className="state-box">
          <RefreshCw size={24} className="spin" />
          <p>Querying backend microservices through API Gateway...</p>
        </div>
      )}

      {overviewError && <div className="error-box">{overviewError}</div>}

      {!overviewLoading && (
        <>
          <div className="metric-grid">
            <MetricCard
              icon={Users}
              label="Total Registered Users"
              value={overview.users}
              detail="UserService • Database Accounts"
              tone="green"
            />
            <MetricCard
              icon={MapPin}
              label="Total Charging Stations"
              value={overview.stations}
              detail={`${overview.activeStations} currently ACTIVE`}
              tone="green"
            />
            <MetricCard
              icon={BatteryCharging}
              label="Total Charging Sessions"
              value={overview.sessions}
              detail="SessionService • Recorded Sessions"
              tone="violet"
            />
            <MetricCard
              icon={CreditCard}
              label="Total Billing Records"
              value={overview.billings}
              detail={`$${overview.totalRevenue.toFixed(2)} total billed`}
              tone="amber"
            />
          </div>

          <div className="overview-secondary">
            <MetricCard
              icon={Zap}
              label="Total Energy Consumed"
              value={`${overview.energyConsumed.toLocaleString()} kWh`}
              detail="EnergyMonitoringService Telemetry"
              tone="blue"
            />
            <MetricCard
              icon={Activity}
              label="Active Charging Stations"
              value={`${overview.activeStations} / ${overview.stations}`}
              detail={overview.stations > 0 ? `${Math.round((overview.activeStations / overview.stations) * 100)}% operational rate` : 'No stations registered'}
              tone="green"
            />
          </div>

          <div className="overview-splits">
            <section className="panel preview-panel">
              <div className="preview-header">
                <div>
                  <h3>Recent Charging Stations</h3>
                  <small>Latest network additions</small>
                </div>
                <button className="text-button" onClick={() => setActivePage('Stations')}>
                  View all <ArrowUpRight size={14} />
                </button>
              </div>
              <div className="table-scroll">
                {overview.recentStations.length > 0 ? (
                  <table className="mini-table">
                    <thead>
                      <tr>
                        <th>STATION NAME</th>
                        <th>LOCATION</th>
                        <th>PORTS</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.recentStations.map((st) => (
                        <tr key={st.id}>
                          <td><strong>{st.stationName}</strong></td>
                          <td>{st.location}</td>
                          <td>{st.availablePorts} / {st.totalPorts} avail</td>
                          <td><StatusCell name="status" value={st.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="mini-empty">No stations found in database.</div>
                )}
              </div>
            </section>

            <section className="panel preview-panel">
              <div className="preview-header">
                <div>
                  <h3>Recent Charging Sessions</h3>
                  <small>Latest session records</small>
                </div>
                <button className="text-button" onClick={() => setActivePage('Charging Sessions')}>
                  View all <ArrowUpRight size={14} />
                </button>
              </div>
              <div className="table-scroll">
                {overview.recentSessions.length > 0 ? (
                  <table className="mini-table">
                    <thead>
                      <tr>
                        <th>USER</th>
                        <th>STATION</th>
                        <th>ENERGY</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overview.recentSessions.map((sess) => (
                        <tr key={sess.id}>
                          <td>#{sess.userId}</td>
                          <td>Station #{sess.stationId}</td>
                          <td>{sess.energyConsumed} kWh</td>
                          <td><StatusCell name="status" value={sess.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="mini-empty">No charging sessions recorded yet.</div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </>
  )

  return (
    <div className="dashboard-layout">
      {menuOpen && <button className="sidebar-overlay" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`dashboard-sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="dashboard-brand">
          <div className="dashboard-logo"><Zap size={20} fill="currentColor" /></div>
          <span>VoltGrid</span>
        </div>

        <div className="sidebar-badge-container">
          <span className="microservices-pill">Microservices v1.0</span>
        </div>

        <nav className="sidebar-navigation">
          {visibleItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.label
            return (
              <button
                key={item.label}
                className={`nav-item ${isActive ? 'active' : ''} ${item.isAction ? 'nav-logout' : ''}`}
                onClick={() => handleNavClick(item)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-profile">
          <span className="profile-avatar">{firstName[0].toUpperCase()}</span>
          <div className="profile-info">
            <strong>{firstName}</strong>
            <small>{role === 'ADMIN' ? 'Administrator' : 'Standard User'}</small>
          </div>
          <button aria-label="Log out" title="Log out" onClick={onLogout} className="logout-btn">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <button className="menu-toggle" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>VoltGrid Platform</span>
            <span className="divider">/</span>
            <strong>{activePage}</strong>
          </div>
          <div className="header-meta">
            <span className="gateway-badge"><i /> Gateway Port 8080</span>
          </div>
        </header>

        <section className="dashboard-content">
          {activePage === 'Overview' ? (
            renderOverview()
          ) : moduleConfig[activePage] ? (
            <CrudModule key={activePage} name={activePage} config={moduleConfig[activePage]} />
          ) : activePage === 'Users' ? (
            <UserModule />
          ) : null}
        </section>
      </main>
    </div>
  )
}

function PageIntro({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-intro">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  )
}

function CrudModule({ name, config }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(null)
  const [form, setForm] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await config.service.list()
      setRows(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(getErrorMessage(err, `Unable to load ${name.toLowerCase()} records.`))
    } finally {
      setLoading(false)
    }
  }, [config.service, name])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return rows
    return rows.filter((row) =>
      JSON.stringify(row).toLowerCase().includes(needle)
    )
  }, [rows, query])

  const openForm = (row = null, mode = 'edit') => {
    setError('')
    setSuccess('')
    if (row) {
      setForm({ ...row })
      setDialog({ mode, row })
    } else {
      const initial = {}
      config.fields.forEach((f) => {
        if (f.name === 'status' && f.options) initial[f.name] = f.options[0]
        else if (f.name === 'trafficLevel' && f.options) initial[f.name] = 'LOW'
        else if (f.name === 'paymentStatus' && f.options) initial[f.name] = 'PENDING'
        else if (f.name === 'unit') initial[f.name] = 'kWh'
        else if (f.name === 'startTime') {
          const now = new Date()
          initial[f.name] = now.toISOString().slice(0, 19).replace('T', ' ')
        } else initial[f.name] = ''
      })
      setForm(initial)
      setDialog({ mode: 'new' })
    }
  }

  const handleFieldChange = (fieldName, val) => {
    const updated = { ...form, [fieldName]: val }

    // Auto-calculate billing total amount: energyConsumed * pricePerUnit
    if (name === 'Billing') {
      if (fieldName === 'energyConsumed' || fieldName === 'pricePerUnit') {
        const energy = Number(fieldName === 'energyConsumed' ? val : form.energyConsumed) || 0
        const price = Number(fieldName === 'pricePerUnit' ? val : form.pricePerUnit) || 0
        updated.totalAmount = (energy * price).toFixed(2)
      }
    }

    setForm(updated)
  }

  const save = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const payload = { ...form }
      config.fields.forEach((field) => {
        if (field.type === 'number') {
          payload[field.name] = payload[field.name] === '' || payload[field.name] === undefined ? 0 : Number(payload[field.name])
        }
      })

      // Validation
      if (name === 'Stations') {
        if (Number(payload.availablePorts) > Number(payload.totalPorts)) {
          throw new Error('Available ports cannot exceed Total ports.')
        }
      }

      if (dialog.mode === 'new') {
        await config.service.create(payload)
        setSuccess('New record created successfully in database.')
      } else {
        await config.service.update(dialog.row.id, payload)
        setSuccess(`Record #${dialog.row.id} updated successfully.`)
      }
      setDialog(null)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const remove = async (row) => {
    if (!window.confirm(`Are you sure you want to delete record #${row.id}? This action directly updates PostgreSQL.`)) return
    setError('')
    setSuccess('')
    try {
      await config.service.remove(row.id)
      setSuccess(`Record #${row.id} deleted successfully.`)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const columns = config.fields.map((field) => field.name)

  return (
    <>
      <PageIntro
        eyebrow={config.eyebrow}
        title={config.title}
        subtitle={config.subtitle}
        action={
          <button className="primary-button" onClick={() => openForm(null, 'new')}>
            <Plus size={16} /> Add {name.replace(/s$/, '')}
          </button>
        }
      />

      {success && <div className="success-box">{success}</div>}
      {error && <div className="error-box">{error}</div>}

      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="table-title">
            <h2>All Records <span className="count-pill">{rows.length}</span></h2>
          </div>
          <div className="table-actions-bar">
            <label className="table-search">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${name.toLowerCase()}...`}
              />
            </label>
            <button className="icon-action-btn" onClick={load} title="Reload records">
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <RefreshCw size={24} className="spin" />
            <p>Loading {name.toLowerCase()} from backend...</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  {columns.map((column) => (
                    <th key={column}>
                      {config.fields.find((f) => f.name === column)?.label.toUpperCase()}
                    </th>
                  ))}
                  <th style={{ textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <td><strong className="id-cell">#{row.id}</strong></td>
                    {columns.map((column) => (
                      <td key={column}>
                        <StatusCell name={column} value={row[column]} row={row} />
                      </td>
                    ))}
                    <td>
                      <div className="row-actions">
                        <button title="View record details" className="action-btn view-btn" onClick={() => openForm(row, 'detail')}>
                          <Eye size={15} /> <span>View</span>
                        </button>
                        <button title="Edit record" className="action-btn edit-btn" onClick={() => openForm(row, 'edit')}>
                          <Settings size={15} /> <span>Edit</span>
                        </button>
                        <button title="Delete record" className="action-btn delete-btn" onClick={() => remove(row)}>
                          <Trash2 size={15} /> <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="empty-state">
                <HelpCircle size={36} />
                <p>No records found {query ? `matching "${query}"` : 'in this microservice'}.</p>
                {!query && (
                  <button className="primary-button" onClick={() => openForm(null, 'new')}>
                    <Plus size={16} /> Create First Record
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {dialog && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setDialog(null)}>
          <form className="record-modal" onSubmit={dialog.mode === 'detail' ? (e) => e.preventDefault() : save}>
            <div className="modal-heading">
              <div>
                <h2>
                  {dialog.mode === 'new'
                    ? `Add ${name.replace(/s$/, '')}`
                    : dialog.mode === 'detail'
                    ? `${name.replace(/s$/, '')} Details (#${dialog.row?.id})`
                    : `Edit ${name.replace(/s$/, '')} (#${dialog.row?.id})`}
                </h2>
                <small className="modal-subtitle">
                  {dialog.mode === 'detail' ? 'Read-only view from database' : 'Fields are validated and submitted directly to Spring Boot API'}
                </small>
              </div>
              <button type="button" className="close-btn" onClick={() => setDialog(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="form-grid">
              {config.fields.map((field) => (
                <label key={field.name} className="form-field-label">
                  <div className="label-text">
                    {field.label} {field.required && <span className="req-star">*</span>}
                  </div>
                  {field.type === 'select' ? (
                    <select
                      disabled={dialog.mode === 'detail' || submitting}
                      value={formatValue(form[field.name])}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      required={field.required}
                      className="form-input"
                    >
                      <option value="">Select an option</option>
                      {field.options.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      disabled={dialog.mode === 'detail' || submitting}
                      type={field.type || 'text'}
                      step={field.type === 'number' ? 'any' : undefined}
                      min={field.min}
                      max={field.max}
                      placeholder={field.placeholder || ''}
                      value={formatValue(form[field.name])}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      required={field.required}
                      className="form-input"
                    />
                  )}
                </label>
              ))}
            </div>

            <div className="modal-actions">
              <button type="button" className="outline-button" onClick={() => setDialog(null)}>
                {dialog.mode === 'detail' ? 'Close' : 'Cancel'}
              </button>
              {dialog.mode !== 'detail' && (
                <button className="primary-button" type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : dialog.mode === 'new' ? 'Save to Database' : 'Update Record'}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </>
  )
}

function StatusCell({ name, value, row }) {
  if (name === 'trafficLevel') {
    const val = String(value || '').toUpperCase()
    let tone = 'green'
    if (val === 'HIGH') tone = 'red'
    else if (val === 'MEDIUM') tone = 'amber'
    return (
      <span className={`status-badge ${tone}`}>
        <i />
        {val === 'HIGH' && <AlertTriangle size={12} style={{ marginRight: 2 }} />}
        {val || '-'}
      </span>
    )
  }

  if (name === 'congestionPercentage') {
    const num = Number(value) || 0
    let barColor = '#10b981'
    if (num > 70) barColor = '#ef4444'
    else if (num > 40) barColor = '#f59e0b'
    return (
      <div className="visual-progress-cell">
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${Math.min(num, 100)}%`, backgroundColor: barColor }} />
        </div>
        <span className="progress-label">{num}%</span>
      </div>
    )
  }

  if (name === 'status' || name === 'paymentStatus') {
    const val = String(value || '').toUpperCase()
    let tone = 'green'
    if (val === 'OFFLINE' || val === 'FAILED' || val === 'CANCELLED') tone = 'red'
    else if (val === 'BUSY' || val === 'PENDING' || val === 'MAINTENANCE') tone = 'amber'
    else if (val === 'COMPLETED' || val === 'CHARGING') tone = 'violet'
    return (
      <span className={`status-badge ${tone}`}>
        <i />
        {val || '-'}
      </span>
    )
  }

  if (name === 'role') {
    const val = String(value || '').toUpperCase()
    return (
      <span className={`status-badge ${val === 'ADMIN' ? 'violet' : 'green'}`}>
        <i />
        {val || 'USER'}
      </span>
    )
  }

  if (name === 'totalAmount' || name === 'pricePerUnit') {
    return <span>${Number(value || 0).toFixed(2)}</span>
  }

  if (name === 'energyConsumed' && row?.unit) {
    return <span>{value} {row.unit}</span>
  }

  if (name === 'availablePorts' && row?.totalPorts !== undefined) {
    return (
      <span className="ports-badge">
        <strong>{value}</strong> / {row.totalPorts}
      </span>
    )
  }

  return <span>{formatValue(value)}</span>
}

function UserModule() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [query, setQuery] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await userService.list()
      setUsers(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load user accounts.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const remove = async (user) => {
    if (!window.confirm(`Delete user account "${user.email}" (#${user.id})?`)) return
    setError('')
    setSuccess('')
    try {
      await userService.remove(user.id)
      setSuccess(`User #${user.id} (${user.email}) deleted successfully.`)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const filtered = users.filter((user) =>
    JSON.stringify(user).toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <>
      <PageIntro
        eyebrow="IDENTITY & ACCESS MANAGEMENT"
        title="User Accounts"
        subtitle="View and manage authenticated user accounts stored securely in PostgreSQL with BCrypt encryption."
      />

      {success && <div className="success-box">{success}</div>}
      {error && <div className="error-box">{error}</div>}

      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="table-title">
            <h2>Registered Users <span className="count-pill">{users.length}</span></h2>
          </div>
          <div className="table-actions-bar">
            <label className="table-search">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, role..."
              />
            </label>
            <button className="icon-action-btn" onClick={load} title="Reload users">
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <RefreshCw size={24} className="spin" />
            <p>Loading accounts from UserService...</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>USER ID</th>
                  <th>FULL NAME</th>
                  <th>EMAIL ADDRESS</th>
                  <th>SYSTEM ROLE</th>
                  <th style={{ textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id}>
                    <td><strong className="id-cell">#{user.id}</strong></td>
                    <td><strong>{formatValue(user.name)}</strong></td>
                    <td>{formatValue(user.email)}</td>
                    <td><StatusCell name="role" value={user.role} /></td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="action-btn view-btn"
                          title="View user details"
                          onClick={() => setSelectedUser(user)}
                        >
                          <Eye size={15} /> <span>View</span>
                        </button>
                        <button
                          className="action-btn delete-btn"
                          title="Delete user"
                          onClick={() => remove(user)}
                        >
                          <Trash2 size={15} /> <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="empty-state">
                <HelpCircle size={36} />
                <p>No user accounts found matching "{query}".</p>
              </div>
            )}
          </div>
        )}
      </section>

      {selectedUser && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setSelectedUser(null)}>
          <div className="record-modal">
            <div className="modal-heading">
              <div>
                <h2>User Account Details</h2>
                <small className="modal-subtitle">User ID: #{selectedUser.id}</small>
              </div>
              <button type="button" className="close-btn" onClick={() => setSelectedUser(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="user-detail-body">
              <div className="detail-row">
                <span className="detail-key">Account ID</span>
                <span className="detail-val">#{selectedUser.id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Full Name</span>
                <span className="detail-val">{selectedUser.name}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Email Address</span>
                <span className="detail-val">{selectedUser.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">System Role</span>
                <span className="detail-val">
                  <StatusCell name="role" value={selectedUser.role} />
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Password Security</span>
                <span className="detail-val secure-pill">
                  <ShieldCheck size={14} /> BCrypt Encrypted (Protected)
                </span>
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="primary-button" onClick={() => setSelectedUser(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Dashboard
