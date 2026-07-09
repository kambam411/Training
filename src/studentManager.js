/**
 * Student management logic.
 *
 * When loaded as a CommonJS module (e.g. in tests) it exports the
 * StudentManager class.  When loaded via a <script> tag in the browser
 * it attaches the class to `window`.
 */

class StudentManager {
  constructor(tableBody) {
    this.students = [];
    this.tableBody = tableBody;
  }

  addStudent(name, age) {
    if (!name || !age) return;
    const student = { name, age };
    this.students.push(student);
    this.renderStudents();
    return student;
  }

  renderStudents() {
    if (!this.tableBody) return;
    this.tableBody.innerHTML = '';
    this.students.forEach((student, index) => {
      const row = this.tableBody.insertRow();
      row.insertCell(0).textContent = student.name;
      row.insertCell(1).textContent = student.age;
      const actionsCell = row.insertCell(2);
      actionsCell.innerHTML =
        `<button onclick="manager.editStudent(${index})">Edit</button> ` +
        `<button onclick="manager.deleteStudent(${index})">Delete</button>`;
    });
  }

  editStudent(index, newName, newAge) {
    if (index < 0 || index >= this.students.length) return false;
    if (!newName || !newAge) return false;
    this.students[index] = { name: newName, age: newAge };
    this.renderStudents();
    return true;
  }

  deleteStudent(index) {
    if (index < 0 || index >= this.students.length) return false;
    this.students.splice(index, 1);
    this.renderStudents();
    return true;
  }

  getStudent(index) {
    if (index < 0 || index >= this.students.length) return null;
    return this.students[index];
  }

  getStudentCount() {
    return this.students.length;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = StudentManager;
}
