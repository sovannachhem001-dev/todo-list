
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Import Todo Model
const Todo = require("./models/Todo");

// Create Express Application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ==================================
// HOME ROUTE
// ==================================

app.get("/", (req, res) => {
    res.send("Todo List API is running!");
});

// ==================================
// GET ALL TODOS
// ==================================

app.get("/api/todos", async (req, res) => {
    try {
        const todos = await Todo.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            data: todos
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ==================================
// CREATE TODO
// ==================================

app.post("/api/todos", async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Todo title is required"
            });
        }

        const newTodo = await Todo.create({
            title: title.trim()
        });

        res.status(201).json({
            success: true,
            message: "Todo created successfully",
            data: newTodo
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ==================================
// UPDATE TODO
// ==================================

app.put("/api/todos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { title, completed } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Todo ID"
            });
        }

        const updatedTodo = await Todo.findByIdAndUpdate(
            id,
            {
                title,
                completed
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTodo) {
            return res.status(404).json({
                success: false,
                message: "Todo not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Todo updated successfully",
            data: updatedTodo
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ==================================
// DELETE TODO
// ==================================


app.delete("/api/todos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Todo ID"
            });
        }

        const deletedTodo = await Todo.findByIdAndDelete(id);

        if (!deletedTodo) {
            return res.status(404).json({
                success: false,
                message: "Todo not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Todo deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ==================================
// CONNECT MONGODB
// ==================================

const PORT = process.env.PORT || 500;

async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from .env");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("MongoDB Connection Failed:", error.message);
    }
}

startServer();
