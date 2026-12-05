import { Router } from "express";

import { executeCursor, executeProcedure } from "../config/database.ts";

const router = Router();

// Identify user
router.post("/login", async (req, res, next) => {
    try {
        const { fullname, email, studentId } = req.body;

        const userId = await executeProcedure(
            "user_management_pkg.identify",
            [fullname, email, studentId],
            true,
        );

        const users = await executeCursor("user_management_pkg.get_profile", [
            userId,
        ]);

        res.json(users[0]);
    } catch (error) {
        next(error);
    }
});

// Get user profile
router.get("/:id", async (req, res, next) => {
    try {
        const users = await executeCursor("user_management_pkg.get_profile", [
            Number(req.params.id),
        ]);

        if (!users.length) {
            res.status(404).json({
                message: "User not found",
            });
            return;
        }

        res.json(users[0]);
    } catch (error) {
        next(error);
    }
});

export default router;
