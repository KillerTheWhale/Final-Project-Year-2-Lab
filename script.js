
const homeworkInput = document.getElementById("homeworkInput");
const addHomeworkBtn = document.getElementById("addHomeworkBtn");
const homeworkList = document.getElementById("homeworkList");
const taskCount = document.getElementById("taskCount");
const emptyMessage = document.getElementById("emptyMessage");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const xpCount = document.getElementById("xpCount");
const generateBtn = document.getElementById("generateBtn");
const questTitle = document.getElementById("questTitle");
const questDescription = document.getElementById("questDescription");
const questNote = document.getElementById("questNote");
const questionMark = document.getElementById("questionMark");
const toast = document.getElementById("toast");

const randomQuests = [
    "Organize your school files",
    "Review your class notes",
    "Clean up your desktop",
    "Work on an assignment for 15 minutes",
    "Read one chapter of your textbook",
    "Check your upcoming deadlines",
    "Organize your homework folder",
    "Review something you learned today",
    "Take a few minutes to plan your week",
    "Finish a small task you've been avoiding"
];

let homework = [];
let totalXP = 0;
let lastQuest = "";


function loadData() {

    try {
        const savedHomework = localStorage.getItem("gameRoomHomework");
        const savedXP = localStorage.getItem("gameRoomXP");

        if (savedHomework) {
            const parsedHomework = JSON.parse(savedHomework);

            if (Array.isArray(parsedHomework)) {
                homework = parsedHomework;
            }
        }

        if (savedXP) {
            totalXP = Math.max(0, Number(savedXP) || 0);
        }

    } catch (error) {
        homework = [];
        totalXP = 0;
    }

    renderHomework();
    updateXP();
}

function saveData() {

    try {
        localStorage.setItem(
            "gameRoomHomework",
            JSON.stringify(homework)
        );

        localStorage.setItem(
            "gameRoomXP",
            totalXP
        );

    } catch (error) {
        showToast("Your browser could not save your progress.");
    }
}


let toastTimeout;

function showToast(message) {

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(function () {
        toast.classList.remove("show");
    }, 2200);
}

function addHomework() {

    const taskName = homeworkInput.value.trim();

    if (taskName === "") {
        showToast("Please enter a homework task!");
        homeworkInput.focus();
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name: taskName,
        completed: false,
        xpAwarded: false
    };

    homework.push(newTask);

    homeworkInput.value = "";

    saveData();
    renderHomework();

    showToast("Homework added! Good luck ⭐");

    homeworkInput.focus();
}


addHomeworkBtn.addEventListener("click", addHomework);


homeworkInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        addHomework();
    }

});

function renderHomework() {

    homeworkList.innerHTML = "";

    const completedTasks = homework.filter(function (task) {
        return task.completed;
    }).length;

    const totalTasks = homework.length;
    taskCount.textContent = totalTasks + (
        totalTasks === 1 ? " TASK" : " TASKS"
    );

    let percentage = 0;

    if (totalTasks > 0) {
        percentage = Math.round(
            (completedTasks / totalTasks) * 100
        );
    }

    progressFill.style.width = percentage + "%";

    progressText.textContent = percentage + "% completed";
    emptyMessage.style.display =
        totalTasks === 0 ? "block" : "none";

    homework.forEach(function (task) {

        const item = document.createElement("div");

        item.className = "homework-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "homework-checkbox";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            "Complete " + task.name
        );

        checkbox.addEventListener("change", function () {

            task.completed = checkbox.checked;

            if (task.completed && !task.xpAwarded) {

                task.xpAwarded = true;

                totalXP += 100;

                updateXP();

                showToast("Task completed! +100 XP ⭐");

            } else if (!task.completed) {

                showToast("Task marked as unfinished.");

            }

            saveData();
            renderHomework();

        });



        const name = document.createElement("span");

        name.className = "homework-name";
        name.textContent = task.name;

        const completedLabel = document.createElement("span");

        completedLabel.className = "completed-label";

        completedLabel.textContent = task.completed
            ? "DONE ✓"
            : "";


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";
        deleteButton.textContent = "×";

        deleteButton.setAttribute(
            "aria-label",
            "Delete " + task.name
        );

        deleteButton.addEventListener("click", function () {

            homework = homework.filter(function (item) {
                return item.id !== task.id;
            });

            saveData();
            renderHomework();

            showToast("Task deleted.");

        });

        item.appendChild(checkbox);
        item.appendChild(name);
        item.appendChild(completedLabel);
        item.appendChild(deleteButton);

        homeworkList.appendChild(item);

    });

}


function updateXP() {

    xpCount.textContent = totalXP + " XP";

}


function generateQuest() {

    const unfinishedHomework = homework.filter(function (task) {
        return !task.completed;
    });

    let selectedQuest = "";

    if (unfinishedHomework.length > 0) {

        const randomIndex = Math.floor(
            Math.random() * unfinishedHomework.length
        );

        selectedQuest = unfinishedHomework[randomIndex].name;

        questNote.textContent =
            "This quest comes from your homework list. Complete it to earn XP!";

    } else {

        const availableQuests = randomQuests.filter(function (quest) {
            return quest !== lastQuest;
        });

        const questPool = availableQuests.length > 0
            ? availableQuests
            : randomQuests;

        const randomIndex = Math.floor(
            Math.random() * questPool.length
        );

        selectedQuest = questPool[randomIndex];

        questNote.textContent =
            "A bonus quest! Add it to your homework list if you want to track it.";

    }

    lastQuest = selectedQuest;

    questTitle.textContent = selectedQuest;

    questDescription.textContent =
        "Your next mission is ready. You've got this!";

    questionMark.textContent = "!";
    
    questionMark.classList.remove("spin");

    void questionMark.offsetWidth;

    questionMark.classList.add("spin");

    showToast("A new quest has appeared! ✨");

}

generateBtn.addEventListener("click", generateQuest);

loadData();

