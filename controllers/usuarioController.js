const Usuario = require('../models/usuario');
const usuarioController = {};


// ============================
// 📦 REGISTRAR USUARIO (CRUD - SIN ENCRIPTAR)
// ============================
usuarioController.registrarUsuario = async (req, res) => {
  try {
    const usuario = req.body;
    console.log("Usuario recibido:", usuario);

    if (!usuario.nombre_usuario ||
        !usuario.telefono_usuario ||
        !usuario.email_usuario ||
        !usuario.password ||
        !usuario.rol) {
      return res.status(400).json({
        success: false,
        message: "Faltan campos requeridos",
      });
    }

    const nuevoUsuario = await Usuario.registrarUsuario(usuario);

    return res.status(201).json({
      success: true,
      message: "Usuario registrado correctamente",
      data: nuevoUsuario
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Error al registrar usuario",
      error: error.message
    });
  }
};


// ============================
// 📋 OBTENER TODOS LOS USUARIOS
// ============================
usuarioController.getAllUsuario = async (req, res) => {
  try {
    const usuarios = await Usuario.getAll();
    res.status(200).json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener usuarios" });
  }
};


// ============================
// 🔍 BUSCAR POR NOMBRE
// ============================
usuarioController.buscarPorNombre = async (req, res) => {
  try {
    const { nombre } = req.params;

    if (!nombre) {
      return res.status(400).json({ success: false, message: 'Nombre requerido' });
    }

    const resultados = await Usuario.buscarPorNombre(nombre);

    if (resultados.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No se encontraron usuarios",
        data: []
      });
    }

    return res.status(200).json({ success: true, data: resultados });

  } catch (error) {
    console.error('Error en controlador:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};


// ============================
// 🔍 BUSCAR POR ID
// ============================
usuarioController.buscarPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ success: false, message: 'ID requerido' });
    }

    const resultados = await Usuario.buscarPorId(id);

    if (resultados.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No se encontró usuario con ese ID",
        data: []
      });
    }

    return res.status(200).json({ success: true, data: resultados });

  } catch (error) {
    console.error('Error en controlador:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};


// ============================
// 🗑️ ELIMINAR POR ID
// ============================
usuarioController.eliminarPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ success: false, message: 'ID requerido para eliminar' });
    }

    const filasEliminadas = await Usuario.eliminarPorId(id);

    if (filasEliminadas === 0) {
      return res.status(400).json({ success: false, message: 'No se encontró usuario con ese ID' });
    }

    return res.status(200).json({ success: true, message: 'Usuario eliminado correctamente' });

  } catch (error) {
    console.error('Error al eliminar:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor al eliminar',
      error: error.message
    });
  }
};


// ============================
// ✏️ ACTUALIZAR POR ID
// ============================
usuarioController.actualizarPorId = async (req, res) => {
  const id_usuario = req.params.id;
  const datos = req.body;

  if (!id_usuario) {
    return res.status(400).json({ message: 'El id_usuario es requerido' });
  }

  try {
    const filasActualizadas = await Usuario.actualizarPorId(id_usuario, datos);

    if (filasActualizadas === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (error) {
    console.error('Error en actualizarPorId:', error);
    res.status(500).json({ message: 'Error al actualizar el usuario' });
  }
};


// ============================
// 🔐 REGISTRO Y LOGIN (AUTENTICACIÓN)
// ============================

// Registro con encriptación
usuarioController.registrar = async (req, res) => {
  try {
    const nuevo = await Usuario.crearConPassword(req.body);
    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: nuevo
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al registrar usuario', error: error.message });
  }
};

// Login con verificación y JWT
usuarioController.login = async (req, res) => {
  try {
    const { email_usuario, password } = req.body;
    const resultado = await Usuario.login(email_usuario, password);
    res.json({
      mensaje: 'Inicio de sesión exitoso',
      token: resultado.token,
      usuario: resultado.usuario
    });
  } catch (error) {
    console.error(error);
    res.status(401).json({ mensaje: error.message });
  }
};


// ============================
// 📤 EXPORTACIÓN FINAL
// ============================
module.exports = usuarioController;
