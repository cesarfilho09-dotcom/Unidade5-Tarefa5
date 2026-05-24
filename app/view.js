class TaskView {

  render(tasks) {

    const list =
      document.getElementById("task-list");

    list.innerHTML = "";

    tasks.forEach((task, index) => {

      const item =
        document.createElement("li");

      item.innerHTML = `

        <strong>${task.title}</strong>

        - ${task.description}

        [${task.completed ? "Concluída" : "Pendente"}]

        <button onclick="controller.completeTask(${index})">
          Concluir
        </button>

        <button onclick="controller.deleteTask(${index})">
          Excluir
        </button>

      `;

      list.appendChild(item);

    });

  }

}

export default TaskView;