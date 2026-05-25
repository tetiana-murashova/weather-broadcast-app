import { Router } from "express";
import { store } from "../store";

export const authRouter = Router();

authRouter.post("/login", (req, res) => {
  const { username, password } = req.body as {
    username?: string;
    password?: string;
  };

  if (!username || !password) {
    return res.status(400).json({
      error: "username and password are required",
    });
  }

  const user = store.findUserByCredentials(username, password);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  return res.json({
    token: `demo-token-${user.id}`,
    user: {
      id: user.id,
      username: user.username,
    },
  });
});
