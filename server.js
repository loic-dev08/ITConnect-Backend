require('dotenv').config()
const express        = require('express')
const cors           = require('cors')
const helmet         = require('helmet')
const { rateLimit }  = require('express-rate-limit')
const { connectDB, sequelize } = require('./config/database')
const gestionErreurs = require('./middlewares/erreurs')

require('./models')

const authRoutes           = require('./routes/auth')
const professionnelsRoutes = require('./routes/professionnels')
const demandesRoutes       = require('./routes/demandes')
const entreprisesRoutes = require('./routes/entreprises')
const adminRoutes = require('./routes/admin')

const app  = express()
const PORT = process.env.PORT || 3000

// ── Limiteurs de requêtes (anti brute force) ──
const loginLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 minutes
  limit:           5,              // 5 tentatives max par IP
  standardHeaders: 'draft-7',
  legacyHeaders:   false,
  skipSuccessfulRequests: true,
  message: { message: 'Trop de tentatives de connexion, réessayez dans 15 minutes.' },
})

const apiLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  limit:           100,
  standardHeaders: 'draft-7',
  legacyHeaders:   false,
  skipSuccessfulRequests: true,
  message: { message: 'Trop de requêtes, réessayez plus tard.' },
})

app.use(helmet())

app.use(cors({
  origin:         process.env.FRONTEND_URL || 'http://localhost:5173',
  methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── Encodage UTF-8 pour les caractères accentués et emojis ──
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  next()
})

// Le limiteur de connexion doit venir avant le limiteur global
app.use('/api/auth/connexion', loginLimiter)

app.use('/api', apiLimiter)

app.use('/api/auth',           authRoutes)
app.use('/api/professionnels', professionnelsRoutes)
app.use('/api/demandes',       demandesRoutes)
app.use('/api/entreprises', entreprisesRoutes)
app.use('/api/admin', adminRoutes)

app.get('/', (req, res) => {
  res.json({ message: '🚀 API ITConnect opérationnelle', version: '1.0.0' })
})

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} introuvable.` })
})

app.use(gestionErreurs)

async function demarrer() {
  await connectDB()
  await sequelize.sync({ force: false })
  console.log('✅ Tables synchronisées avec MySQL.')
  app.listen(PORT, () => {
    console.log(`✅ Serveur démarré sur http://localhost:${PORT}`)
  })
}

demarrer()