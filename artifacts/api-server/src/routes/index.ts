import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import studentsRouter from "./students";
import facultyRouter from "./faculty";
import coursesRouter from "./courses";
import chatRouter from "./chat";
import summarizerRouter from "./summarizer";
import academicRouter from "./academic";
import careerRouter from "./career";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(studentsRouter);
router.use(facultyRouter);
router.use(coursesRouter);
router.use(chatRouter);
router.use(summarizerRouter);
router.use(academicRouter);
router.use(careerRouter);
router.use(adminRouter);

export default router;
