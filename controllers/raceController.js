import prisma from "../libs/prismaClient.js";

//Utilities

const sendError = (res, status, message) =>
  //creaiamo una costante sendError che ha come valore il Json dell'errore passando una funzione anonima con res, status e message come parametri
  //cosi racchiudiamo i vari errori
  res.status(status).json({
    error: message,
  });

//INDEX
export async function index(req, res) {
  const racesList = await prisma.race.findMany({
    select: {
      id: true,
      name: true,
      speed: true,
      size: true,
      traits: true,
    },
  });

  res.json(racesList);
}

//SHOW
export async function show(req, res) {
  //qui è req.params.id perchè devo leggere il parametro id dall'url. Non prisma
  const urlId = Number(req.params.id);

  //validazione id come numero intero positivo
  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "invalid race Id");
  }

  //qui cerco la race unica (id)
  const raceSelected = await prisma.race.findUnique({
    select: {
      id: true,
      name: true,
      speed: true,
      size: true,
      traits: true,
    },

    where: {
      id: urlId,
    },
  });

  //validazione del 404 va fatta DOPO aver passato prisma.race.findUnique() perchè dobbiamo vedere se la race selezionata esiste e non è nulla
  if (!raceSelected) {
    return sendError(res, 404, "Race not found");
  }

  res.status(200).json(raceSelected);
}

//STORE
export async function store(req, res) {
  const { name, speed, size, traits } = req.body;

  //Validazioni:

  //name: obbligatorio, stringa non vuota
  if (typeof name !== "string" || !name || name.trim().length === 0) {
    return sendError(res, 400, "Invalid name Format");
  }

  //speed: opzionale, se presente deve essere un intero > 0
  if (speed !== undefined) {
    if (!Number.isInteger(speed) || speed <= 0) {
      return sendError(res, 400, "Invalid speed number");
    }
  }

  //size: opzionale, se presente deve essere una stringa non vuota
  if (size !== undefined) {
    if (typeof size !== "string" || size.trim().length === 0) {
      return sendError(res, 400, "Invalid size Format");
    }
  }

  //traits: opzionale, se presente deve essere una stringa
  if (traits !== undefined && traits !== null) {
    if (typeof traits !== "string") {
      return sendError(res, 400, "Invalid traits Format");
    }
  }

  const newRace = await prisma.race.create({
    data: {
      //quando undefined Prisma applica il default del modello (speed 25, size "Medium")
      name: name.trim(),
      speed,
      size: size !== undefined ? size.trim() : undefined,
      traits,
    },
  });

  res.json(newRace);
}

//UPDATE
export async function update(req, res) {
  const urlId = Number(req.params.id);
  const { name, speed, size, traits } = req.body;

  //Validazioni:

  //id
  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "Invalid Id number");
  }

  //name
  //se non è undefined devo controllare che non sia vuoto o non sia diverso da string
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      return sendError(
        res,
        400,
        "Invalid name type (must be a not Empty string)",
      );
    }
  }

  //speed
  if (speed !== undefined) {
    if (!Number.isInteger(speed) || speed <= 0) {
      return sendError(res, 400, "Invalid speed number (must be a number > 0)");
    }
  }

  //size
  if (size !== undefined) {
    if (typeof size !== "string" || size.trim().length === 0) {
      return sendError(
        res,
        400,
        "Invalid size type (must be a not Empty string)",
      );
    }
  }

  //traits
  if (traits !== undefined && traits !== null) {
    if (typeof traits !== "string") {
      return sendError(res, 400, "Invalid traits type (must be a string)");
    }
  }

  const changedRace = await prisma.race.update({
    data: {
      //vuol dire questo:
      //il campo ha inviato name nel body? è diverso quindi da undefined? se si allora metti name.trim()
      //se no undefined
      name: name !== undefined ? name.trim() : undefined,
      speed,
      size: size !== undefined ? size.trim() : undefined,
      traits,
    },

    where: {
      id: urlId,
    },
  });

  res.json(changedRace);
}

//DESTROY
export async function destroy(req, res) {
  const urlId = Number(req.params.id);

  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "Id non valido");
  }

  await prisma.race.delete({
    where: {
      id: urlId,
    },
  });

  res.sendStatus(204);
}

export default sendError;
