// Sample student objects
const sample = [
    {id: 1, name: "Sibin", subject: "Java", mark: 95},
    {id: 2, name: "Arun", subject: "DBMS", mark: 85},
    {id: 3, name: "Priya", subject: "DSA", mark: 78}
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

// Add student
get("studentForm").addEventListener("submit", function(event) {
    event.preventDefault();

    let name = get("name").value.trim();
    let subject = get("subject").value.trim();
    let mark = Number(get("mark").value);

    if (!name || !subject || mark < 0 || mark > 100) {
        alert("Enter valid student details");
        return;
    }

    let id = Math.max(0, ...students.map(s => s.id)) + 1;

    students.push({id, name, subject, mark});

    this.reset();
    get("search").value = "";
    display();
});

// Calculate statistics
function updateStats() {
    let marks = students.map(s => s.mark);
    let sum = marks.reduce((a, b) => a + b, 0);
    let average = marks.length ? sum / marks.length : 0;

    get("total").textContent = students.length;
    get("average").textContent = average.toFixed(2);
    get("highest").textContent = Math.max(0, ...marks);
}

// Display and search students
function display() {
    let table = get("records");
    let query = get("search").value.trim().toLowerCase();

    table.innerHTML = "";

    let result = students.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.subject.toLowerCase().includes(query)
    );

    result.forEach(s => {
        let row = table.insertRow();

        row.insertCell().textContent = s.id;
        row.insertCell().textContent = s.name;
        row.insertCell().textContent = s.subject;
        row.insertCell().textContent = s.mark;
        row.insertCell().textContent = getGrade(s.mark);

        let btn = document.createElement("button");
        btn.textContent = "Delete";
        btn.className = "delete";
        btn.onclick = () => deleteStudent(s.id);

        row.insertCell().appendChild(btn);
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

// Export JSON file
function exportData() {
    let data = JSON.stringify(students, null, 2);
    let blob = new Blob([data], {type: "application/json"});

    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "students.json";
    link.click();

    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Import JSON file
async function importData(input) {
    let file = input.files[0];

    if (!file) return;

    try {
        let text = await file.text();
        let data = JSON.parse(text);

        let valid = Array.isArray(data) && data.every(s =>
            s && Number.isSafeInteger(s.id) && s.id > 0 &&
            typeof s.name === "string" && s.name.trim() &&
            typeof s.subject === "string" && s.subject.trim() &&
            Number.isFinite(s.mark) &&
            s.mark >= 0 && s.mark <= 100
        );

        if (!valid || new Set(data.map(s => s.id)).size !== data.length) {
            throw new Error();
        }

        students = data;
        get("search").value = "";
        display();
        alert("File imported successfully");

    } catch {
        alert("Invalid JSON file");
    }

    input.value = "";
}

// Reset sample records
function resetData() {
    students = [...sample];
    get("search").value = "";
    get("studentForm").reset();
    display();
}

// Initial display
display();