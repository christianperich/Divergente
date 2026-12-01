import express from "express";
import Profesional from "../models/Profesional.js";
import Usuario from "../models/Usuario.js";
import Sesion from "../models/Sesion.js";
import moment from "moment";

import bcrypt from "bcryptjs";
import generateToken from "../libs/jwt.js";
import authRequired from "../middlewares/authRequired.js";

const router = express.Router();

// Autenticación

router.post("/register", async (req, res) => {
  const { nombre, email, password } = req.body;

  try {
    const verificarExistente = await Profesional.findOne({ email });

    if (verificarExistente) {
      return res
        .status(409)
        .json({ message: "El correo electrónico ya está registrado" });
    } else {
      const passwordHash = await bcrypt.hash(password, 10);

      const nuevoProfesional = new Profesional({
        nombre,
        email,
        password: passwordHash,
      });

      await nuevoProfesional.save();

      res
        .status(200)
        .json({ message: "El profesional se ha agregado con éxito" });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error al registrar al profesional" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await Profesional.findOne({ email });

    if (!user) {
      return res.status(409).json({
        message:
          "No existe ningún usuario registrado con ese correo electrónico",
      });
    }

    const matchPassword = await bcrypt.compare(password, user.password);

    if (!matchPassword) {
      return res.status(409).json({ message: "Contraseña inválida" });
    }

    const token = await generateToken(user);

    res.cookie("token", token);

    res
      .status(200)
      .json({ message: "El profesional se ha logueado con éxito" });
  } catch (err) {
    console.log(err);
    res.json({ message: "No se ha podido realizar el inicio de sesión." });
  }
});

router.get("/user-info", authRequired, async (req, res) => {
  try {
    const user = await Profesional.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    return res.status(200).json(user);
  } catch (err) {
    console.error("Error al obtener la información del usuario", err);
    return res
      .status(401)
      .json({ message: "Error obteniendo la información del usuario" });
  }
});

router.get("/logout", async (req, res) => {
  res.clearCookie("token");
  return res.status(200).json({ message: "Sesión cerrada" });
});

// Agregar información a la BD

router.post("/agregar-profesional", async (req, res) => {
  const { nombre } = req.body;

  const nuevoProfesional = new Profesional({
    nombre,
  });

  await nuevoProfesional.save();

  res.json(nuevoProfesional);
});

router.post("/agregar-usuario", async (req, res) => {
  const {
    nombre,
    apoderado,
    tarifaDiferenciada,
    montoProfesional,
    montoDivergente,
  } = req.body;

  const nuevoUsuarioData = {
    nombre,
    apoderado,
  };

  // Si tarifaDiferenciada es true, incluir los campos de montos con defaults
  if (tarifaDiferenciada === true) {
    nuevoUsuarioData.tarifaDiferenciada = true;
    nuevoUsuarioData.montoProfesional =
      typeof montoProfesional !== "undefined"
        ? Number(montoProfesional)
        : 12500;
    nuevoUsuarioData.montoDivergente =
      typeof montoDivergente !== "undefined" ? Number(montoDivergente) : 5000;

    // Validar que no sean negativos
    if (
      nuevoUsuarioData.montoProfesional < 0 ||
      nuevoUsuarioData.montoDivergente < 0
    ) {
      return res
        .status(400)
        .json({ message: "Los montos no pueden ser negativos" });
    }
  }

  const nuevoUsuario = new Usuario(nuevoUsuarioData);

  await nuevoUsuario.save();

  res.status(200).json("Usuario agregado con éxito");
});

router.post("/agregar-sesion", async (req, res) => {
  const { fecha, usuarioId, profesionalId, tipoDeSesion, boleta } = req.body;

  const fechaValida = new Date(fecha);

  const nuevaSesion = new Sesion({
    tipo: tipoDeSesion,
    fecha: fechaValida,
    boleta,
    pagadoDivergente: false,
    pagadoProfesional: false,
    profesional: profesionalId,
    usuario: usuarioId,
  });

  await nuevaSesion.save();

  return res
    .status(200)
    .json("Los datos de la sesión se han guardado exitosamente.");
});

// Buscar información en la BD

router.get("/sesiones/", async (req, res) => {
  const { month, year } = req.query;

  const yearNumber = parseInt(year);

  const monthNumber = parseInt(month);

  if (isNaN(monthNumber) || monthNumber < 0 || monthNumber > 11) {
    return res.status(400).json({ error: "Mes no válido" });
  }

  const startOfMonth = moment
    .utc()
    .year(yearNumber)
    .month(monthNumber)
    .startOf("month")
    .toDate();

  const endOfMonth = moment
    .utc()
    .year(yearNumber)
    .month(monthNumber)
    .endOf("month")
    .toDate();

  const sesiones = await Sesion.find({
    fecha: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
  })
    .sort({ profesional: 1, fecha: 1 })
    .populate("usuario profesional");

  return res.status(200).json(sesiones);
});

router.get("/sesiones/:id", async (req, res) => {
  const { id } = req.params;
  let { month, year, tipoDeSesion } = req.query;

  const yearNumber = parseInt(year);

  const monthNumber = parseInt(month);

  if (isNaN(monthNumber) || monthNumber < 0 || monthNumber > 11) {
    return res.status(400).json({ error: "Mes no válido" });
  }

  const startOfMonth = moment
    .utc()
    .year(yearNumber)
    .month(monthNumber)
    .startOf("month")
    .toDate();

  const endOfMonth = moment
    .utc()
    .year(yearNumber)
    .month(monthNumber)
    .endOf("month")
    .toDate();

  const sesion =
    tipoDeSesion === "Evaluación"
      ? { $in: ["Evaluación"] }
      : { $in: ["Aseo", "Atención", "Administración"] };

  const sesiones = await Sesion.find({
    profesional: id,
    fecha: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
    tipo: sesion,
  })
    .sort({ fecha: 1 })
    .populate("usuario profesional");

  return res.status(200).json(sesiones);
});

router.get("/usuarios", async (req, res) => {
  const usuarios = await Usuario.find();
  return res.status(200).json(usuarios);
});

router.get("/profesionales", async (req, res) => {
  const profesionales = await Profesional.find();
  return res.status(200).json(profesionales);
});

// Herramientas administrativas para gestionar cuentas de profesionales.
router.get("/admin/profesionales", authRequired, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Acceso solo para administradores" });
  }

  try {
    const profesionales = await Profesional.find({ role: "profesional" })
      .select("nombre email role")
      .sort({ nombre: 1 });
    return res.status(200).json(profesionales);
  } catch (err) {
    console.error("Error al obtener profesionales para administración:", err);
    return res.status(500).json({ message: "Error al obtener profesionales" });
  }
});

