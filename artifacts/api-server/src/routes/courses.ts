import { Router, type IRouter } from "express";
import { db, coursesTable } from "@workspace/db";
import { ilike } from "drizzle-orm";
import { ListCoursesQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses", async (req, res): Promise<void> => {
  const query = ListCoursesQueryParams.safeParse(req.query);
  const department = query.success ? query.data.department : undefined;

  let courses;
  if (department) {
    courses = await db.select().from(coursesTable).where(ilike(coursesTable.department, `%${department}%`));
  } else {
    courses = await db.select().from(coursesTable);
  }
  res.json(courses);
});

export default router;
