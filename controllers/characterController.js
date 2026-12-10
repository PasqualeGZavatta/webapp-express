import path from "path";
import prisma from "../libs/prismaClient.js";
import fs from "fs/promises";

//Utilities

const sendError = (res, status, message) =>
  //creaiamo una costante sendError che ha come valore il Json dell'errore passando una funzione anonima con res, status e message come parametri
  //cosi racchiudiamo i vari errori
  res.status(status).json({
    error: message,
  });

//INDEX
export async function index(req, res) {
  const charactersList = await prisma.character.findMany({
    select: {
      id: true,
      name: true,
      current_level: true,
      current_hp: true,
      status: true,
      campaign_name: true,
      image: true,
      race: { select: { name: true } },

      classes: {
        select: { id: true, name: true, hitDie: true, color_class: true },
      },
    },
  });

  res.json(charactersList);
}

//SHOW
export async function show(req, res) {
  //qui è req.param.id perchè devo leggere il parametro id dall'url. Non prisma

  const urlId = Number(req.params.id);

  //validazione id come numero intero positivo
  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "invalid character Id");
  }

  //qui cerco il character unico(id)
  const characterSelected = await prisma.character.findUnique({
    select: {
      id: true,
      name: true,
      current_level: true,
      current_hp: true,
      status: true,
      campaign_name: true,
      campaign_type: true,
      death_scene: true,
      background_name: true,
      origin_feat: true,
      personality_traits: true,
      ideals: true,
      bonds: true,
      flaws: true,
      backstory: true,
      image: true,
      race: { select: { id: true, name: true } },
      classes: {
        select: { id: true, name: true, hitDie: true, color_class: true },
      },
    },

    where: {
      id: urlId,
    },
  });

  //validazione del 404 fa vatta DOPO aver passato prisma.character.findunique() perchè dobbiamo veder se il selecterd character esiste e non è nullo. NON l'urlId
  if (!characterSelected) {
    return sendError(res, 404, "Character not found");
  }

  res.status(200).json(characterSelected);
}

//STORE
export async function store(req, res) {
  const { name, raceId, classId, status } = req.body;

  const image = req.file ? `uploads/${req.file.filename}` : null;

  //conversione dei campi numerici: con form-data arrivano come stringhe
  const classIdNum = Number(classId);
  const raceIdNum =
    raceId !== undefined && raceId !== null ? Number(raceId) : null;

  //Validazioni:

  //name: obbligatorio, stringa non vuota
  if (typeof name !== "string" || !name || name.trim().length === 0) {
    return sendError(res, 400, "Invalid name Format");
  }

  //classId: obbligatorio, intero > 0 e deve esistere nel db
  if (!Number.isInteger(classIdNum) || classIdNum <= 0) {
    return sendError(res, 400, "Invalid classId number");
  }

  const classExists = await prisma.class.findUnique({
    where: { id: classIdNum },
    select: { id: true },
  });
  if (!classExists) {
    return sendError(res, 404, "Class id not in the db");
  }

  //raceId: opzionale, se presente deve essere un intero > 0 ed esistere nel db
  if (raceIdNum !== null) {
    if (!Number.isInteger(raceIdNum) || raceIdNum <= 0) {
      return sendError(res, 400, "Invalid raceId number");
    }

    const raceExists = await prisma.race.findUnique({
      where: { id: raceIdNum },
      select: { id: true },
    });
    if (!raceExists) {
      return sendError(res, 404, "Race id not in the db");
    }
  }

  if (typeof status !== "string" || !status || status.trim().length === 0) {
    return sendError(res, 400, "Invalid status Format");
  }

  const newCharacter = await prisma.character.create({
    data: {
      name: name.trim(),
      raceId: raceIdNum,
      //collega la classe scelta tramite la join table molti-a-molti
      classes: { connect: { id: classIdNum } },
      status,
      image,
    },
    include: {
      race: { select: { id: true, name: true } },
      classes: {
        select: { id: true, name: true, hitDie: true, color_class: true },
      },
    },
  });

  res.status(201).json(newCharacter);
}

