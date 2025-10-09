const db = require('../config/config');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Usuario = {};


// 🔹 Registrar usuario sin cifrar (no recomendado, pero útil para pruebas)
Usuario.registrarUsuario = async (datos) => {
  const sql = `
    INSERT INTO public.usuarios
       (nombre_usuario, telefono_usuario, email_usuario, password, rol)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id_usuario, nombre_usuario, telefono_usuario, email_usuario, password, rol
  `;

  return db.one(sql, [
    datos.nombre_usuario,
    datos.telefono_usuario,
    datos.email_usuario,
    datos.password,
    datos.rol
  ]);
};


// 🔹 Registrar usuario con contraseña encriptada (seguro)
Usuario.crearConPassword = async (datos) => {
  const hash = await bcrypt.hash(datos.password, 10);
  const sql = `
    INSERT INTO public.usuarios
       (nombre_usuario, telefono_usuario, email_usuario, password, rol)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id_usuario, nombre_usuario, email_usuario, rol
  `;
  return db.one(sql, [
    datos.nombre_usuario,
    datos.telefono_usuario,
    datos.email_usuario,
    hash,
    datos.rol
  ]);
};


// 🔹 Obtener todos los usuarios
Usuario.getAll = () => {
  const sql = 'SELECT * FROM public.usuarios';
  return db.manyOrNone(sql);
};


// 🔹 Buscar usuario por nombre
Usuario.buscarPorNombre = async (nombre) => {
  const sql = `
    SELECT * FROM usuarios
    WHERE nombre_usuario ILIKE '%$1:value%'
    ORDER BY nombre_usuario ASC
  `;
  try {
    const result = await db.any(sql, [nombre]);
    console.log('Filas obtenidas:', result);
    return result;
  } catch (error) {
    console.error('Error en la consulta:', error.message || error);
    throw error;
  }
};


// 🔹 Buscar usuario por ID
Usuario.buscarPorId = async (id) => {
  const sql = `
    SELECT * FROM usuarios
    WHERE id_usuario = $1
    ORDER BY id_usuario ASC
  `;
  try {
    const result = await db.any(sql, [id]);
    console.log('Filas obtenidas:', result);
    return result;
  } catch (error) {
    console.error('Error en la consulta:', error.message || error);
    throw error;
  }
};


// 🔹 Eliminar usuario por ID
Usuario.eliminarPorId = async (id) => {
  const sql = `DELETE FROM usuarios WHERE id_usuario = $1`;
  try {
    const result = await db.result(sql, [id]);
    console.log(`Filas eliminadas: ${result.rowCount}`);
    return result.rowCount;
  } catch (error) {
    console.error('Error al eliminar:', error.message || error);
    throw error;
  }
};


// 🔹 Actualizar usuario por ID
Usuario.actualizarPorId = async (id_usuario, datos) => {
  const {
    nombre_usuario,
    telefono_usuario,
    email_usuario,
    password,
    rol
  } = datos;

  const sql = `
    UPDATE usuarios
    SET 
      nombre_usuario = $1,
      telefono_usuario = $2,
      email_usuario = $3,
      password = $4,
      rol = $5
    WHERE id_usuario = $6
  `;

  const values = [
    nombre_usuario,
    telefono_usuario,
    email_usuario,
    password,
    rol,
    id_usuario,
  ];

  try {
    const result = await db.result(sql, values);
    console.log(`Filas actualizadas: ${result.rowCount}`);
    return result.rowCount;
  } catch (error) {
    console.error('Error al actualizar:', error.message || error);
    throw error;
  }
};


// 🔹 Iniciar sesión (login)
Usuario.login = async (email_usuario, password) => {
  const sql = 'SELECT * FROM public.usuarios WHERE email_usuario = $1';
  const user = await db.oneOrNone(sql, [email_usuario]);

  if (!user) {
    throw new Error('Usuario no encontrado');
  }

  const esValida = await bcrypt.compare(password, user.password);
  if (!esValida) {
    throw new Error('Contraseña incorrecta');
  }

  // Generar token JWT
  const token = jwt.sign(
    { id: user.id_usuario, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
  );

  return {
    token,
    usuario: {
      id: user.id_usuario,
      nombre: user.nombre_usuario,
      rol: user.rol
    }
  };
};


module.exports = Usuario;
