import prisma from "../libs/prismaClient.js";

//Utilities

const sendError = (res, status, message) =>
  //creaiamo una costante sendError che ha come valore il Json dell'errore passando una funzione anonima con res, status e message come parametri
  //cosi racchiudiamo i vari errori
  res.status(status).json({
    error: message,
  });

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

//INDEX
export async function index(req, res) {
  const classesList = await prisma.class.findMany({
    select: {
      id: true,
      name: true,
      hitDie: true,
      color_class: true,
      subclasses: true,
    },
  });

  res.json(classesList);
}

//SHOW
export async function show(req, res) {
  //qui è req.params.id perchè devo leggere il parametro id dall'url. Non prisma
  const urlId = Number(req.params.id);

  //validazione id come numero intero positivo
  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "invalid class Id");
  }

  //qui cerco la class unica (id)
  const classSelected = await prisma.class.findUnique({
    select: {
      id: true,
      name: true,
      hitDie: true,
      color_class: true,
      subclasses: true,
    },

    where: {
      id: urlId,
    },
  });

  //validazione del 404 va fatta DOPO aver passato prisma.class.findUnique() perchè dobbiamo vedere se la class selezionata esiste e non è nulla
  if (!classSelected) {
    return sendError(res, 404, "Class not found");
  }

  res.status(200).json(classSelected);
}

//STORE
export async function store(req, res) {
  const { name, hitDie, color_class, subclasses } = req.body;

  //Validazioni:

  //name: obbligatorio, stringa non vuota
  if (typeof name !== "string" || !name || name.trim().length === 0) {
    return sendError(res, 400, "Invalid name Format");
  }

  //hitDie: obbligatorio, intero > 0
  if (!Number.isInteger(hitDie) || hitDie <= 0) {
    return sendError(res, 400, "Invalid hitDie number");
  }

  //color_class: obbligatorio, colore esadecimale #RRGGBB
  if (
    typeof color_class !== "string" ||
    !HEX_COLOR_REGEX.test(color_class.trim())
  ) {
    return sendError(res, 400, "Invalid color_class Format (must be #RRGGBB)");
  }

  //subclasses: obbligatorio, stringa
  if (typeof subclasses !== "string") {
    return sendError(res, 400, "Invalid subclasses Format");
  }

  const newClass = await prisma.class.create({
    data: {
      name: name.trim(),
      hitDie,
      color_class: color_class.trim(),
      subclasses,
    },
  });

  res.json(newClass);
}

//UPDATE
export async function update(req, res) {
  const urlId = Number(req.params.id);
  const { name, hitDie, color_class, subclasses } = req.body;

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

  //hitDie
  if (hitDie !== undefined) {
    if (!Number.isInteger(hitDie) || hitDie <= 0) {
      return sendError(res, 400, "Invalid hitDie number (must be a number > 0)");
    }
  }

  //color_class
  if (color_class !== undefined) {
    if (
      typeof color_class !== "string" ||
      !HEX_COLOR_REGEX.test(color_class.trim())
    ) {
      return sendError(
        res,
        400,
        "Invalid color_class type (must be #RRGGBB)",
      );
    }
  }

  //subclasses
  if (subclasses !== undefined) {
    if (typeof subclasses !== "string") {
      return sendError(res, 400, "Invalid subclasses type (must be a string)");
    }
  }

  const changedClass = await prisma.class.update({
    data: {
      //vuol dire questo:
      //il campo ha inviato name nel body? è diverso quindi da undefined? se si allora metti name.trim()
      //se no undefined
      name: name !== undefined ? name.trim() : undefined,
      hitDie,
      color_class: color_class !== undefined ? color_class.trim() : undefined,
      subclasses,
    },

    where: {
      id: urlId,
    },
  });

  res.json(changedClass);
}

//DESTROY
export async function destroy(req, res) {
  const urlId = Number(req.params.id);

  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "Id non valido");
  }

  await prisma.class.delete({
    where: {
      id: urlId,
    },
  });

  res.sendStatus(204);
}

export default sendError;
