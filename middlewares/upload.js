import multer from "multer";

//setup dello storage

const storage = multer.diskStorage({
  destination: "./public/uploads",

  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

//middleware upload

const upload = multer({
  storage,
});

export default upload;
