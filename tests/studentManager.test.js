/**
 * @jest-environment jsdom
 */

const StudentManager = require('../src/studentManager');

function createTableBody() {
  const table = document.createElement('table');
  const tbody = document.createElement('tbody');
  table.appendChild(tbody);
  document.body.appendChild(table);
  return tbody;
}

describe('StudentManager', () => {
  let manager;
  let tbody;

  beforeEach(() => {
    document.body.innerHTML = '';
    tbody = createTableBody();
    manager = new StudentManager(tbody);
  });

  // ── constructor ──────────────────────────────────────────────

  describe('constructor', () => {
    it('initialises with an empty students array', () => {
      expect(manager.students).toEqual([]);
    });

    it('stores the provided tableBody element', () => {
      expect(manager.tableBody).toBe(tbody);
    });
  });

  // ── addStudent ───────────────────────────────────────────────

  describe('addStudent', () => {
    it('adds a student and returns the student object', () => {
      const result = manager.addStudent('Alice', '20');
      expect(result).toEqual({ name: 'Alice', age: '20' });
      expect(manager.students).toHaveLength(1);
    });

    it('appends multiple students in order', () => {
      manager.addStudent('Alice', '20');
      manager.addStudent('Bob', '22');
      expect(manager.students).toEqual([
        { name: 'Alice', age: '20' },
        { name: 'Bob', age: '22' },
      ]);
    });

    it('renders the table after adding', () => {
      manager.addStudent('Alice', '20');
      expect(tbody.rows.length).toBe(1);
      expect(tbody.rows[0].cells[0].textContent).toBe('Alice');
    });

    it('returns undefined when name is empty', () => {
      expect(manager.addStudent('', '20')).toBeUndefined();
      expect(manager.students).toHaveLength(0);
    });

    it('returns undefined when age is empty', () => {
      expect(manager.addStudent('Alice', '')).toBeUndefined();
      expect(manager.students).toHaveLength(0);
    });

    it('returns undefined when both arguments are falsy', () => {
      expect(manager.addStudent(null, null)).toBeUndefined();
      expect(manager.students).toHaveLength(0);
    });
  });

  // ── renderStudents ───────────────────────────────────────────

  describe('renderStudents', () => {
    it('renders all students into the table body', () => {
      manager.students = [
        { name: 'Alice', age: '20' },
        { name: 'Bob', age: '22' },
      ];
      manager.renderStudents();

      expect(tbody.rows.length).toBe(2);
      expect(tbody.rows[0].cells[0].textContent).toBe('Alice');
      expect(tbody.rows[0].cells[1].textContent).toBe('20');
      expect(tbody.rows[1].cells[0].textContent).toBe('Bob');
      expect(tbody.rows[1].cells[1].textContent).toBe('22');
    });

    it('clears previous rows before re-rendering', () => {
      manager.addStudent('Alice', '20');
      manager.addStudent('Bob', '22');
      manager.renderStudents();
      expect(tbody.rows.length).toBe(2);
    });

    it('creates Edit and Delete buttons for each row', () => {
      manager.addStudent('Alice', '20');
      const buttons = tbody.rows[0].cells[2].querySelectorAll('button');
      expect(buttons.length).toBe(2);
      expect(buttons[0].textContent).toBe('Edit');
      expect(buttons[1].textContent).toBe('Delete');
    });

    it('does not throw when tableBody is null', () => {
      const noBodyManager = new StudentManager(null);
      noBodyManager.students = [{ name: 'X', age: '1' }];
      expect(() => noBodyManager.renderStudents()).not.toThrow();
    });

    it('renders an empty table when there are no students', () => {
      manager.renderStudents();
      expect(tbody.rows.length).toBe(0);
    });
  });

  // ── editStudent ──────────────────────────────────────────────

  describe('editStudent', () => {
    beforeEach(() => {
      manager.addStudent('Alice', '20');
      manager.addStudent('Bob', '22');
    });

    it('updates a student and returns true', () => {
      const ok = manager.editStudent(0, 'Alicia', '21');
      expect(ok).toBe(true);
      expect(manager.students[0]).toEqual({ name: 'Alicia', age: '21' });
    });

    it('re-renders the table after editing', () => {
      manager.editStudent(1, 'Bobby', '23');
      expect(tbody.rows[1].cells[0].textContent).toBe('Bobby');
    });

    it('returns false for a negative index', () => {
      expect(manager.editStudent(-1, 'X', '1')).toBe(false);
    });

    it('returns false for an out-of-range index', () => {
      expect(manager.editStudent(5, 'X', '1')).toBe(false);
    });

    it('returns false when new name is empty', () => {
      expect(manager.editStudent(0, '', '21')).toBe(false);
      expect(manager.students[0].name).toBe('Alice');
    });

    it('returns false when new age is empty', () => {
      expect(manager.editStudent(0, 'Alicia', '')).toBe(false);
      expect(manager.students[0].age).toBe('20');
    });

    it('returns false when both new values are null', () => {
      expect(manager.editStudent(0, null, null)).toBe(false);
    });
  });

  // ── deleteStudent ────────────────────────────────────────────

  describe('deleteStudent', () => {
    beforeEach(() => {
      manager.addStudent('Alice', '20');
      manager.addStudent('Bob', '22');
      manager.addStudent('Charlie', '25');
    });

    it('removes the student at the given index and returns true', () => {
      const ok = manager.deleteStudent(1);
      expect(ok).toBe(true);
      expect(manager.students).toEqual([
        { name: 'Alice', age: '20' },
        { name: 'Charlie', age: '25' },
      ]);
    });

    it('re-renders the table after deleting', () => {
      manager.deleteStudent(0);
      expect(tbody.rows.length).toBe(2);
      expect(tbody.rows[0].cells[0].textContent).toBe('Bob');
    });

    it('returns false for a negative index', () => {
      expect(manager.deleteStudent(-1)).toBe(false);
      expect(manager.students).toHaveLength(3);
    });

    it('returns false for an out-of-range index', () => {
      expect(manager.deleteStudent(10)).toBe(false);
      expect(manager.students).toHaveLength(3);
    });

    it('can delete the last remaining student', () => {
      manager.deleteStudent(2);
      manager.deleteStudent(1);
      manager.deleteStudent(0);
      expect(manager.students).toHaveLength(0);
      expect(tbody.rows.length).toBe(0);
    });
  });

  // ── getStudent ───────────────────────────────────────────────

  describe('getStudent', () => {
    beforeEach(() => {
      manager.addStudent('Alice', '20');
    });

    it('returns the student at a valid index', () => {
      expect(manager.getStudent(0)).toEqual({ name: 'Alice', age: '20' });
    });

    it('returns null for a negative index', () => {
      expect(manager.getStudent(-1)).toBeNull();
    });

    it('returns null for an out-of-range index', () => {
      expect(manager.getStudent(5)).toBeNull();
    });
  });

  // ── getStudentCount ──────────────────────────────────────────

  describe('getStudentCount', () => {
    it('returns 0 when no students exist', () => {
      expect(manager.getStudentCount()).toBe(0);
    });

    it('returns the correct count after additions', () => {
      manager.addStudent('Alice', '20');
      manager.addStudent('Bob', '22');
      expect(manager.getStudentCount()).toBe(2);
    });

    it('returns the correct count after a deletion', () => {
      manager.addStudent('Alice', '20');
      manager.addStudent('Bob', '22');
      manager.deleteStudent(0);
      expect(manager.getStudentCount()).toBe(1);
    });
  });
});
