class Task {

  constructor(title, description) {

    this.title = title;

    this.description = description;

    this.completed = false;

  }

  complete() {

    this.completed = true;

  }

}

class TaskModel {

  constructor() {

    this.tasks = [];

  }

  addTask(title, description) {

    const task =
      new Task(title, description);

    this.tasks.push(task);

  }

  listTasks() {

    return this.tasks;

  }

  completeTask(index) {

    if (this.tasks[index]) {

      this.tasks[index].complete();

    }

  }

  deleteTask(index) {

    this.tasks.splice(index, 1);

  }

}

export default TaskModel;