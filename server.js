import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();

app.use(cors());
app.use(express.json());

const SECRET = "segredo123";

let users = [];
let tasks = [];

/* =========================
   REGISTER
========================= */
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  const exists = users.find(u => u.email === email);

  if (exists) {
    return res.status(400).json({ message: "Usuário já existe" });
  }

  const hashed = await bcrypt.hash(password, 10);

  users.push({
    id: Date.now(),
    email,
    password: hashed
  });

  res.json({ message: "Usuário criado" });
});

/* =========================
   LOGIN
========================= */
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);

  if (!user) {
    return res.status(400).json({ message: "Usuário não encontrado" });
  }

  const ok = await bcrypt.compare(password, user.password);

  if (!ok) {
    return res.status(400).json({ message: "Senha inválida" });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
});

/* =========================
   AUTH MIDDLEWARE
========================= */
function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ message: "Token não enviado" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido" });
  }
}

/* =========================
   TASKS
========================= */

// LISTAR TODAS
app.get("/tasks", auth, (req, res) => {
  const userTasks =
    tasks.filter(
      t => t.userId === req.user.id
    );

  res.json(userTasks);
});

// BUSCAR POR ID
app.get("/tasks/:id", auth, (req, res) => {

  const task = tasks.find(
    t =>
      t.id == req.params.id &&
      t.userId === req.user.id
  );

  if (!task) {
    return res.status(404).json({
      message: "Tarefa não encontrada"
    });
  }

  res.json(task);
});

// INSERIR
app.post("/tasks", auth, (req, res) => {

  const {
    title,
    description
  } = req.body;

  const task = {
    id: Date.now(),
    title,
    description,
    completed: false,
    userId: req.user.id
  };

  tasks.push(task);

  res.status(201).json(task);

});

// ALTERAR
app.put("/tasks/:id", auth, (req, res) => {

  const task = tasks.find(
    t =>
      t.id == req.params.id &&
      t.userId === req.user.id
  );

  if (!task) {
    return res.status(404).json({
      message: "Tarefa não encontrada"
    });
  }

  const {
    title,
    description,
    completed
  } = req.body;

  if (title !== undefined) {
    task.title = title;
  }

  if (description !== undefined) {
    task.description = description;
  }

  if (completed !== undefined) {
    task.completed = completed;
  }

  res.json(task);

});

// APAGAR
app.delete("/tasks/:id", auth, (req, res) => {

  const index = tasks.findIndex(
    t =>
      t.id == req.params.id &&
      t.userId === req.user.id
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Tarefa não encontrada"
    });
  }

  tasks.splice(index, 1);

  res.json({
    message: "Tarefa removida com sucesso"
  });

});

/* =========================
   START SERVER
========================= */
app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});