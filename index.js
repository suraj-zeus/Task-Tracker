





// key to store tasks in local storage
const TASKS_KEY = "taskList";


// fetch tasks from local storage
const fetchTaskLists = () => {
    const taskList = localStorage.getItem(TASKS_KEY);
    return JSON.parse(taskList) ?? [];
}

// const save updated task in local storage
const saveTasks = (allTasks) => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(allTasks));
}

// styles for newTextTitle and newTitleDesc
const addStylesInTextAndDesc = (newTaskTitle, newTaskDesc) => {
    
    newTaskTitle.className = "text-center shadow-b-sm px-4 py-2 border-b border-b-gray-1000";
    newTaskDesc.className = "min-h-24 rounded-md bg-green-120 shadow-sm px-4 py-2 ";
}

// styles for delete button and mark complete button
const addStylesInDeleteAndCompleteButton = (deleteButton, markCompleteButton, task) => {
    deleteButton.className = "w-full bg-red-500 rounded-md px-2 py-2 cursor-pointer shadow-md active:scale-95 active:opacity-100 active:bg-red-600 hover:opacity-80"
    markCompleteButton.className = task.completed ? "bg-green-300 w-full rounded-md px-2 py-2 disabled:cursor-not-allowed" : "w-full rounded-md px-2 py-2 bg-green-500 cursor-pointer active:scale-95 active:opacity-100 active:bg-green-600 hover:opacity-80"
}

// styles for new task div
const addStylesInNewTaskDiv = (newTaskDiv) => {
    newTaskDiv.className = "flex flex-col px-4 py-2 gap-2 md:min-w-100 shadow-2xl rounded-md"
}

// styles for timestamps
const addStylesInTimestamps = (timestampDiv, createdAtDiv, updatedAtDiv) => {
    createdAtDiv.className = "text-center"
    updatedAtDiv.className = "text-center";
    timestampDiv.className = "flex flex-col gap-2"
}


// delete task 
const deleteTask = (taskId) => {
    if (!taskId) {
        alert('Id not provided');
        return;
    }

    const allTasks = fetchTaskLists();

    const tasksAfterDeletion = allTasks.filter((task) => {
        return task.id !== taskId;
    });

    saveTasks(tasksAfterDeletion);
    injectDataIntoHtml();
}

// mark task as completed
const markTaskAsCompleted = (taskId) => {
    if (!taskId) {
        alert('Id not provided');
        return;
    }

    const allTasks = fetchTaskLists();

    const updatedTasks = allTasks.map((task) => {
        if (task.id === taskId) {
            task.completed = true;
            task.priority = 0;
            task.updatedAt = Date.now()
        }

        return task;
    })

    saveTasks(updatedTasks);
    injectDataIntoHtml();
}


// delete event for task
const deleteEvent = (event) => {
    event.preventDefault();

    const bid = event.target.id;
    const taskId = bid.trim().substring(3);

    deleteTask(taskId);
}

// update event
const markCompleteButtonEvent = (event) => {
    event.preventDefault();

    const bid = event.target.id;
    const taskId = bid.trim().substring(3);

    markTaskAsCompleted(taskId);
}

