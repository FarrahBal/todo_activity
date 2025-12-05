const db = require("../db");

exports.createTodo = (req, res) => {
    const { title, description } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!title || title.trim() === "") {
        return res.status(400).json({ message: "Title is required" });
    }

    db.query(
        "INSERT INTO todos (user_id, title, description) VALUES (?, ?, ?)",
        [userId, title, description || null],
        (err) => {
            if (err) return res.status(500).json(err);
            res.status(201).json({ message: "Todo created successfully" });
        }
    );
};

exports.getTodos = (req, res) => {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;

    // Validate pagination parameters
    if (limit < 1 || offset < 0) {
        return res.status(400).json({ message: "Invalid limit or offset" });
    }

    // Get total count
    db.query("SELECT COUNT(*) as total FROM todos WHERE user_id=?", [userId], (err, countResult) => {
        if (err) return res.status(500).json(err);

        const total = countResult[0].total;

        // Get paginated results
        db.query(
            "SELECT * FROM todos WHERE user_id=? LIMIT ? OFFSET ?",
            [userId, limit, offset],
            (err, rows) => {
                if (err) return res.status(500).json(err);
                res.json({
                    total,
                    limit,
                    offset,
                    data: rows
                });
            }
        );
    });
};

exports.updateTodo = (req, res) => {
    const todoId = req.params.id;
    const { title, description } = req.body;
    const userId = req.user.id;

    if (!title || title.trim() === "") {
        return res.status(400).json({ message: "Title is required" });
    }

    // First verify the todo belongs to the user
    db.query("SELECT id FROM todos WHERE id=? AND user_id=?", [todoId, userId], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.length === 0) {
            return res.status(404).json({ message: "Todo not found or unauthorized" });
        }

        db.query(
            "UPDATE todos SET title=?, description=? WHERE id=? AND user_id=?",
            [title, description || null, todoId, userId],
            (err) => {
                if (err) return res.status(500).json(err);
                res.json({ message: "Todo updated successfully" });
            }
        );
    });
};

exports.deleteTodo = (req, res) => {
    const todoId = req.params.id;
    const userId = req.user.id;

    // First verify the todo belongs to the user
    db.query("SELECT id FROM todos WHERE id=? AND user_id=?", [todoId, userId], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.length === 0) {
            return res.status(404).json({ message: "Todo not found or unauthorized" });
        }

        db.query(
            "DELETE FROM todos WHERE id=? AND user_id=?",
            [todoId, userId],
            (err) => {
                if (err) return res.status(500).json(err);
                res.json({ message: "Todo deleted successfully" });
            }
        );
    });
};
