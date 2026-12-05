import { Router } from "express";

import { executeCursor, executeProcedure } from "../config/database.ts";

const router = Router();

// Join event
router.post("/:id/join", async (req, res, next) => {
    try {
        await executeProcedure("participation_pkg.join_event", [
            req.body.userId,
            Number(req.params.id),
        ]);

        res.json({ message: "Event joined" });
    } catch (error) {
        next(error);
    }
});

// Leave event
router.post("/:id/leave", async (req, res, next) => {
    try {
        await executeProcedure("participation_pkg.leave_event", [
            req.body.userId,
            Number(req.params.id),
        ]);

        res.json({ message: "Registration cancelled" });
    } catch (error) {
        next(error);
    }
});

// Get participants
router.get("/:id/participants", async (req, res, next) => {
    try {
        const participants = await executeCursor(
            "participation_pkg.get_participants",
            [Number(req.params.id)],
        );

        res.json(participants);
    } catch (error) {
        next(error);
    }
});

// Remove participant
router.post("/:id/remove-participant", async (req, res, next) => {
    try {
        await executeProcedure("participation_pkg.remove_user", [
            req.body.userId,
            Number(req.params.id),
            req.body.participantId,
        ]);

        res.json({ message: "Participant removed" });
    } catch (error) {
        next(error);
    }
});

// Confirm attendance
router.post("/:id/check-in", async (req, res, next) => {
    try {
        await executeProcedure("participation_pkg.check_in", [
            req.body.userId,
            Number(req.params.id),
            req.body.participantId,
        ]);

        res.json({ message: "Attendance confirmed" });
    } catch (error) {
        next(error);
    }
});

// Undo attendance
router.post("/:id/undo-check-in", async (req, res, next) => {
    try {
        await executeProcedure("participation_pkg.undo_check_in", [
            req.body.userId,
            Number(req.params.id),
            req.body.participantId,
        ]);

        res.json({ message: "Attendance reverted" });
    } catch (error) {
        next(error);
    }
});

// Archive event
router.post("/:id/archive", async (req, res, next) => {
    try {
        await executeProcedure("participation_pkg.archive", [
            req.body.userId,
            Number(req.params.id),
        ]);

        res.json({ message: "Event archived" });
    } catch (error) {
        next(error);
    }
});

// Restore event
router.post("/:id/restore", async (req, res, next) => {
    try {
        await executeProcedure("participation_pkg.restore", [
            req.body.userId,
            Number(req.params.id),
        ]);

        res.json({ message: "Event restored" });
    } catch (error) {
        next(error);
    }
});

export default router;
