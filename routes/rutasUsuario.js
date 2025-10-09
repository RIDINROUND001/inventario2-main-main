const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { verificarToken, verificarRol } = require('../middlewares/authMiddleware');


// =========================
// 📦 RUTAS CRUD DE USUARIOS
// =========================
router.post('/registrarUsuario', usuarioController.registrarUsuario);
router.get('/getAllUsuarios', usuarioController.getAllUsuario);
router.get('/buscarPorNombre/:nombre', usuarioController.buscarPorNombre);
router.get('/buscarPorId/:id', usuarioController.buscarPorId);
router.delete('/eliminarPorId/:id', usuarioController.eliminarPorId);
router.put('/actualizarPorId/:id', usuarioController.actualizarPorId);


// ==========================================
// 🔐 RUTAS DE AUTENTICACIÓN Y AUTORIZACIÓN
// ==========================================

// Registro y login
router.post('/registrar', usuarioController.registrar);
router.post('/login', usuarioController.login);

// Ruta protegida solo para administradores
router.get('/admin', verificarToken, verificarRol(['admin']), (req, res) => {
  res.json({ mensaje: 'Bienvenido administrador' });
});

// Ruta protegida para cualquier usuario autenticado
router.get('/perfil', verificarToken, (req, res) => {
  res.json({ mensaje: `Bienvenido ${req.usuario.id}` });
});


// Exportar router
module.exports = router;
