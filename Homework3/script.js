(function () {
  const form = document.getElementById("entryForm");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const tableBody = document.querySelector("#entriesTable tbody");
  const message = document.getElementById("message");
  const clearBtn = document.getElementById("clearBtn");
  const STORAGE_KEY = "nameEmailEntries:v1";

  let entries = loadEntries(); 
  render();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearMessage();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();

    if (!name) {
      return showMessage("Please enter a name.", true);
    }

    if (!isValidEmail(email)) {
      return showMessage("Please enter a valid email address.", true);
    }

    entries.push({ id: Date.now(), name: name, email: email });
    saveEntries();
    render();
    form.reset();
    nameInput.focus();
    showMessage("Added successfully.");
  });

  clearBtn.addEventListener("click", function () {
    if (!entries.length) {
      return showMessage("List already empty.");
    }
    if (!confirm("Clear all entries?")) return;

    entries = [];
    saveEntries();
    render();
    showMessage("All entries cleared.");
  });

  function render() {
    tableBody.innerHTML = "";

    if (!entries.length) {
      const tr = document.createElement("tr");
      tr.innerHTML =
        '<td colspan="4" style="text-align:center;color:#667084;padding:18px">No entries yet.</td>';
      tableBody.appendChild(tr);
      return;
    }

    entries.forEach(function (entry, index) {
      const tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        (index + 1) +
        "</td>" +
        "<td>" +
        escapeHtml(entry.name) +
        "</td>" +
        '<td><a href="mailto:' +
        escapeHtml(entry.email) +
        '">' +
        escapeHtml(entry.email) +
        "</a></td>" +
        '<td class="actions"><button class="remove" data-id="' +
        entry.id +
        '">Remove</button></td>';

      tableBody.appendChild(tr);
    });

    // Attach remove handlers
    const removeButtons = tableBody.querySelectorAll("button.remove");
    removeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = Number(btn.getAttribute("data-id"));
        entries = entries.filter(function (en) {
          return en.id !== id;
        });
        saveEntries();
        render();
        showMessage("Entry removed.");
      });
    });
  }

  function saveEntries() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showMessage(text, isError) {
    message.textContent = text;
    message.style.color = isError ? "#991b1b" : "#0f5132";
  }

  function clearMessage() {
    message.textContent = "";
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
})();
