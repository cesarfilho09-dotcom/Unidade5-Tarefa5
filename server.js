import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";
import db from "./database.js";

const app = express();
const PORT = 3000;
const SECRET = "segredo123";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

// Servir arquivos do front-end
app.use(express.static(__dirname));


// ===========================
// ENDPOINT DO AUTOR
// ===========================
app.get("/autor", (req, res) => {
    res.json({
        autor: "César Filho",
        projeto: "Unidade 5 - Tarefa 5",
        tecnologia: "Node.js + Express + SQLite"
    });
});


// ===========================
// MIDDLEWARE DE AUTORIZAÇÃO
// ===========================
function auth(req, res, next) {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({
            erro: "Token não informado"
        });
    }

    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({
            erro: "Token inválido"
        });
    }
}


// ===========================
// CADASTRO DE USUÁRIO
// ===========================
app.post("/register", async (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            erro: "Preencha todos os campos"
        });
    }

    const hash = await bcrypt.hash(password, 10);

    db.run(
        "INSERT INTO users (username, password) VALUES (?, ?)",
        [username, hash],
        function(err) {

            if (err) {
                return res.status(400).json({
                    erro: "Usuário já existe"
                });
            }

            res.json({
                mensagem: "Usuário criado com sucesso",
                id: this.lastID
            });
        }
    );
});


// ===========================
// LOGIN
// ===========================
app.post("/login", (req, res) => {

    const { username, password } = req.body;

    db.get(
        "SELECT * FROM users WHERE username = ?",
        [username],
        async (err, user) => {

            if (!user) {
                return res.status(401).json({
                    erro: "Usuário ou senha inválidos"
                });
            }

            const senhaCorreta = await bcrypt.compare(
                password,
                user.password
            );

            if (!senhaCorreta) {
                return res.status(401).json({
                    erro: "Usuário ou senha inválidos"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    username: user.username
                },
                SECRET,
                {
                    expiresIn: "1h"
                }
            );

            res.json({
                token
            });

        }
    );
});


// ===========================
// LISTAR TAREFAS
// ===========================
app.get("/tasks", auth, (req, res) => {

    db.all(
        "SELECT * FROM tasks WHERE user_id = ?",
        [req.user.id],
        (err, rows) => {

            res.json(rows);
        }
    );

});


// ===========================
// CRIAR TAREFA
// ===========================
app.post("/tasks", auth, (req, res) => {

    const { title } = req.body;

    db.run(
        "INSERT INTO tasks (title, user_id) VALUES (?, ?)",
        [title, req.user.id],
        function(err) {

            res.json({
                id: this.lastID,
                title,
                completed: false
            });
        }
    );

});


// ===========================
// ATUALIZAR TAREFA
// ===========================
app.put("/tasks/:id", auth, (req, res) => {

    const { completed } = req.body;

    db.run(
        "UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?",
        [completed ? 1 : 0, req.params.id, req.user.id],
        function(err) {

            res.json({
                mensagem: "Tarefa atualizada"
            });
        }
    );

});


// ===========================
// EXCLUIR TAREFA
// ===========================
app.delete("/tasks/:id", auth, (req, res) => {

    db.run(
        "DELETE FROM tasks WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id],
        function(err) {

            res.json({
                mensagem: "Tarefa removida"
            });
        }
    );

});


// ===========================
// INICIAR SERVIDOR
// ===========================
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});