const express = require("express");

const app = express();
app.use(express.json());


const partidas = [
  {
    id: 1,
    jugador: "Carlos",
    numeroSecreto: 7,
    intentos: 0,
    estado: "EN_CURSO",
    ganado: false,
  },
  {
    id: 2,
    jugador: "Ana",
    numeroSecreto: 3,
    intentos: 2,
    estado: "FINALIZADA",
    ganado: true,
  },
];

let siguienteId = 3;

function generarNumeroSecreto() {
  return Math.floor(Math.random() * 10) + 1;
}


app.post("/partidas", (req, res) => {
  const keys = Object.keys(req.body || {});
  const { jugador } = req.body || {};

  if (keys.length !== 1 || !keys.includes("jugador")) {
    return res.status(400).json({
      error: 'El body debe contener únicamente la propiedad "jugador".',
    });
  }

  if (typeof jugador !== "string" || jugador.trim() === "") {
    return res.status(400).json({
      error: 'El campo "jugador" debe ser un texto no vacío.',
    });
  }

  const nuevaPartida = {
    id: siguienteId++,
    jugador: jugador.trim(),
    numeroSecreto: generarNumeroSecreto(),
    intentos: 0,
    estado: "EN_CURSO",
    ganado: false,
  };

  partidas.push(nuevaPartida);
  return res.status(201).json(nuevaPartida);
});


app.get("/partidas", (req, res) => {
  return res.status(200).json(partidas);
});


app.post("/partidas/:id/adivinar", (req, res) => {
  const id = Number(req.params.id);
  const partida = partidas.find((p) => p.id === id);

  if (!partida) {
    return res.status(404).json({ error: "Partida no encontrada." });
  }

  if (partida.estado === "FINALIZADA") {
    return res.status(400).json({
      error: "No se puede jugar en una partida finalizada.",
      partida,
    });
  }

  const { numero } = req.body || {};
  if (typeof numero !== "number" || !Number.isInteger(numero) || numero < 1 || numero > 10) {
    return res.status(400).json({
      error: 'El campo "numero" debe ser un entero entre 1 y 10.',
    });
  }

  partida.intentos += 1;

  if (numero < partida.numeroSecreto) {
    return res.status(200).json({
      mensaje: "El número secreto es mayor",
      partida,
    });
  }

  if (numero > partida.numeroSecreto) {
    return res.status(200).json({
      mensaje: "El número secreto es menor",
      partida,
    });
  }

  partida.estado = "FINALIZADA";
  partida.ganado = true;

  return res.status(200).json({
    mensaje: "¡Felicidades! Adivinaste el número secreto",
    partida,
  });
});

module.exports = app;