//UPDATE
export async function update(req, res) {
  const urlId = Number(req.params.id);

  const {
    name,
    current_level,
    current_hp,
    status,
    campaign_name,
    campaign_type,
    death_scene,
    background_name,
    origin_feat,
    personality_traits,
    ideals,
    bonds,
    flaws,
    backstory,
    raceId,
    classId,
  } = req.body;

  //se non arriva un nuovo file, lascio l'immagine attuale (undefined = non toccarla)
  const image = req.file ? `uploads/${req.file.filename}` : undefined;

  //conversione dei campi numerici: con form-data arrivano come stringhe
  //cio che prima era current_level current_hp cambia cosi come cambiano le validazioni che vedono il current_level diventare levelNum
  const levelNum =
    current_level !== undefined ? Number(current_level) : undefined;
  const hpNum = current_hp !== undefined ? Number(current_hp) : undefined;
  const raceIdNum =
    raceId !== undefined && raceId !== null ? Number(raceId) : undefined;
  const classIdNum =
    classId !== undefined && classId !== null ? Number(classId) : undefined;

  //Validazioni:
  //id:
  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "Invalid Id number");
  }

  //campi del body
  //name
  // se non è undefined devo controllare che non sia vuoto o non sia diverso da string
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      return sendError(
        res,
        400,
        "Invalid name type (must be a not Empty string)",
      );
    }
  }

  //current_level
  if (levelNum !== undefined) {
    if (!Number.isInteger(levelNum) || levelNum <= 0) {
      return sendError(res, 400, "Invalid number type (must be a number > 0)");
    }
  }

  //current_hp
  //in futuro cambiare i valori di hp che siano come minimo l'hit die del primo elemento dell'array delle classi + modificatore costituzione
  if (hpNum !== undefined) {
    if (!Number.isInteger(hpNum) || hpNum <= 0) {
      return sendError(res, 400, "Invalid number type (must be a number > 0)");
    }
  }

  //raceId

  if (raceIdNum !== undefined) {
    if (!Number.isInteger(raceIdNum) || raceIdNum <= 0) {
      return sendError(res, 400, "Invalid raceid number");
    }

    const race = await prisma.race.findUnique({
      where: {
        id: raceIdNum,
      },
      select: {
        name: true,
      },
    });
    if (!race) {
      return sendError(res, 404, "Race id not in the db");
    }
  }

  //classId
  if (classIdNum !== undefined) {
    if (!Number.isInteger(classIdNum) || classIdNum <= 0) {
      return sendError(res, 400, "Invalid classId number");
    }

    const classExists = await prisma.class.findUnique({
      where: { id: classIdNum },
      select: { id: true },
    });
    if (!classExists) {
      return sendError(res, 404, "Class id not in the db");
    }
  }

  const changedCharacter = await prisma.character.update({
    data: {
      // vuol dire questo:
      // il campo ha inviato name nel body? è diverso quindi da undefined? se si allora metti name.trim()
      //se no undefined
      name: name !== undefined ? name.trim() : undefined,
      current_level: levelNum,
      current_hp: hpNum,
      image,

      //inizio di post modifica esagerata
      status,
      campaign_name,
      campaign_type,
      death_scene,
      background_name,
      origin_feat,
      personality_traits,
      ideals,
      bonds,
      flaws,
      backstory,
      //fine di post modifica esagerata

      raceId: raceIdNum,
      classes:
        classIdNum !== undefined ? { set: [{ id: classIdNum }] } : undefined,
    },

    //ora voglio includere le classi del personaggio (relazione molti-a-molti)
    include: {
      race: { select: { id: true, name: true } },
      classes: {
        select: { id: true, name: true, hitDie: true, color_class: true },
      },
    },
    where: {
      id: urlId,
    },
  });

  res.json(changedCharacter);
}

//DESTROY
export async function destroy(req, res) {
  const urlId = Number(req.params.id);

  if (!Number.isInteger(urlId) || urlId <= 0) {
    return sendError(res, 400, "Id non valido");
  }
  await prisma.character.delete({
    where: {
      id: urlId,
    },
  });

  //rimozione imamgine allegata se presente
  if (character.image) {
    //metodo async. Se c'è l'immagine fai cio per togliere dal database
    //unlink => togli, cosa?
    //character.image dalla path process.cwd() => current directory
    //unita al "public" dalla join che mette / o \ a seconda del Sistema operativo

    await fs.unlink(path.join(process.cwd(), "public", character.image));
  }
  res.sendStatus(204);
}

export default sendError;
