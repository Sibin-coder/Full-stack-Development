// Sample student records displayed automatically
const sample = [
    {id: 101, name: "Sibin", subject: "Java", mark: 96},
    {id: 102, name: "Arun", subject: "DBMS", mark: 85},
    {id: 103, name: "Priya", subject: "DSA", mark: 78},
    {id: 104, name: "Kavya", subject: "Operating Systems", mark: 65},
    {id: 105, name: "Rahul", subject: "Computer Networks", mark: 42},
    {id: 106, name: "Divya", subject: "Java", mark: 91}
];

let students = [...sample];

const get = id => document.getElementById(id);

// Calculate grade
function getGrade(mark) {
    if (mark >= 90) return "A+";
    if (mark >= 80) return "A";
    if (mark >= 70) return "B";
    if (mark >= 60) return "C";
    if (mark >= 50) return "D";
    return "Needs practice";
}

// Calculate dashboard statistics
function updateStats() {
    let marks = students.map(s => s.mark);

    let total = students.length;
    let sum = marks.reduce((a, b) => a + b, 0);
    let average = total ? sum / total : 0;
    let highest = Math.max(0, ...marks);

    let passed = students.filter(s => s.mark >= 50).length;
    let passRate = total ? (passed / total) * 100 : 0;

    get("total").textContent = total;
    get("average").textContent = average.toFixed(2);
    get("highest").textContent = highest;
    get("pass").textContent = passRate.toFixed(1) + "%";
}

// Add new student
get("studentForm").addEventListener("submit", function(event) {
    event.preventDefault();

    let name = get("name").value.trim();
    let subject = get("subject").value;
    let mark = Number(get("mark").value);

    if (!name || !subject || mark < 0 || mark > 100) {
        alert("Enter valid student details");
        return;
    }

    let id = Math.max(100, ...students.map(s => s.id)) + 1;

    let newStudent = {id, name, subject, mark};

    students.push(newStudent);

    this.reset();

    get("search").value = "";
    get("filter").value = "";

    display();
});

// Display and search student records
function display() {
    let table = get("records");
    let query = get("search").value.trim().toLowerCase();
    let subject = get("filter").value;

    table.innerHTML = "";

    let result = students.filter(s =>
        (s.name.toLowerCase().includes(query) ||
         s.subject.toLowerCase().includes(query)) &&
        (subject === "" || s.subject === subject)
    );

    result.forEach(s => {
        let row = table.insertRow();

        row.insertCell().textContent = s.id;
        row.insertCell().textContent = s.name;
        row.insertCell().textContent = s.subject;

        // Performance bar
        let bar = document.createElement("progress");

        bar.max = 100;
        bar.value = s.mark;

        if (s.mark < 50) {
            bar.style.accentColor = "#ef4444";
        }

        row.insertCell().append(bar, s.mark + "%");

        // Grade badge
        let badge = document.createElement("span");

        badge.textContent = getGrade(s.mark);
        badge.className = s.mark >= 50 ? "good" : "poor";

        row.insertCell().appendChild(badge);

        // Delete button
        let button = document.createElement("button");

        button.textContent = "Delete";
        button.className = "delete";
        button.onclick = () => deleteStudent(s.id);

        row.insertCell().appendChild(button);
    });

    if (result.length === 0) {
        table.innerHTML =
            "<tr><td colspan='6'>No records found</td></tr>";
    }

    updateStats();
}

// Delete student
function deleteStudent(id) {
    students = students.filter(s => s.id !== id);
    display();
}

// Sort marks in descending order
function sortMarks() {
    students.sort((a, b) => b.mark - a.mark);
    display();
}

// Export student records as JSON
function exportData() {
    let data = JSON.stringify(students, null, 2);

    let blob = new Blob([data], {
        type: "application/json"
    });

    let link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "students.json";
    link.click();

    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Import student records from JSON
async function importData(input) {
    let file = input.files[0];

    if (!file) return;

    try {
        let text = await file.text();
        let data = JSON.parse(text);

        // Validate imported records
        let valid = Array.isArray(data) && data.every(s =>
            s &&
            Number.isSafeInteger(s.id) &&
            s.id > 0 &&
            typeof s.name === "string" &&
            s.name.trim() !== "" &&
            typeof s.subject === "string" &&
            s.subject.trim() !== "" &&
            Number.isFinite(s.mark) &&
            s.mark >= 0 &&
            s.mark <= 100
        );

        if (!valid || new Set(data.map(s => s.id)).size !== data.length) {
            throw new Error();
        }

        students = data;

        get("search").value = "";
        get("filter").value = "";

        display();

        alert("Records imported successfully");

    } catch {
        alert("Invalid JSON file");
    }

    input.value = "";
}

// Reset original sample records
function resetData() {
    students = [...sample];

    get("studentForm").reset();
    get("search").value = "";
    get("filter").value = "";

    display();
}

// Automatically display sample records when page opens
display();