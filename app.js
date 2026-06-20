const STORAGE_KEY = "todos";

let todos = loadTodos();
let currentFilter = "all";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const toolbar = document.getElementById("toolbar");
const footer = document.getElementById("footer");
const itemsLeft = document.getElementById("items-left");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterBtns = document.querySelectorAll(".filter-btn");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: Date.now(),
    text,
    completed: false,
  });

  input.value = "";
  saveTodos();
  render();
});

list.addEventListener("click", (e) => {
  const item = e.target.closest(".todo-item");
  if (!item) return;
  const id = Number(item.dataset.id);

  if (e.target.classList.contains("checkbox")) {
    toggleTodo(id);
  } else if (e.target.closest(".btn-delete")) {
    deleteTodo(id);
  }
});

list.addEventListener("dblclick", (e) => {
  const textEl = e.target.closest(".todo-text");
  if (!textEl || textEl.classList.contains("editing")) return;
  startEditing(textEl);
});

clearCompletedBtn.addEventListener("click", () => {
  todos = todos.filter((t) => !t.completed);
  saveTodos();
  render();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
    render();
  });
});

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

function startEditing(textEl) {
  const item = textEl.closest(".todo-item");
  const id = Number(item.dataset.id);
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;

  textEl.classList.add("editing");
  textEl.contentEditable = "true";
  textEl.focus();

  const range = document.createRange();
  range.selectNodeContents(textEl);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);

  function finishEdit() {
    textEl.contentEditable = "false";
    textEl.classList.remove("editing");
    const newText = textEl.textContent.trim();
    if (newText && newText !== todo.text) {
      todo.text = newText;
      saveTodos();
    } else {
      textEl.textContent = todo.text;
    }
    textEl.removeEventListener("blur", finishEdit);
    textEl.removeEventListener("keydown", onKeydown);
  }

  function onKeydown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      textEl.blur();
    } else if (e.key === "Escape") {
      textEl.textContent = todo.text;
      textEl.blur();
    }
  }

  textEl.addEventListener("blur", finishEdit);
  textEl.addEventListener("keydown", onKeydown);
}

function getFilteredTodos() {
  switch (currentFilter) {
    case "active":
      return todos.filter((t) => !t.completed);
    case "completed":
      return todos.filter((t) => t.completed);
    default:
      return todos;
  }
}

function render() {
  const filtered = getFilteredTodos();
  const hasTodos = todos.length > 0;
  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  emptyState.hidden = hasTodos;
  toolbar.hidden = !hasTodos;
  footer.hidden = !hasTodos;
  clearCompletedBtn.hidden = completedCount === 0;

  if (hasTodos) {
    itemsLeft.textContent = `${activeCount} 项待完成`;
  }

  list.innerHTML = filtered
    .map(
      (todo) => `
    <li class="todo-item${todo.completed ? " completed" : ""}" data-id="${todo.id}">
      <input type="checkbox" class="checkbox" ${todo.completed ? "checked" : ""}>
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="btn-delete" aria-label="删除任务">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </li>
  `
    )
    .join("");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function loadTodos() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

render();
