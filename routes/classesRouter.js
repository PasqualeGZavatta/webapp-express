import express from "express";
import {
  destroy,
  index,
  show,
  store,
  update,
} from "../controllers/classController.js";

const router = express.Router();

//Index
router.get("/", index);

//SHOW
router.get("/:id", show);

//STORE
router.post("/", store);

//UPDATE
router.patch("/:id", update);

//DESTROY
router.delete("/:id", destroy);

export default router;
