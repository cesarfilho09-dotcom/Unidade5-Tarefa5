import TaskModel from "./models/tasks.js";

import TaskView from "./view.js";

import TaskController from "./controller.js";


const model =
  new TaskModel();

const view =
  new TaskView();

window.controller =
  new TaskController(model, view);


document
  .getElementById("task-form")

  .addEventListener("submit", (e) => {

    e.preventDefault();

    const title =
      document.getElementById("title").value;

    const description =
      document.getElementById("description").value;

    controller.addTask(
      title,
      description
    );

    e.target.reset();

  });

controller.updateView();