const readline = require("readline");
const db = require("./db");
require("./events/logger"); // Event logger

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function menu() {
  console.log(`
===== NodeVault =====
1. Add Record
2. List Records
3. Update Record
4. Delete Record
5. Search Records
6. Sort Records
7. Export Data
8. View Vault Statistics
9. Exit
=====================
`);

  rl.question("Choose option: ", (ans) => {
    switch (ans.trim()) {
      /* ============================================================
         ADD RECORD
      ============================================================ */
      case "1":
        rl.question("Enter name: ", (name) => {
          rl.question("Enter value: ", (value) => {
            db.addRecord({ name, value });
            console.log("✅ Record added successfully!");
            menu();
          });
        });
        break;

      /* ============================================================
         LIST RECORDS
      ============================================================ */
      case "2":
        const records = db.listRecords();
        if (records.length === 0) console.log("No records found.");
        else
          records.forEach((r) =>
            console.log(
              `ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.created}`
            )
          );
        menu();
        break;

      /* ============================================================
         UPDATE RECORD
      ============================================================ */
      case "3":
        rl.question("Enter record ID to update: ", (id) => {
          rl.question("New name: ", (name) => {
            rl.question("New value: ", (value) => {
              const updated = db.updateRecord(Number(id), name, value);
              console.log(updated ? "✅ Record updated!" : "❌ Record not found.");
              menu();
            });
          });
        });
        break;

      /* ============================================================
         DELETE RECORD
      ============================================================ */
      case "4":
        rl.question("Enter record ID to delete: ", (id) => {
          const deleted = db.deleteRecord(Number(id));
          console.log(deleted ? "🗑️ Record deleted!" : "❌ Record not found.");
          menu();
        });
        break;

      /* ============================================================
         SEARCH RECORDS
      ============================================================ */
      case "5":
        rl.question("Enter search keyword: ", (keyword) => {
          const results = db.searchRecords(keyword);
          if (results.length === 0) console.log("No records found.");
          else {
            console.log(`Found ${results.length} record(s):`);
            results.forEach((r) =>
              console.log(
                `ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.created}`
              )
            );
          }
          menu();
        });
        break;

      /* ============================================================
         SORT RECORDS
      ============================================================ */
      case "6":
        rl.question("Sort by (name/date): ", (field) => {
          rl.question("Order (asc/desc): ", (order) => {
            const sorted = db.sortRecords(field.toLowerCase(), order.toLowerCase());

            if (!sorted) {
              console.log("❌ Invalid sort option.");
              return menu();
            }

            console.log("\nSorted Records:");
            sorted.forEach((r) =>
              console.log(
                `ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.created}`
              )
            );
            menu();
          });
        });
        break;

      /* ============================================================
         EXPORT DATA
      ============================================================ */
      case "7":
        const exportPath = db.exportData();
        console.log(`📤 Data exported successfully to: ${exportPath}`);
        menu();
        break;

      /* ============================================================
         STATISTICS
      ============================================================ */
      case "8":
        const stats = db.getStatistics();

        if (!stats) {
          console.log("No records found.");
          return menu();
        }

        console.log(`
Vault Statistics:
--------------------------
Total Records: ${stats.totalRecords}
Longest Name: ${stats.longestName} (${stats.longestNameLength} characters)
Earliest Record: ${stats.earliestRecord}
Latest Record: ${stats.latestRecord}
`);
        menu();
        break;

      /* ============================================================
         EXIT
      ============================================================ */
      case "9":
        console.log("👋 Exiting NodeVault...");
        rl.close();
        break;

      default:
        console.log("Invalid option.");
        menu();
    }
  });
}

menu();

