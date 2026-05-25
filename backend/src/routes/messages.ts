import { Router } from "express";
import type { WebSocketServer } from "ws";
import { store } from "../store";
import { broadcastToCity } from "../websocket";

export function createMessagesRouter(wss: WebSocketServer): Router {
  const router = Router();

  router.post("/", (req, res) => {
    const { message, targetCity } = req.body as {
      message?: string;
      targetCity?: string;
    };

    if (!message?.trim() || !targetCity?.trim()) {
      return res.status(400).json({
        error: "message and targetCity are required",
      });
    }

    const city = store.findCityByName(targetCity);
    if (!city) {
      return res.status(404).json({
        error: `Unknown city: ${targetCity}`,
        availableCities: store.cities.map((c) => c.name),
      });
    }

    const record = store.addMessage(message.trim(), city.name);

    broadcastToCity(wss, city.name, {
      type: "message",
      data: record,
    });

    return res.status(201).json(record);
  });

  router.get("/:city", (req, res) => {
    const city = store.findCityByName(req.params.city);
    if (!city) {
      return res.status(404).json({ error: "City not found" });
    }

    return res.json(store.getMessagesForCity(city.name));
  });

  return router;
}