// inject subtasks in index.html
const injectSubtasksIntoHtml = (tasks, listViewerDiv) => {
    // first clean previous renders
    listViewerDiv.innerHTML = "";

    // if there is no task
    if (tasks.length == 0) {
        const noTaskHeading = document.createElement('h1').innerText = 'No Tasks';

        listViewerDiv.append(noTaskHeading);
        return;
    }

    tasks.map( (task) => {
        if (!task) return;

        // create new task element
        const newTaskDiv = document.createElement("div");

        // set title and description 
        const newTaskTitle = document.createElement('h1');
        const newTaskDesc = document.createElement('p');

        newTaskTitle.textContent = `Title : ${task.title},      Priority : ${task.priority ?? 0}`;
        newTaskDesc.textContent = task.description;

        // styles for new task title and desc
        addStylesInTextAndDesc(newTaskTitle, newTaskDesc);

        newTaskDiv.append(newTaskTitle);
        newTaskDiv.append(newTaskDesc);

        // and add update and delete buttons
        const deleteButton = document.createElement('button');
        const markCompleteButton = document.createElement('button');

        deleteButton.textContent = 'Delete';

        if (!task.completed)
            markCompleteButton.textContent = 'Mark Complete';
        else {
            markCompleteButton.textContent = 'Completed';
            markCompleteButton.disabled = true;
        }

        deleteButton.id = `db-${task.id}`;
        markCompleteButton.id = `ub-${task.id}`;

        // add delete and markcompleteButton events
        deleteButton.addEventListener("click", deleteEvent);
        markCompleteButton.addEventListener("click", markCompleteButtonEvent);

        // styles for buttons
        addStylesInDeleteAndCompleteButton(deleteButton, markCompleteButton, task);

        newTaskDiv.append(deleteButton);
        newTaskDiv.append(markCompleteButton);


        // timestamps - createdAt and updatedAt
        const timestampDiv = document.createElement('div');

        const createdAtDiv = document.createElement('div');
        createdAtDiv.innerText = `Created At : ${new Date(task.createdAt)}`;

        const updatedAtDiv = document.createElement('div');
        updatedAtDiv.innerText = `Updated At : ${new Date(task.updatedAt)}`;

        timestampDiv.append(updatedAtDiv);
        timestampDiv.append(createdAtDiv);

        // styles for timestamps
        addStylesInTimestamps(timestampDiv, createdAtDiv, updatedAtDiv);
        newTaskDiv.append(timestampDiv);

        addStylesInNewTaskDiv(newTaskDiv);
        listViewerDiv.append(newTaskDiv)
    });
}


// inject tasks in index.html
const injectDataIntoHtml = () => {
    // fetch all tasks
    const allTasks = fetchTaskLists();
    if (!allTasks) return;

    // get access to list viewer div for pending and completed tasks in index.html and delete previous task renders
    const pendingTaskListViewerDiv = document.getElementsByClassName("list-pending-tasks")[0];
    pendingTaskListViewerDiv.innerHTML = "";

    const completedTaskListViewerDiv = document.getElementsByClassName("list-completed-tasks")[0];
    completedTaskListViewerDiv.innerHTML = "";

    // filter pending tasks first
    const pendingTasks = allTasks.filter((task) => {
        return task.completed === false;
    });

    // filter remaining tasks
    const completedTasks = allTasks.filter((task) => {
        return task.completed === true;
    });

    // sort completed tasks based on timestamp
    // recently updated will be visible on top of the list
    pendingTasks.sort((a, b) => {
        if(a.priority === b.priority) {
            return b.updatedAt - a.updatedAt;
        }
        else {
            return b.priority - a.priority;
        }
    });

    completedTasks.sort((a, b) => {
        return b.updatedAt - a.updatedAt;
    });

    // inject pending tasks and completed tasks
    injectSubtasksIntoHtml(pendingTasks, pendingTaskListViewerDiv);
    injectSubtasksIntoHtml(completedTasks, completedTaskListViewerDiv);
}

// inject
injectDataIntoHtml();


// add new task
const newTaskForm = document.getElementById("new-task-form");

newTaskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    // get form data
    const title = document.getElementById('task-title').value;
    const desc = document.getElementById('task-desc').value;
    const priority = document.getElementById('task-priority').value;

    if (!title || !desc || !priority) {
        alert('All fields are compulsory fields');
        return;
    }

    const newTask = {
        id: crypto.randomUUID(),
        title: title,
        description: desc,
        completed: false,
        priority: priority,
        createdAt: Date.now(),
        updatedAt: Date.now(),
    };

    const allTasks = fetchTaskLists();
    allTasks.push(newTask)

    saveTasks(allTasks);

    newTaskForm.reset();

    injectDataIntoHtml();
});

