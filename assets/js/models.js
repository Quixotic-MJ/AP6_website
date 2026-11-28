/**
 * ============================================================
 * Mark Institute of Technology — Data Models
 * ============================================================
 * FACTORY PATTERN
 *
 * A factory function is a plain function that builds a new object
 * and returns it. Instead of writing the same object literal by hand
 * on every page, each page calls one of these factories, so every
 * event, program, faculty member, application and group:
 *   • has the same properties (same "shape"),
 *   • gets sensible default values for anything left out,
 *   • comes with its own methods (functions stored on the object).
 *
 * No `class` or `new` keyword is needed — calling the function is enough:
 *   const ev = createEvent("Career Fair", "Nov 18", "Academic");
 *   ev.isInCategory("Academic");   // true
 *
 * Every factory also takes an optional `id`: the row's id when the object
 * comes from the database (db.js), or null when it's made in the browser.
 *
 * Usage on any page (load before the page script):
 *   <script src="../assets/js/models.js"></script>
 * ============================================================
 */

// ---- Events --------------------------------------------------
// Used by: public/events.html, student/portal.html, admin/admin-portal.html
function createEvent(title, date, cat = 'Academic', id = null) {
  return {
    id: id,
    title: String(title).trim(),
    date: String(date).trim(),
    cat: cat,

    // true when this event belongs in the selected filter tab
    isInCategory(category) {
      return category === 'all' || this.cat === category;
    },

    // "Nov 18 · Academic"
    label() {
      return `${this.date} · ${this.cat}`;
    }
  };
}

// ---- Academic programs ---------------------------------------
// Used by: public/programs.html, public/admissions.html
// Takes one options object because a program has many fields;
// destructuring gives every field a default value.
function createProgram({ id = null, name, dept = 'Computing', years = 4, perYear = 0, track = '', desc = '' }) {
  return {
    id: id,
    name: name,
    dept: dept,
    years: years,
    perYear: perYear,
    track: track,
    desc: desc,

    // tuition for the whole program
    totalTuition() {
      return this.years * this.perYear;
    },

    isInDept(department) {
      return department === 'all' || this.dept === department;
    }
  };
}

// ---- Faculty members -----------------------------------------
// Used by: public/faculty.html, admin/admin-portal.html
function createFaculty(name, role, email = '', dept = 'Computing', id = null) {
  return {
    id: id,
    name: String(name).trim(),
    role: String(role).trim(),
    email: String(email).trim(),
    dept: dept,

    // true when the search text appears in the name, role or department
    matches(query) {
      const q = String(query).trim().toLowerCase();
      return this.name.toLowerCase().includes(q) ||
             this.role.toLowerCase().includes(q) ||
             this.dept.toLowerCase().includes(q);
    }
  };
}

// ---- Admission applications ----------------------------------
// Used by: admin/admin-portal.html
function createApplication(name, email, program, status = 'pending', id = null) {
  return {
    id: id,
    name: name,
    email: email,
    program: program,
    status: status,   // 'pending' | 'enrolled' | 'waitlisted'

    isPending() {
      return this.status === 'pending';
    },
    enroll() {
      this.status = 'enrolled';
    },
    waitlist() {
      this.status = 'waitlisted';
    }
  };
}

// ---- Student groups ------------------------------------------
// Used by: student/portal.html
function createGroup(name, program, members = 0, id = null) {
  return {
    id: id,
    name: name,
    program: program,
    members: members,
    joined: false,

    // joins once; returns false if already a member
    join() {
      if (this.joined) return false;
      this.members += 1;
      this.joined = true;
      return true;
    }
  };
}
