
/* =====================================================
   CARDAMOM AI — LOCAL INTELLIGENCE ENGINE
   Version 3.0
   Offline knowledge, calculator, trigonometry,
   checklist and to-do manager.
   ===================================================== */

(function () {
  "use strict";

  const CardamomLocal = {};

  CardamomLocal.version = "3.0";

  /* =====================================================
     1. GREETINGS
     ===================================================== */

  const greetings = {
    "hello": "hi",
    "hi": "hello",
    "hey": "hey",
    "heya": "hey",
    "yo": "yo",
    "sup": "yo",
    "what's up": "not much, what's up?",
    "wassup": "not much, what's up?",
    "how are you": "doing great, how about you?",
    "hru": "doing great, how about you?",
    "good morning": "good morning",
    "gm": "gm",
    "good afternoon": "good afternoon",
    "ga": "ga",
    "good evening": "good evening",
    "ge": "ge",
    "good night": "good night",
    "gn": "gn",
    "namaste": "namaste",
    "kem cho": "majama, kem cho?",
    "jai shri krishna": "jai shri krishna",
    "jsk": "jai shri krishna",
    "ram ram": "ram ram",
    "salam": "walaikum assalam",
    "assalamualaikum": "walaikum assalam",
    "sat sri akal": "sat sri akal",
    "welcome back": "welcome back",
    "i'm back": "welcome back",
    "bye": "bye, take care",
    "goodbye": "bye, take care",
    "see you": "see you soon",
    "cya": "see you soon"
  };

  /* =====================================================
     2. TRIGONOMETRY STANDARD VALUES
     ===================================================== */

  const trigValues = {
    "0": {
      sin: "0", cos: "1", tan: "0",
      cosec: "Undefined", sec: "1", cot: "Undefined"
    },
    "30": {
      sin: "1/2", cos: "√3/2", tan: "1/√3",
      cosec: "2", sec: "2/√3", cot: "√3"
    },
    "45": {
      sin: "1/√2", cos: "1/√2", tan: "1",
      cosec: "√2", sec: "√2", cot: "1"
    },
    "60": {
      sin: "√3/2", cos: "1/2", tan: "√3",
      cosec: "2/√3", sec: "2", cot: "1/√3"
    },
    "90": {
      sin: "1", cos: "0", tan: "Undefined",
      cosec: "1", sec: "Undefined", cot: "0"
    }
  };

  const trigTable = `
COMPLETE TRIGONOMETRY TABLE

Angle       0°       30°       45°       60°       90°

sin         0        1/2       1/√2      √3/2      1

cos         1        √3/2      1/√2      1/2       0

tan         0        1/√3      1         √3        Undefined

cosec       Undefined 2        √2        2/√3      1

sec         1        2/√3      √2        2         Undefined

cot         Undefined √3       1         1/√3      0
`;

  /* =====================================================
     3. SAFE MATHEMATICAL EXPRESSION CALCULATOR
     No eval() is used.
     Trigonometric angles are in degrees.
     ===================================================== */

  function calculateExpression(expression) {
    let input = String(expression)
      .toLowerCase()
      .replace(/π/g, "pi")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/°/g, "")
      .replace(/√\s*(\d+(?:\.\d+)?)/g, "sqrt($1)")
      .replace(/\b(sin|cos|tan|cosec|sec|cot)\s*(\d+(?:\.\d+)?)/g, "$1($2)")
      .replace(/\s+/g, "");

    const tokens = input.match(
      /(?:\d+(?:\.\d*)?|\.\d+)|(?:[a-z]+)|[()+\-*/%^]/g
    );

    if (!tokens || tokens.join("") !== input) {
      throw new Error("Unsupported mathematical expression.");
    }

    let position = 0;

    function peek() {
      return tokens[position];
    }

    function consume() {
      return tokens[position++];
    }

    function parsePrimary() {
      const token = consume();

      if (token === undefined) {
        throw new Error("Incomplete expression.");
      }

      if (token === "+") return parsePrimary();
      if (token === "-") return -parsePrimary();

      if (token === "(") {
        const value = parseAddSub();

        if (consume() !== ")") {
          throw new Error("Missing closing bracket.");
        }

        return value;
      }

      if (/^(?:\d|\.)/.test(token)) {
        return Number(token);
      }

      if (token === "pi") return Math.PI;
      if (token === "e") return Math.E;

      const functions = [
        "sin", "cos", "tan", "cosec", "sec",
        "cot", "sqrt", "abs", "log", "ln"
      ];

      if (functions.includes(token)) {
        if (consume() !== "(") {
          throw new Error("Use brackets after the function.");
        }

        const value = parseAddSub();

        if (consume() !== ")") {
          throw new Error("Missing function bracket.");
        }

        let result;

        const radians = value * Math.PI / 180;

        switch (token) {
          case "sin":
            result = Math.sin(radians);
            break;

          case "cos":
            result = Math.cos(radians);
            break;

          case "tan":
            result = Math.tan(radians);
            break;

          case "cosec":
            result = 1 / Math.sin(radians);
            break;

          case "sec":
            result = 1 / Math.cos(radians);
            break;

          case "cot":
            result = 1 / Math.tan(radians);
            break;

          case "sqrt":
            result = Math.sqrt(value);
            break;

          case "abs":
            result = Math.abs(value);
            break;

          case "log":
            result = Math.log10(value);
            break;

          case "ln":
            result = Math.log(value);
            break;
        }

        if (!Number.isFinite(result)) {
          throw new Error("This value is undefined.");
        }

        return result;
      }

      throw new Error("Unknown number or function: " + token);
    }

    function parsePower() {
      let value = parsePrimary();

      if (peek() === "^") {
        consume();
        value = Math.pow(value, parsePower());
      }

      return value;
    }

    function parseMultiplyDivide() {
      let value = parsePower();

      while (
        peek() === "*" ||
        peek() === "/" ||
        peek() === "%"
      ) {
        const operator = consume();
        const right = parsePower();

        if (
          (operator === "/" || operator === "%") &&
          right === 0
        ) {
          throw new Error("Division by zero is not allowed.");
        }

        if (operator === "*") value *= right;
        if (operator === "/") value /= right;
        if (operator === "%") value %= right;
      }

      return value;
    }

    function parseAddSub() {
      let value = parseMultiplyDivide();

      while (peek() === "+" || peek() === "-") {
        const operator = consume();
        const right = parseMultiplyDivide();

        if (operator === "+") value += right;
        if (operator === "-") value -= right;
      }

      return value;
    }

    const answer = parseAddSub();

    if (position !== tokens.length || !Number.isFinite(answer)) {
      throw new Error("Invalid mathematical expression.");
    }

    return answer;
  }

  /* =====================================================
     4. NEWTON'S THREE LAWS
     ===================================================== */

  const newtonKnowledge = `
NEWTON'S THREE LAWS OF MOTION

FIRST LAW — LAW OF INERTIA

An object remains at rest or continues moving
in a straight line at constant speed unless
an unbalanced external force acts on it.

Inertia means resistance to a change in motion.

Greater mass means greater inertia.

Examples:
1. A book remains at rest on a table.
2. Passengers move forward when a moving bus brakes.
3. A person standing in a bus may move backward
   when the bus suddenly starts.

SECOND LAW

Acceleration depends on net force and mass.

Formula:

F = m × a

F = Force in Newton (N)
m = Mass in kilogram (kg)
a = Acceleration in m/s²

Example:

Mass = 5 kg
Force = 20 N

a = F/m
a = 20/5
a = 4 m/s²

THIRD LAW

For every action, there is an equal and
opposite reaction.

Formula:

F1 = -F2

Action and reaction act on different objects.

Example:
When you push a wall, the wall pushes back
with an equal force in the opposite direction.

SUMMARY:

First Law = Inertia
Second Law = F = ma
Third Law = Action and Reaction
`;

  /* =====================================================
     5. ELECTRICITY KNOWLEDGE
     ===================================================== */

  const electricityKnowledge = `
ELECTRICITY — IMPORTANT FORMULAS

1. Electric charge:
Q = n × e

2. Electric current:
I = Q/t

3. Potential difference:
V = W/Q

4. Ohm's law:
V = I × R

5. Resistance and resistivity:
R = ρl/A

6. Series resistance:
Rs = R1 + R2 + R3

7. Parallel resistance:
1/Rp = 1/R1 + 1/R2 + 1/R3

8. Electric power:
P = V × I
P = I²R
P = V²/R

9. Electrical energy:
E = P × t

10. Joule's heating law:
H = I²Rt

SYMBOLS:

Q = Electric charge
n = Number of electrons
e = Charge of one electron
I = Electric current
t = Time
V = Potential difference
W = Work
R = Resistance
ρ = Resistivity
l = Length
A = Area
P = Power
E = Energy
H = Heat
`;

  /* =====================================================
     6. MATHEMATICS FORMULAS
     ===================================================== */

  const mathsKnowledge = `
IMPORTANT MATHEMATICS FORMULAS

LINEAR EQUATION IN ONE VARIABLE:

ax + b = 0

TWO VARIABLE LINEAR EQUATION:

ax + by + c = 0

QUADRATIC EQUATION:

ax² + bx + c = 0

QUADRATIC FORMULA:

x = (-b ± √(b² - 4ac))/(2a)

DISCRIMINANT:

D = b² - 4ac

ARITHMETIC PROGRESSION:

nth term:
an = a + (n - 1)d

Sum:
Sn = n/2 [2a + (n - 1)d]

DISTANCE FORMULA:

√[(x2-x1)² + (y2-y1)²]

MIDPOINT FORMULA:

((x1+x2)/2, (y1+y2)/2)

SLOPE:

m = (y2-y1)/(x2-x1)

PYTHAGORAS THEOREM:

Hypotenuse² = Base² + Perpendicular²

TRIGONOMETRIC IDENTITIES:

sin²θ + cos²θ = 1

1 + tan²θ = sec²θ

1 + cot²θ = cosec²θ

TRIGONOMETRY:

sin θ = Perpendicular/Hypotenuse

cos θ = Base/Hypotenuse

tan θ = Perpendicular/Base

cosec θ = Hypotenuse/Perpendicular

sec θ = Hypotenuse/Base

cot θ = Base/Perpendicular
`;

  /* =====================================================
     7. INDIAN INCOME TAX REFERENCE
     ===================================================== */

  const taxKnowledge = `
INDIAN INCOME TAX — BASIC REFERENCE

SECTION 80C:
Eligible EPF, PPF, ELSS, tax-saving FDs,
life insurance premiums, eligible tuition fees
and home-loan principal.

Commonly cited old-regime limit: ₹1,50,000.

SECTION 80CCD(1B):
Eligible additional NPS contribution.
Commonly cited limit: ₹50,000.

SECTION 80D:
Eligible health insurance premiums.
Limits depend on age and applicable rules.

SECTION 10(13A):
House Rent Allowance (HRA).
Exemption depends on salary, rent and city.

SECTION 24(b):
Eligible home-loan interest deduction.
Self-occupied property limit is commonly
₹2,00,000 under applicable conditions.

SECTION 80E:
Eligible education-loan interest.
Conditions and time limits apply.

SECTION 80G:
Eligible donations may qualify for deductions.

SECTION 80TTA:
Eligible savings-account interest deduction.

SECTION 80TTB:
Eligible interest deduction for senior citizens.

IMPORTANT:
Tax deductions depend on the financial year,
tax regime, eligibility and current law.
Many deductions are not available under
the new tax regime. Verify current rules.
`;

  /* =====================================================
     8. BASIC SCIENCE DEFINITIONS
     ===================================================== */

  const scienceKnowledge = {
    "force": "Force is a push or pull that can change an object's motion or shape. SI unit: Newton (N).",

    "energy": "Energy is the capacity to do work. SI unit: Joule (J).",

    "power": "Power is the rate of doing work. Formula: P = W/t. SI unit: Watt (W).",

    "electric current": "Electric current is the rate of flow of electric charge. Formula: I = Q/t. SI unit: Ampere (A).",

    "voltage": "Potential difference is work done per unit charge. Formula: V = W/Q. SI unit: Volt (V).",

    "resistance": "Resistance is the opposition to the flow of electric current. Formula: R = V/I. SI unit: Ohm (Ω).",

    "gravity": "Gravity is the force of attraction between objects having mass.",

    "inertia": "Inertia is the tendency of an object to resist changes in its state of rest or motion.",

    "photosynthesis": "Photosynthesis is the process by which green plants use sunlight, carbon dioxide and water to prepare food.",

    "atom": "An atom is the basic unit of an element that retains its chemical properties.",

    "cell": "A cell is the basic structural and functional unit of life.",

    "ecosystem": "An ecosystem includes living organisms and the non-living environment interacting with one another."
  };

  /* =====================================================
     9. QUADRATIC EQUATION SOLVER
     ===================================================== */

  function solveQuadratic(prompt) {
    const match = prompt.match(
      /^\s*([+-]?\d+(?:\.\d+)?)\s*x\s*(?:\^|\*\*)\s*2\s*([+-]\s*\d+(?:\.\d+)?)?\s*x?\s*([+-]\s*\d+(?:\.\d+)?)?\s*=?\s*0?\s*$/i
    );

    if (!match) return null;

    const a = Number(match[1]);
    const b = Number((match[2] || "0").replace(/\s/g, ""));
    const c = Number((match[3] || "0").replace(/\s/g, ""));

    if (a === 0) return null;

    const d = b * b - 4 * a * c;

    if (d < 0) {
      return "Discriminant = " + d +
        "\nThere are no real roots.";
    }

    const x1 = (-b + Math.sqrt(d)) / (2 * a);
    const x2 = (-b - Math.sqrt(d)) / (2 * a);

    return "Quadratic equation solution\n" +
      "Discriminant = " + d +
      "\nFirst root = " + x1 +
      "\nSecond root = " + x2;
  }

  /* =====================================================
     10. OFFLINE CHECKLIST DATA
     ===================================================== */

  CardamomLocal.tasks = {
    storageKey: "cardamom_ai_offline_tasks_v3",

    getAll: function () {
      try {
        const saved = JSON.parse(
          localStorage.getItem(this.storageKey) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
      } catch (error) {
        return [];
      }
    },

    save: function (tasks) {
      try {
        localStorage.setItem(
          this.storageKey,
          JSON.stringify(tasks)
        );
        return true;
      } catch (error) {
        return false;
      }
    },

    add: function (title) {
      if (typeof title !== "string" || !title.trim()) {
        return false;
      }

      const tasks = this.getAll();

      tasks.push({
        id: Date.now().toString() +
          Math.random().toString(16).slice(2),
        title: title.trim().slice(0, 200),
        completed: false,
        createdAt: new Date().toISOString()
      });

      return this.save(tasks);
    },

    complete: function (id) {
      const tasks = this.getAll();

      const updated = tasks.map(function (task) {
        if (task.id === id) {
          task.completed = !task.completed;
        }
        return task;
      });

      this.save(updated);
      return updated;
    },

    remove: function (id) {
      const tasks = this.getAll().filter(function (task) {
        return task.id !== id;
      });

      this.save(tasks);
      return tasks;
    },

    clearCompleted: function () {
      const tasks = this.getAll().filter(function (task) {
        return !task.completed;
      });

      this.save(tasks);
      return tasks;
    },

    clearAll: function () {
      return this.save([]);
    }
  };

  /* =====================================================
     11. OFFLINE CHECKLIST INTERFACE
     ===================================================== */

  CardamomLocal.showChecklist = function () {
    if (!document.body) return;

    let panel = document.getElementById(
      "cardamom-offline-checklist"
    );

    if (panel) {
      panel.style.display = "block";
      renderTasks();
      return;
    }

    panel = document.createElement("section");
    panel.id = "cardamom-offline-checklist";

    panel.style.cssText = `
      position:fixed;
      z-index:99999;
      right:12px;
      bottom:72px;
      width:min(370px,calc(100vw - 24px));
      max-height:75vh;
      overflow:auto;
      box-sizing:border-box;
      background:#10251d;
      color:#ffffff;
      border:1px solid #426b56;
      border-radius:14px;
      padding:16px;
      box-shadow:0 8px 30px #0008;
      font-family:Arial,sans-serif;
    `;

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <strong style="font-size:19px">My Offline Tasks</strong>
        <button type="button" id="cardamom-close-tasks">Close</button>
      </div>

      <p style="color:#b7d0c1;font-size:12px">
        Your tasks are saved on this device.
      </p>

      <form id="cardamom-task-form"
        style="display:flex;gap:7px;margin:12px 0">
        <input
          id="cardamom-task-input"
          type="text"
          placeholder="Enter a task..."
          maxlength="200"
          required
          style="min-width:0;flex:1;padding:11px;border-radius:7px;border:1px solid #668b75"
        >
        <button type="submit"
          style="background:#a7e8bd;color:#10251d;border:0;padding:10px;border-radius:7px;font-weight:bold">
          Add
        </button>
      </form>

      <div id="cardamom-task-progress"
        style="font-size:13px;margin-bottom:10px;color:#c6e8d2">
      </div>

      <div id="cardamom-task-list"></div>

      <button type="button" id="cardamom-clear-completed"
        style="margin-top:12px;padding:9px;border-radius:7px">
        Clear completed
      </button>
    `;

    document.body.appendChild(panel);

    document.getElementById(
      "cardamom-close-tasks"
    ).onclick = function () {
      panel.style.display = "none";
    };

    document.getElementById(
      "cardamom-task-form"
    ).onsubmit = function (event) {
      event.preventDefault();

      const input = document.getElementById(
        "cardamom-task-input"
      );

      if (CardamomLocal.tasks.add(input.value)) {
        input.value = "";
        renderTasks();
      } else {
        alert("Could not save this task on this device.");
      }
    };

    document.getElementById(
      "cardamom-clear-completed"
    ).onclick = function () {
      CardamomLocal.tasks.clearCompleted();
      renderTasks();
    };

    renderTasks();
  };

  function renderTasks() {
    const list = document.getElementById(
      "cardamom-task-list"
    );

    const progress = document.getElementById(
      "cardamom-task-progress"
    );

    if (!list || !progress) return;

    const tasks = CardamomLocal.tasks.getAll();

    const completed = tasks.filter(function (task) {
      return task.completed;
    }).length;

    progress.textContent =
      completed + " of " + tasks.length + " tasks completed";

    list.innerHTML = "";

    if (tasks.length === 0) {
      list.textContent = "No tasks yet. Add your first task!";
      return;
    }

    tasks.forEach(function (task) {
      const item = document.createElement("div");

      item.style.cssText = `
        display:flex;
        align-items:center;
        gap:9px;
        padding:10px 2px;
        border-bottom:1px solid #365344;
      `;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(task.completed);

      checkbox.onchange = function () {
        CardamomLocal.tasks.complete(task.id);
        renderTasks();
      };

      const title = document.createElement("span");
      title.textContent = task.title;
      title.style.cssText =
        "flex:1;overflow-wrap:anywhere";

      if (task.completed) {
        title.style.textDecoration = "line-through";
        title.style.opacity = "0.6";
      }

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.style.cssText =
        "padding:6px;border-radius:5px";

      remove.onclick = function () {
        CardamomLocal.tasks.remove(task.id);
        renderTasks();
      };

      item.append(checkbox, title, remove);
      list.appendChild(item);
    });
  }

  /* =====================================================
     12. CHECKLIST LAUNCH BUTTON
     ===================================================== */

  function addChecklistButton() {
    if (!document.body) return;

    if (
      document.getElementById(
        "cardamom-checklist-launcher"
      )
    ) {
      return;
    }

    const button = document.createElement("button");

    button.id = "cardamom-checklist-launcher";
    button.type = "button";
    button.textContent = "✓ My Checklist";

    button.style.cssText = `
      position:fixed;
      z-index:99998;
      right:15px;
      bottom:15px;
      background:#a7e8bd;
      color:#10251d;
      border:0;
      padding:13px 17px;
      border-radius:25px;
      font-weight:bold;
      box-shadow:0 4px 15px #0005;
      cursor:pointer;
    `;

    button.onclick = function () {
      CardamomLocal.showChecklist();
    };

    document.body.appendChild(button);
  }

  /* =====================================================
     13. MAIN OFFLINE ANSWER ENGINE
     ===================================================== */

  CardamomLocal.answer = function (prompt) {
    if (typeof prompt !== "string") return null;

    const original = prompt.trim();
    const text = original.toLowerCase().trim();

    if (!text) return null;

    /* Greetings */

    if (Object.prototype.hasOwnProperty.call(greetings, text)) {
      return greetings[text];
    }

    /* Trigonometry table */

    if (
      text.includes("trigonometry table") ||
      text.includes("trig table") ||
      text.includes("all trig values") ||
      text.includes("all trigonometric values") ||
      text.includes("all values of sin") ||
      text.includes("all values of cos") ||
      text.includes("all values of tan") ||
      text.includes("standard angle values")
    ) {
      return trigTable;
    }

    /* Newton's laws */

    if (
      text.includes("newton") ||
      text.includes("law of inertia") ||
      text.includes("action and reaction")
    ) {
      return newtonKnowledge;
    }

    /* Electricity */

    if (
      text.includes("electricity formula") ||
      text.includes("electric formulas") ||
      text.includes("ohm's law") ||
      text.includes("ohms law") ||
      text.includes("electric current formula") ||
      text.includes("electric power formula")
    ) {
      return electricityKnowledge;
    }

    /* Mathematics formulas */

    if (
      text.includes("maths formula") ||
      text.includes("mathematics formula") ||
      text.includes("trigonometric identity") ||
      text.includes("trigonometry formula")
    ) {
      return mathsKnowledge;
    }

    /* Tax reference */

    if (
      text.includes("income tax") ||
      text.includes("section 80c") ||
      text.includes("section 80d") ||
      text.includes("tax deduction") ||
      text.includes("tax deductions")
    ) {
      return taxKnowledge;
    }

    /* Science definitions */

    for (const topic in scienceKnowledge) {
      if (
        text === topic ||
        text === "what is " + topic ||
        text === "define " + topic
      ) {
        return scienceKnowledge[topic];
      }
    }

    /* Quadratic equation */

    if (
      text.includes("quadratic") ||
      /x\s*(?:\^|\*\*)\s*2/i.test(text)
    ) {
      const result = solveQuadratic(
        text.replace(/^.*?(?=[+-]?\d+(?:\.\d+)?\s*x)/, "")
      );

      if (result) return result;
    }

    /* Arithmetic and trigonometry calculator */

    let expression = text
      .replace(/^(what is|calculate|solve|find|evaluate)\s+/i, "")
      .replace(/\?+$/, "")
      .replace(/=/g, "")
      .trim();

    const hasNumber = /\d/.test(expression);

    const hasMathFunction =
      /\b(sin|cos|tan|cosec|sec|cot|sqrt|abs|log|ln|pi)\b/i.test(expression);

    const isArithmetic =
      /^[0-9+\-*/%^().\s]+$/.test(expression);

    if (hasNumber && (hasMathFunction || isArithmetic)) {
      try {
        const result = calculateExpression(expression);

        const rounded = Number(result.toFixed(8));

        if (
          expression.replace(/\s+/g, "") ===
          "tan(60)+cosec(30)"
        ) {
          return "tan 60° + cosec 30°\n= √3 + 2\n≈ " + rounded;
        }

        return "Calculation: " + original +
          "\nAnswer: " + rounded;
      } catch (error) {
        return "I could not calculate this expression: " +
          error.message;
      }
    }

    /* Unsupported questions go to online AI */

    return null;
  };

  /* =====================================================
     14. PUBLIC FEATURES
     ===================================================== */

  CardamomLocal.trigonometry = {
    values: trigValues,
    table: trigTable
  };

  CardamomLocal.features = [
    "Greetings",
    "Arithmetic calculator",
    "Trigonometry calculator in degrees",
    "Standard trigonometry values",
    "Sin, Cos, Tan, Cosec, Sec and Cot",
    "Newton's three laws",
    "Electricity formulas",
    "Mathematics formulas",
    "Quadratic equation solver",
    "Basic science definitions",
    "Indian income tax reference",
    "Offline checklist",
    "Offline to-do list",
    "Add tasks",
    "Complete tasks",
    "Delete tasks",
    "Clear completed tasks",
    "Save tasks on this device"
  ];

  /* =====================================================
     15. MAKE ENGINE AVAILABLE TO INDEX.HTML
     ===================================================== */

  window.CardamomLocal = CardamomLocal;

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      addChecklistButton
    );
  } else {
    addChecklistButton();
  }

  /* =====================================================
     END OF CARDAMOM LOCAL INTELLIGENCE
     ===================================================== */

})();
