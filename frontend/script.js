
// ==========================================
// 1. API URL
// ==========================================

const API_URL = "http://localhost:5000/api/todos";


// ==========================================
// 2. SELECT HTML ELEMENTS
// ==========================================

const todoForm = document.querySelector("#todoForm");
const todoInput = document.querySelector("#todoInput");
const todoList = document.querySelector("#todoList");
const taskCount = document.querySelector("#taskCount");
const message = document.querySelector("#message");


// ==========================================
// 3. GET ALL TODOS
// ==========================================

async function getTodos() {
    try {
        message.textContent = "Loading...";

        const response = await fetch(API_URL);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        displayTodos(result.data);

        message.textContent = "";

    } catch (error) {
        message.textContent = "Error: " + error.message;
        console.error(error);
    }
}


// ==========================================
// 4. DISPLAY TODOS
// ==========================================

function displayTodos(todos) {

    todoList.innerHTML = "";

    taskCount.textContent = `${todos.length} Tasks`;

    if (todos.length === 0) {
        todoList.innerHTML = `
            <li class="empty">
                No tasks yet. Add your first task!
            </li>
        `;
        return;
    }

    todos.forEach((todo) => {

        const li = document.createElement("li");
        li.className = "todo-item";

        // Checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = todo.completed;

        checkbox.addEventListener("change", () => {
            updateTodo(todo._id, {
                title: todo.title,
                completed: checkbox.checked
            });
        });

        // Todo title
        const title = document.createElement("span");

        title.className = "todo-title";
        title.textContent = todo.title;

        if (todo.completed) {
            title.classList.add("completed");
        }

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "todo-actions";

        // Edit button
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {
            editTodo(todo);
        });

        // Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {
            deleteTodo(todo._id);
        });

        // Append elements
        actions.append(editBtn, deleteBtn);

        li.append(checkbox, title, actions);

        todoList.appendChild(li);
    });
}


// ==========================================
// 5. ADD TODO
// ==========================================

todoForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = todoInput.value.trim();

    if (!title) {
        message.textContent = "Please enter a task!";
        return;
    }

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title: title
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        todoInput.value = "";

        message.textContent = "Todo added successfully!";

        await getTodos();

    } catch (error) {

        message.textContent = "Error: " + error.message;

        console.error(error);
    }

});


// ==========================================
// 6. EDIT TODO
// ==========================================

function editTodo(todo) {

    const newTitle = prompt(
        "Enter your new task:",
        todo.title
    );

    if (newTitle === null) {
        return;
    }

    if (!newTitle.trim()) {
        message.textContent = "Task cannot be empty!";
        return;
    }

    updateTodo(todo._id, {
        title: newTitle.trim(),
        completed: todo.completed
    });

}


// ==========================================
// 7. UPDATE TODO
// ==========================================

async function updateTodo(id, data) {

    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(data)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = "Todo updated successfully!";

        await getTodos();

    } catch (error) {

        message.textContent = "Error: " + error.message;

        console.error(error);

        await getTodos();
    }

}


// ==========================================
// 8. DELETE TODO
// ==========================================

async function deleteTodo(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "DELETE"

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = "Todo deleted successfully!";

        await getTodos();

    } catch (error) {

        message.textContent = "Error: " + error.message;

        console.error(error);
    }

}


// ==========================================
// 9. INITIALIZE APPLICATION
// ==========================================

getTodos();
