import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
const [description, setDescription] = useState("");
const [search, setSearch] = useState("");
const [showForm, setShowForm] = useState(false);
const [priority, setPriority] = useState("Medium");
const [isEditing, setIsEditing] = useState(false);
const [selectedTask, setSelectedTask] = useState(null);
const [toast, setToast] = useState({ message: "", show: false });
const [filter, setFilter] = useState("All");
const [sortOrder, setSortOrder] = useState("newest");
const [loading, setLoading] = useState(true);
const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem("theme") !== "light";
});
useEffect(() => {
  const fetchTasks = async () => {
    try {
      setLoading(true);

      const res = await axios.get("http://localhost:5000/api/tasks");

      setTasks(res.data);
    } catch (err) {
      console.error(err);
      showToast("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  fetchTasks();
}, []);
useEffect(() => {
  localStorage.setItem("theme", darkMode ? "dark" : "light");
}, [darkMode]);
 const createTask = async () => {
  if (!title.trim()) {
    showToast("Title is required");
    return;
  }

  if (!description.trim()) {
    showToast("Description is required");
    return;
  }

  try {
    const res = await axios.post(
      "http://localhost:5000/api/tasks",
      {
        title,
        description,
        status: "Pending",
        priority,
      }
    );

    setTasks([...tasks, res.data]);

    setTitle("");
    setDescription("");
    setShowForm(false);

    showToast("Task created successfully");
  } catch (err) {
    showToast("Failed to create task");
  }
};
const deleteTask = async (id) => {
  try {
    await axios.delete(`http://localhost:5000/api/tasks/${id}`);

    setTasks(tasks.filter((task) => task._id !== id));

    showToast("Task deleted successfully");
  } catch (err) {
    showToast("Failed to delete task");
  }
};
const updateStatus = async (task) => {
  const nextStatus =
    task.status === "Pending"
      ? "In Progress"
      : task.status === "In Progress"
      ? "Completed"
      : "Pending";

  try {
    const res = await axios.put(
      `http://localhost:5000/api/tasks/${task._id}`,
      {
        ...task,
        status: nextStatus,
      }
    );

    const updatedTask = res.data;

    setTasks(
      tasks.map((t) =>
        t._id === task._id ? updatedTask : t
      )
    );

    showToast("Status updated successfully");
  } catch (err) {
    showToast("Failed to update status");
  }
};
const handleEdit = (task) => {
  setSelectedTask(task);
  setIsEditing(true);
};
const handleUpdate = async () => {
  const res = await axios.put(
  `http://localhost:5000/api/tasks/${selectedTask._id}`,
  selectedTask
);

const updatedTask = res.data;

  setTasks(
    tasks.map((t) =>
      t._id === selectedTask._id ? updatedTask : t
    )
  );

  setIsEditing(false);
  setSelectedTask(null);
  showToast("Task updated successfully");
};
const showToast = (message) => {
  setToast({ message, show: true });

  setTimeout(() => {
    setToast({ message: "", show: false });
  }, 2000);
};
const filteredTasks = tasks
  .filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase()) ||
    task.description.toLowerCase().includes(search.toLowerCase())
  )
  .filter((task) => {
    if (filter === "All") return true;
    return task.status === filter;
  })
  .sort((a, b) => {
    if (sortOrder === "newest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
  });

  return (
<div
  className={`min-h-screen p-8 ${
    darkMode ? "bg-slate-950" : "bg-gray-100"
  }`}
>
      {toast.show && (
  <div className="fixed top-5 right-5 bg-green-600 text-white px-5 py-3 rounded-lg shadow-lg z-50">
    {toast.message}
  </div>
)}
<div className="text-center">
  <span className="px-4 py-2 rounded-full bg-cyan-500/10 text-cyan-400 text-sm font-medium border border-cyan-500/20">
    PROJECT MANAGEMENT PLATFORM
  </span>

<h1
  className={`mt-6 text-7xl font-extrabold tracking-tight ${
    darkMode ? "text-white" : "text-slate-900"
  }`}
>
    Task<span className="text-cyan-400">Forge</span>
  </h1>

<p
  className={`mt-4 text-xl ${
    darkMode ? "text-gray-400" : "text-gray-700"
  }`}
>
    Smart Project & Task Management
  </p>
  <button
  onClick={() => setDarkMode(!darkMode)}
  className="mt-6 px-5 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg"
>
  {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
</button>
</div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-10">
<div
 className={`${
  darkMode
    ? "bg-slate-900"
    : "bg-white shadow-lg border border-gray-200"
} p-6 rounded-2xl`}
>
 <h2
  className={`${
    darkMode ? "text-gray-400" : "text-gray-700"
  }`}
>
  Total Tasks
</h2>

<p
  className={`text-4xl font-bold mt-3 ${
    darkMode ? "text-white" : "text-black"
  }`}
>
  {tasks.length}
</p>
  </div>

  <div className="bg-yellow-500 rounded-2xl p-6">
    <h2 className="text-white">Pending</h2>
    <p className="text-4xl font-bold text-white mt-3">
{filteredTasks.filter(t => t.status === "Pending").length}
    </p>
  </div>

  <div className="bg-blue-600 rounded-2xl p-6">
    <h2 className="text-white">In Progress</h2>
    <p className="text-4xl font-bold text-white mt-3">
{filteredTasks.filter(t => t.status === "In Progress").length}
    </p>
  </div>

  <div className="bg-green-600 rounded-2xl p-6">
    <h2 className="text-white">Completed</h2>
    <p className="text-4xl font-bold text-white mt-3">
{filteredTasks.filter(t => t.status === "Completed").length}
    </p>
  </div>
</div>
<div className="flex flex-col md:flex-row gap-4 justify-between items-center mt-10">
  <select
  value={filter}
  onChange={(e) => setFilter(e.target.value)}
  className="px-4 py-3 rounded-xl bg-slate-900 text-white border border-slate-700"
>

  <option value="All">All Tasks</option>
  <option value="Pending">Pending</option>
  <option value="In Progress">In Progress</option>
  <option value="Completed">Completed</option>
</select>
<select
  value={sortOrder}
  onChange={(e) => setSortOrder(e.target.value)}
  className="px-4 py-3 rounded-xl bg-slate-900 text-white border border-slate-700"
>
  <option value="newest">Newest First</option>
  <option value="oldest">Oldest First</option>
</select>
<input
  type="text"
  placeholder="🔍 Search tasks..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full md:w-96 px-4 py-3 rounded-xl bg-slate-900 text-white border border-slate-700"
/>

 <button
  onClick={() => setShowForm(!showForm)}
  className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-xl"
>
  + Create Task
</button>
</div>

{showForm && (
<div className="bg-slate-900 p-6 rounded-2xl mt-6">
  <input
    type="text"
    placeholder="Task Title"
    value={title}
    onChange={(e) => setTitle(e.target.value)}
    className="w-full p-3 rounded-lg mb-3 bg-slate-800 text-white"
  />

  <textarea
    placeholder="Task Description"
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    className="w-full p-3 rounded-lg mb-3 bg-slate-800 text-white"
  />
  <select
  value={priority}
  onChange={(e) => setPriority(e.target.value)}
  className="w-full p-3 rounded-lg mb-3 bg-slate-800 text-white"
>
  <option>High</option>
  <option>Medium</option>
  <option>Low</option>
</select>

  <button
    onClick={createTask}
    className="bg-cyan-500 hover:bg-cyan-600 px-5 py-3 rounded-lg text-white"
  >
    Save Task
  </button>
</div>
)}

{loading && (
  <div className="bg-slate-900 p-6 rounded-2xl text-center text-gray-400">
    ⏳ Loading tasks... please wait
  </div>
)}
 <div className="mt-10 space-y-5">
{!loading && filteredTasks.length === 0 ? (
  <div className="bg-slate-900 p-6 rounded-2xl text-center text-gray-400">
   🚫 No tasks found. Try adding a task.
  </div>

    

  ) : (

    filteredTasks.map((task) => (
    <div
      key={task._id}
      className="bg-slate-900 p-6 rounded-2xl shadow-lg"
    >
      <div className="flex justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            {task.title}
          </h2>

          <p className="text-gray-400 mt-2">
            {task.description}
          </p>
          <div className="mt-3">
  <span
    className={`px-3 py-1 rounded-lg text-white text-sm ${
      task.priority === "High"
        ? "bg-red-600"
        : task.priority === "Medium"
        ? "bg-orange-500"
        : "bg-green-600"
    }`}
  >
    {task.priority} Priority
  </span>
</div>
          <p className="text-gray-500 text-sm mt-2">
  Created: {new Date(task.createdAt).toLocaleDateString()}
</p>
        <button
  onClick={() => updateStatus(task)}
  className="mt-4 mr-3 bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg text-white"
>
  Update Status
</button>

<button
  onClick={() => handleEdit(task)}
  className="mt-4 ml-3 bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg text-white"
>
  Edit
</button>
          <button
onClick={() => {
  if (window.confirm("Delete this task?")) {
    deleteTask(task._id);
  }
}}
  className="mt-4 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg text-white"
>
  Delete
</button>
        </div>

        <span
          className={`px-4 py-2 rounded-xl h-fit text-white ${
            task.status === "Completed"
              ? "bg-green-600"
              : task.status === "In Progress"
              ? "bg-blue-600"
              : "bg-yellow-500"
          }`}
        >
          {task.status}
        </span>
      </div>
    </div>
  ))
)}
</div>
{isEditing && selectedTask && (
<div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fadeIn">
<div className="bg-slate-900 w-full max-w-lg p-6 rounded-2xl shadow-xl animate-popIn">

    <h2 className="text-white text-xl font-bold mb-4">
      Edit Task
    </h2>

    <input
      value={selectedTask.title}
      onChange={(e) =>
        setSelectedTask({
          ...selectedTask,
          title: e.target.value,
        })
      }
      className="w-full p-3 rounded-lg mb-3 bg-slate-800 text-white"
    />

    <textarea
      value={selectedTask.description}
      onChange={(e) =>
        setSelectedTask({
          ...selectedTask,
          description: e.target.value,
        })
      }
      className="w-full p-3 rounded-lg mb-3 bg-slate-800 text-white"
    />

    <select
      value={selectedTask.priority}
      onChange={(e) =>
        setSelectedTask({
          ...selectedTask,
          priority: e.target.value,
        })
      }
      className="w-full p-3 rounded-lg mb-3 bg-slate-800 text-white"
    >
      <option>High</option>
      <option>Medium</option>
      <option>Low</option>
    </select>

    <div className="flex gap-3">

      <button
        onClick={handleUpdate}
        className="bg-green-500 px-5 py-3 rounded-lg text-white"
      >
        Save Changes
      </button>

      <button
  onClick={() => {
    setIsEditing(false);
    setSelectedTask(null);
  }}
  className="bg-gray-500 px-5 py-3 rounded-lg text-white"
>
  Cancel
</button>
      </div>

 </div>   
</div>   
)}
<footer
  className={`mt-16 border-t pt-6 text-center ${
    darkMode
      ? "border-slate-700 text-gray-400"
      : "border-gray-300 text-gray-600"
  }`}
>
  <p className="text-sm">
    Developed by <span className="font-semibold">M. Sai Lakshmi</span>
  </p>

  <p className="text-xs mt-2">
    Student Mini Project Management Portal • React • Express • MongoDB • Tailwind CSS
  </p>
</footer>
    </div>
    

  );
  
}

export default App;