router.put("/admin/profesionales/:id/password", authRequired, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Acceso solo para administradores" });
  }

  const { password } = req.body;
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      message: "La contraseña debe tener al menos 8 caracteres",
    });
  }

  try {
    const profesional = await Profesional.findById(req.params.id);
    if (!profesional) {
      return res.status(404).json({ message: "Profesional no encontrado" });
    }

    profesional.password = await bcrypt.hash(password, 10);
    await profesional.save();
    return res.status(200).json({ message: "Contraseña actualizada correctamente" });
  } catch (err) {
    console.error("Error al cambiar la contraseña:", err);
    return res.status(500).json({ message: "Error al cambiar la contraseña" });
  }
});

router.get("/user-data/:id", async (req, res) => {
  const { id } = req.params;
  const user = await Usuario.findOne({ _id: id });
  return res.status(200).json(user);
});

router.get("/user-info/:id", async (req, res) => {
  const { id } = req.params;
  const { month, year } = req.query;

  const yearNumber = parseInt(year);

  const monthNumber = parseInt(month);

  if (isNaN(monthNumber) || monthNumber < 0 || monthNumber > 11) {
    return res.status(400).json({ error: "Mes no válido" });
  }

  const startOfMonth = moment()
    .year(yearNumber)
    .month(monthNumber)
    .startOf("month")
    .toDate();
  const endOfMonth = moment()
    .year(yearNumber)
    .month(monthNumber)
    .endOf("month")
    .toDate();

  const sesionesDelUsuario = await Sesion.find({
    usuario: id,
    fecha: { $gte: startOfMonth, $lte: endOfMonth },
  })
    .populate("profesional usuario")
    .sort({ fecha: 1 });
  return res.status(200).json(sesionesDelUsuario);
});

// Editar y eliminar sesiones
router.delete("/sesiones/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await Sesion.deleteOne({ _id: id });
  } catch (err) {
    console.error("Error al eliminar sesión:", err);
  }

  return res
    .status(200)
    .json({ message: "La sesión fue eliminada correctamente" });
});

router.put("/sesiones/:id", async (req, res) => {
  const { id } = req.params;
  const sesionActualizada = req.body;

  try {
    await Sesion.findOneAndUpdate({ _id: id }, sesionActualizada);
  } catch (err) {
    console.error("Error al actualizar la sesión:", err);
  }

  return res
    .status(200)
    .json({ message: "La sesión fue actualizada correctamente" });
});

// Actualizar usuario (permitir cambiar montos solo a admins)
router.put("/usuarios/:id", authRequired, async (req, res) => {
  const { id } = req.params;
  const {
    nombre,
    apoderado,
    tarifaDiferenciada,
    montoProfesional,
    montoDivergente,
  } = req.body;

  try {
    const update = {};

    if (typeof nombre !== "undefined") update.nombre = nombre;
    if (typeof apoderado !== "undefined") update.apoderado = apoderado;
    if (typeof tarifaDiferenciada !== "undefined")
      update.tarifaDiferenciada = Boolean(tarifaDiferenciada);

    // Montos solo puede cambiarlos admin
    if (
      typeof montoProfesional !== "undefined" ||
      typeof montoDivergente !== "undefined"
    ) {
      if (req.user.role !== "admin") {
        return res.status(403).json({
          message: "Solo administradores pueden modificar los montos",
        });
      }

      if (typeof montoProfesional !== "undefined") {
        const mp = Number(montoProfesional);
        if (isNaN(mp) || mp < 0)
          return res.status(400).json({ message: "montoProfesional inválido" });
        update.montoProfesional = mp;
      }

      if (typeof montoDivergente !== "undefined") {
        const md = Number(montoDivergente);
        if (isNaN(md) || md < 0)
          return res.status(400).json({ message: "montoDivergente inválido" });
        update.montoDivergente = md;
      }
    }

    await Usuario.findOneAndUpdate({ _id: id }, update);
    return res
      .status(200)
      .json({ message: "Usuario actualizado correctamente" });
  } catch (err) {
    console.error("Error al actualizar usuario:", err);
    return res.status(500).json({ message: "Error actualizando usuario" });
  }
});

export default router;
