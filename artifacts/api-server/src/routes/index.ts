import { Router, type IRouter } from "express";
import healthRouter from "./health";
import convenersRouter from "./conveners";
import mealsRouter from "./meals";
import ratingsRouter from "./ratings";
import notificationsRouter from "./notifications";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(convenersRouter);
router.use(mealsRouter);
router.use(ratingsRouter);
router.use(notificationsRouter);
router.use(adminRouter);

export default router;
