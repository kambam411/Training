/**
 * Shared student management utilities.
 *
 * Usage:
 *   const mgr = createStudentManager(tableBodyElement);
 *   mgr.add('Alice', 20);
 *   mgr.edit(0);   // prompts for new values
 *   mgr.remove(1);
 */

function createStudentManager(tableBody) {
    var students = [];

    function render() {
        tableBody.innerHTML = '';
        students.forEach(function (student, index) {
            var row = tableBody.insertRow();
            row.insertCell(0).textContent = student.name;
            row.insertCell(1).textContent = student.age;
            var actionsCell = row.insertCell(2);
            var editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.addEventListener('click', function () { edit(index); });
            var deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.style.marginLeft = '5px';
            deleteBtn.addEventListener('click', function () { remove(index); });
            actionsCell.appendChild(editBtn);
            actionsCell.appendChild(deleteBtn);
        });
    }

    function add(name, age) {
        students.push({ name: name, age: age });
        render();
    }

    function edit(index) {
        var name = prompt('Enter new name:', students[index].name);
        var age = prompt('Enter new age:', students[index].age);
        if (name && age) {
            students[index] = { name: name, age: age };
            render();
        }
    }

    function remove(index) {
        students.splice(index, 1);
        render();
    }

    return { add: add, edit: edit, remove: remove, render: render };
}
