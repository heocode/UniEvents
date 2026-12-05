import { Router } from "express";

import { executeCursor, executeProcedure } from "../config/database.ts";

const router = Router();

function getQueryString(value: unknown): string | null {
    return typeof value === "string" ? value : null;
}

// Get event categories
router.get("/categories", async (req, res, next) => {
    try {
        const categories = await executeCursor(
            "event_management_pkg.get_categories",
        );

        res.json(categories);
    } catch (error) {
        next(error);
    }
});

router.get("/", async (req, res, next) => {
    try {
        const events = await executeCursor("event_management_pkg.get_feed", [
            Number(req.query.userId),
            getQueryString(req.query.search),
            req.query.categoryId ? Number(req.query.categoryId) : null,
            getQueryString(req.query.eventStatus),
            req.query.availableOnly === "1" ? 1 : 0,
            getQueryString(req.query.userStatus),
            getQueryString(req.query.sortBy),
        ]);

        res.json(events);
    } catch (error) {
        next(error);
    }
});

// Get created events
router.get("/created", async (req, res, next) => {
    try {
        const events = await executeCursor("event_management_pkg.get_created", [
            Number(req.query.userId),
        ]);

        res.json(events);
    } catch (error) {
        next(error);
    }
});

// Get joined events
router.get("/joined", async (req, res, next) => {
    try {
        const events = await executeCursor("event_management_pkg.get_joined", [
            Number(req.query.userId),
        ]);

        res.json(events);
    } catch (error) {
        next(error);
    }
});

// Get archived events
router.get("/archived", async (req, res, next) => {
    try {
        const events = await executeCursor(
            "event_management_pkg.get_archived",
            [Number(req.query.userId)],
        );

        res.json(events);
    } catch (error) {
        next(error);
    }
});

// Get event details
router.get("/:id", async (req, res, next) => {
    try {
        const events = await executeCursor("event_management_pkg.get_details", [
            Number(req.query.userId),
            Number(req.params.id),
        ]);

        res.json(events[0]);
    } catch (error) {
        next(error);
    }
});

// Create event
router.post("/", async (req, res, next) => {
    try {
        const {
            userId,
            title,
            description,
            address,
            categoryId,
            maxCapacity,
            startDate,
            endDate,
        } = req.body;

        const eventId = await executeProcedure(
            "event_management_pkg.create_new_event",
            [
                userId,
                title,
                description || null,
                address || null,
                categoryId,
                maxCapacity || null,
                startDate ? new Date(startDate) : null,
                endDate ? new Date(endDate) : null,
            ],
            true,
        );

        res.status(201).json({ eventId });
    } catch (error) {
        next(error);
    }
});

// Update event
router.put("/:id", async (req, res, next) => {
    try {
        const {
            userId,
            title,
            description,
            address,
            categoryId,
            maxCapacity,
            startDate,
            endDate,
        } = req.body;

        await executeProcedure("event_management_pkg.edit_event", [
            userId,
            Number(req.params.id),
            title,
            description || null,
            address || null,
            categoryId,
            maxCapacity || null,
            startDate ? new Date(startDate) : null,
            endDate ? new Date(endDate) : null,
        ]);

        res.json({ message: "Event updated" });
    } catch (error) {
        next(error);
    }
});

// Delete event
router.delete("/:id", async (req, res, next) => {
    try {
        await executeProcedure("event_management_pkg.remove_event", [
            Number(req.query.userId),
            Number(req.params.id),
        ]);

        res.json({ message: "Event deleted" });
    } catch (error) {
        next(error);
    }
});

export default router;
