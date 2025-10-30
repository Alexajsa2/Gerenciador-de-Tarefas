const getTasksFromLocalStorage = () => {
    const localTasks = JSON.parse(window.localStorage.getItem('tasks'))
    return localTasks ? localTasks : [];
}

const setTasksInLocalStorage = (tasks) => {
    window.localStorage.setItem('tasks', JSON.stringify(tasks));
}

const removeTask = (taskId) => {
    const tasks = getTasksFromLocalStorage()
    const updatedTasks = tasks.filter (({ id }) => parseInt(id) !== parseInt(taskId));
    setTasksInLocalStorage(updatedTasks);

    document
        .getElementById('todo-list')
        .removeChild(document.getElementById(taskId))

    updateCounter();
}

const removeDoneTasks = () => {
    const tasks = getTasksFromLocalStorage()
    const tasksToRemove = tasks
        .filter (({ checked }) => checked)
        .map(({id}) => id)

    const updatedTasks = tasks.filter(({ checked }) => !checked);
    setTasksInLocalStorage(updatedTasks);

    tasksToRemove.forEach((tasksToRemove) => {
        document
            .getElementById('todo-list')
            .removeChild(document.getElementById(tasksToRemove))
    })

    updateCounter();
}



const updateCounter = () => {
    const tasks = getTasksFromLocalStorage();
    const total = tasks.length;
    const taskChecked = tasks.filter(({ checked }) => checked).length;

    const counterChecked = document.getElementById('counter');
    counterChecked.textContent = `${taskChecked} tarefas concluídas`;
}


const createTaskListItem = (task, checkbox) => {
    const list = document.getElementById('todo-list');
    const toDo = document.createElement('li');

    const updateTaskButton = document.createElement('button');
    updateTaskButton.textContent = 'Concluir';
    updateTaskButton.ariaLabel = 'Marcar como concluída';

    const createCheckedIcon = () => {
        const img = document.createElement('img');
        img.src = 'icons/Checked.png';
        img.alt = 'Concluída';
        img.classList.add('checked-icon');
        img.style.cursor = "pointer";

        img.onclick = () => {
            const tasks = getTasksFromLocalStorage();
            const updatedTasks = tasks.map((t) =>
                parseInt(t.id) === parseInt(task.id)
                ? {...t, checked: false}
                : t
            );

            setTasksInLocalStorage(updatedTasks);

            const taskLi = document.getElementById(task.id);
            taskLi.classList.remove('checked');

            img.replaceWith(updateTaskButton);

            updateCounter();
        };

        return img;
    };

    updateTaskButton.onclick = () => {
        const tasks = getTasksFromLocalStorage();
        const updatedTasks = tasks.map((t) =>
            parseInt(t.id) === parseInt(task.id) ? { ...t, checked: true } : t
        );

        setTasksInLocalStorage(updatedTasks);

        const taskLi = document.getElementById(task.id);
        taskLi.classList.add('checked');

        updateTaskButton.replaceWith(createCheckedIcon());

        updateCounter();
        
        updateTaskButton.disabled = true;

    };

    toDo.id = task.id;

    if (task.checked) {
        toDo.classList.add('checked');
        toDo.appendChild(checkbox);
        toDo.appendChild(createCheckedIcon());
    } else {
        toDo.appendChild(checkbox);
        toDo.appendChild(updateTaskButton);
    }

    list.appendChild(toDo);

    return toDo;
}

const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
};

const getCheckboxInput = ({ id, description, ticket, dueDate}) => {
    const checkbox = document.createElement('input');
    const label = document.createElement('label');
    const wrapper = document.createElement('div');
    const dataInfo = document.createElement('span');
    const ticketInfo = document.createElement('span');
    const checkboxId = `${id}-checkbox`


    label.textContent = description;
    label.htmlFor = checkboxId;
    label.classList.add('label-task');

    dataInfo.textContent = `${"Criado em: " + formatDate(dueDate)}`;
    dataInfo.classList.add('date-update');

    ticketInfo.textContent = `${ticket + ""}`;
    ticketInfo.classList.add('ticket-update');
    
    wrapper.className = 'checkbox-label-container'

    wrapper.appendChild(label);
    wrapper.appendChild(ticketInfo);
    wrapper.appendChild(dataInfo);

    return wrapper;
}

const getNewTaskId = () => {
    const tasks = getTasksFromLocalStorage();
    const lastId = tasks[tasks.length -1]?.id;
    return lastId ? lastId +1 : 1;
}

const getNewTaskData = (event) => {
    const description = event.target.elements.description.value;
    const ticket = event.target.elements.ticket.value;
    const id = getNewTaskId();

    const dueDate = new Date().toISOString().split('T')[0];

    return { description, ticket, dueDate, id }
}

const getCreatedTaskInfo = (event) => new Promise ((resolve) => {
    setTimeout(() => {
        resolve(getNewTaskData(event))
    }, 3000)
})

const createTask = async (event) => {
    event.preventDefault();
    document.getElementById('save-task').setAttribute('disabled', true)
    const newTaskData = await getCreatedTaskInfo(event);
    // const { id, description } = getNewTaskData;

    const tasks = getTasksFromLocalStorage()
    const checkbox = getCheckboxInput(newTaskData)
    createTaskListItem(newTaskData, checkbox);

    const updatedTasks = [...tasks, { id: newTaskData.id, description: newTaskData.description, ticket: newTaskData.ticket, dueDate: newTaskData.dueDate, checked: false }]

    setTasksInLocalStorage(updatedTasks);

    document.getElementById('description').value = ''
    document.getElementById('save-task').removeAttribute('disabled')

    updateCounter();
}

window.onload = function() {
    const form = document.getElementById('create-todo-form');
    form.addEventListener('submit', createTask)

    const tasks = getTasksFromLocalStorage();

    tasks.forEach((task) => {
        const checkbox = getCheckboxInput(task);
        createTaskListItem(task, checkbox)
    })

    updateCounter();

    const removeCompletedBtn = document.getElementById('remove-completed');
    if (removeCompletedBtn) {
        removeCompletedBtn.addEventListener('click', removeDoneTasks);
    }
};