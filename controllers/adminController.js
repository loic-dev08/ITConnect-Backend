const { Op } = require('sequelize')
const { User, Professionnel, Demande, Avis } = require('../models')

// GET /api/admin/stats : statistiques globales (réservé au rôle admin)
async function getStats(req, res, next) {
  try {
    const [utilisateurs, professionnels, demandesActives, avis] = await Promise.all([
      User.count(),
      Professionnel.count(),
      Demande.count({ where: { statut: { [Op.in]: ['En attente', 'En cours'] } } }),
      Avis.count(),
    ])

    res.json({ stats: { utilisateurs, professionnels, demandesActives, avis } })
  } catch (error) {
    next(error)
  }
}

module.exports = { getStats }