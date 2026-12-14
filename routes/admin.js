const express                     = require('express')
const router                      = express.Router()
const { authentifier, autoriser } = require('../middlewares/auth')
const { getStats }                = require('../controllers/adminController')

// Toutes les routes admin exigent un jeton valide ET le rôle admin.
router.use(authentifier, autoriser('admin'))

router.get('/stats', getStats)

module.exports = router