import { Router, type IRouter } from "express";
import { AdminLoginBody, AdminLoginResponse } from "@workspace/api-zod";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "jusl-admin-2024";

const router: IRouter = Router();

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (parsed.data.password === ADMIN_PASSWORD) {
    res.json(AdminLoginResponse.parse({ success: true, token: "admin-token-jusl" }));
  } else {
    res.json(AdminLoginResponse.parse({ success: false, message: "Invalid admin password" }));
  }
});

export default router;
